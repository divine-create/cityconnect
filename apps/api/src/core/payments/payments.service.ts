import {
  Injectable,
  Logger,
  NotFoundException,
  ConflictException,
  BadRequestException,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Prisma, Transaction, TransactionType, TransactionStatus, Wallet } from '@prisma/client';
import * as crypto from 'crypto';
import { PrismaService } from './prisma.service';
import { PaystackService } from './paystack.service';

@Injectable()
export class PaymentsService {
  private readonly logger = new Logger(PaymentsService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly paystackService: PaystackService,
    private readonly config: ConfigService,
  ) {}

  async getWallet(userId: string): Promise<Wallet> {
    const wallet = await this.prisma.wallet.findUnique({ where: { user_id: userId } });
    if (!wallet) throw new NotFoundException('Wallet not found');
    return wallet;
  }

  async getTransactionHistory(
    walletId: string,
    page: number,
    limit: number,
  ): Promise<{ data: Transaction[]; total: number; page: number; limit: number }> {
    const skip = (page - 1) * limit;
    const [data, total] = await Promise.all([
      this.prisma.transaction.findMany({
        where: { wallet_id: walletId },
        orderBy: { created_at: 'desc' },
        skip,
        take: limit,
      }),
      this.prisma.transaction.count({ where: { wallet_id: walletId } }),
    ]);
    return { data, total, page, limit };
  }

  async initiateFunding(
    userId: string,
    amountNaira: number,
  ): Promise<{ authorization_url: string; reference: string }> {
    if (amountNaira < 100) {
      throw new BadRequestException('Minimum funding amount is ₦100');
    }

    const wallet = await this.prisma.wallet.findUnique({
      where: { user_id: userId },
      include: { user: true },
    });
    if (!wallet) throw new NotFoundException('Wallet not found');

    const email = `${wallet.user.phone.replace('+', '')}@cityconnect.app`;
    const reference = `CC-${crypto.randomUUID()}-${Date.now()}`;
    const amountKobo = Math.round(amountNaira * 100);

    const result = await this.paystackService.initializePayment(email, amountKobo, reference, {
      wallet_id: wallet.id,
      user_id: userId,
    });

    await this.prisma.paystackPayment.create({
      data: {
        reference,
        wallet_id: wallet.id,
        amount: new Prisma.Decimal(amountNaira.toString()),
        paystack_status: 'pending',
        authorization_url: result.authorization_url,
      },
    });

    return { authorization_url: result.authorization_url, reference };
  }

  async verifyAndCreditWallet(reference: string): Promise<Transaction> {
    const payment = await this.prisma.paystackPayment.findUnique({ where: { reference } });
    if (!payment) throw new NotFoundException('Payment reference not found');
    if (payment.paystack_status === 'success') {
      throw new ConflictException('Already processed');
    }

    const paystackData = await this.paystackService.verifyPayment(reference);
    if (paystackData['status'] !== 'success') {
      throw new BadRequestException('Payment not successful');
    }

    return await this.prisma.$transaction(async (tx) => {
      const rows = await tx.$queryRaw<Array<{ balance: string }>>`
        SELECT balance::text as balance FROM "core"."Wallet"
        WHERE id = ${payment.wallet_id}
        FOR UPDATE
      `;

      const currentBalance = new Prisma.Decimal(rows[0].balance);
      const amount = new Prisma.Decimal(payment.amount.toString());
      const newBalance = currentBalance.add(amount);

      await tx.wallet.update({
        where: { id: payment.wallet_id },
        data: { balance: newBalance },
      });

      const txRecord = await tx.transaction.create({
        data: {
          wallet_id: payment.wallet_id,
          type: TransactionType.CREDIT,
          amount,
          balance_before: currentBalance,
          balance_after: newBalance,
          reference,
          status: TransactionStatus.SUCCESS,
          description: 'Wallet funding via Paystack',
          metadata: { paystack_reference: paystackData['reference'] as string },
        },
      });

      await tx.paystackPayment.update({
        where: { reference },
        data: {
          paystack_status: 'success',
          channel: (paystackData['channel'] as string) ?? null,
          paid_at: paystackData['paid_at'] ? new Date(paystackData['paid_at'] as string) : null,
          paystack_ref: paystackData['reference'] as string,
        },
      });

      return txRecord;
    });
  }

  async transferBetweenWallets(
    fromUserId: string,
    toWalletId: string,
    amount: number,
    description: string,
  ): Promise<{ debit_transaction: Transaction; credit_transaction: Transaction }> {
    if (amount <= 0) throw new BadRequestException('Amount must be positive');

    const senderWallet = await this.prisma.wallet.findUnique({ where: { user_id: fromUserId } });
    if (!senderWallet) throw new NotFoundException('Sender wallet not found');

    const receiverWallet = await this.prisma.wallet.findUnique({ where: { id: toWalletId } });
    if (!receiverWallet) throw new NotFoundException('Receiver wallet not found');

    if (new Prisma.Decimal(senderWallet.balance.toString()).lt(amount)) {
      throw new BadRequestException('Insufficient balance');
    }

    return await this.prisma.$transaction(async (tx) => {
      // Lock both wallets in consistent order to prevent deadlocks
      const rows = await tx.$queryRaw<Array<{ id: string; balance: string }>>`
        SELECT id, balance::text as balance FROM "core"."Wallet"
        WHERE id = ${senderWallet.id} OR id = ${toWalletId}
        ORDER BY id
        FOR UPDATE
      `;

      const senderRow = rows.find((r) => r.id === senderWallet.id)!;
      const receiverRow = rows.find((r) => r.id === toWalletId)!;

      const senderBalance = new Prisma.Decimal(senderRow.balance);
      const amountDecimal = new Prisma.Decimal(amount.toString());

      if (senderBalance.lt(amountDecimal)) {
        throw new BadRequestException('Insufficient balance');
      }

      const receiverBalance = new Prisma.Decimal(receiverRow.balance);
      const senderNewBalance = senderBalance.sub(amountDecimal);
      const receiverNewBalance = receiverBalance.add(amountDecimal);

      await tx.wallet.update({ where: { id: senderWallet.id }, data: { balance: senderNewBalance } });
      await tx.wallet.update({ where: { id: toWalletId }, data: { balance: receiverNewBalance } });

      const debitTx = await tx.transaction.create({
        data: {
          wallet_id: senderWallet.id,
          type: TransactionType.DEBIT,
          amount: amountDecimal,
          balance_before: senderBalance,
          balance_after: senderNewBalance,
          reference: `TX-D-${crypto.randomUUID()}`,
          status: TransactionStatus.SUCCESS,
          description,
          metadata: { to_wallet_id: toWalletId },
        },
      });

      const creditTx = await tx.transaction.create({
        data: {
          wallet_id: toWalletId,
          type: TransactionType.CREDIT,
          amount: amountDecimal,
          balance_before: receiverBalance,
          balance_after: receiverNewBalance,
          reference: `TX-C-${crypto.randomUUID()}`,
          status: TransactionStatus.SUCCESS,
          description,
          metadata: { from_wallet_id: senderWallet.id },
        },
      });

      return { debit_transaction: debitTx, credit_transaction: creditTx };
    });
  }

  async debitWallet(
    walletId: string,
    amount: number,
    description: string,
    metadata?: object,
  ): Promise<Transaction> {
    const wallet = await this.prisma.wallet.findUnique({ where: { id: walletId } });
    if (!wallet) throw new NotFoundException('Wallet not found');

    if (new Prisma.Decimal(wallet.balance.toString()).lt(amount)) {
      throw new BadRequestException('Insufficient balance');
    }

    return await this.prisma.$transaction(async (tx) => {
      const rows = await tx.$queryRaw<Array<{ balance: string }>>`
        SELECT balance::text as balance FROM "core"."Wallet"
        WHERE id = ${walletId}
        FOR UPDATE
      `;

      const currentBalance = new Prisma.Decimal(rows[0].balance);
      const amountDecimal = new Prisma.Decimal(amount.toString());

      if (currentBalance.lt(amountDecimal)) {
        throw new BadRequestException('Insufficient balance');
      }

      const newBalance = currentBalance.sub(amountDecimal);

      await tx.wallet.update({ where: { id: walletId }, data: { balance: newBalance } });

      return tx.transaction.create({
        data: {
          wallet_id: walletId,
          type: TransactionType.DEBIT,
          amount: amountDecimal,
          balance_before: currentBalance,
          balance_after: newBalance,
          reference: `TX-DB-${crypto.randomUUID()}`,
          status: TransactionStatus.SUCCESS,
          description,
          metadata: (metadata ?? Prisma.JsonNull) as Prisma.InputJsonValue,
        },
      });
    });
  }

  async creditWallet(
    walletId: string,
    amount: number,
    description: string,
    metadata?: object,
  ): Promise<Transaction> {
    const wallet = await this.prisma.wallet.findUnique({ where: { id: walletId } });
    if (!wallet) throw new NotFoundException('Wallet not found');

    return await this.prisma.$transaction(async (tx) => {
      const rows = await tx.$queryRaw<Array<{ balance: string }>>`
        SELECT balance::text as balance FROM "core"."Wallet"
        WHERE id = ${walletId}
        FOR UPDATE
      `;

      const currentBalance = new Prisma.Decimal(rows[0].balance);
      const amountDecimal = new Prisma.Decimal(amount.toString());
      const newBalance = currentBalance.add(amountDecimal);

      await tx.wallet.update({ where: { id: walletId }, data: { balance: newBalance } });

      return tx.transaction.create({
        data: {
          wallet_id: walletId,
          type: TransactionType.CREDIT,
          amount: amountDecimal,
          balance_before: currentBalance,
          balance_after: newBalance,
          reference: `TX-CR-${crypto.randomUUID()}`,
          status: TransactionStatus.SUCCESS,
          description,
          metadata: (metadata ?? Prisma.JsonNull) as Prisma.InputJsonValue,
        },
      });
    });
  }

  async handlePaystackWebhook(signature: string, rawBody: Buffer): Promise<void> {
    const secret = this.config.get<string>('PAYSTACK_WEBHOOK_SECRET')!;
    const hash = crypto.createHmac('sha512', secret).update(rawBody).digest('hex');

    if (hash !== signature) {
      throw new UnauthorizedException('Invalid webhook signature');
    }

    const payload = JSON.parse(rawBody.toString()) as { event: string; data: { reference: string } };

    try {
      switch (payload.event) {
        case 'charge.success':
          await this.verifyAndCreditWallet(payload.data.reference);
          break;
        case 'transfer.success':
          this.logger.log(`Transfer success: ${JSON.stringify(payload.data)}`);
          break;
        case 'transfer.failed':
          this.logger.warn(`Transfer failed — flagged for manual review: ${JSON.stringify(payload.data)}`);
          break;
        default:
          this.logger.log(`Unhandled Paystack event: ${payload.event}`);
      }
    } catch (error) {
      // Don't re-throw — Paystack retries on non-200. Log and return 200.
      if (error instanceof ConflictException) {
        this.logger.warn(`Webhook duplicate: ${payload.data?.reference}`);
      } else {
        this.logger.error(`Webhook processing error for ${payload.event}: ${error}`);
      }
    }
  }
}
