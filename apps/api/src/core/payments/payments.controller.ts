import {
  Controller,
  Get,
  Post,
  Body,
  Query,
  Req,
  Headers,
  ParseIntPipe,
  DefaultValuePipe,
} from '@nestjs/common';
import { Request } from 'express';
import { User } from '@prisma/client';
import { CurrentUser, Public } from '../auth/auth.decorator';
import { PaymentsService } from './payments.service';
import { FundWalletDto } from './dto/fund-wallet.dto';
import { TransferDto } from './dto/transfer.dto';
import { VerifyPaymentDto } from './dto/verify-payment.dto';

@Controller('payments')
export class PaymentsController {
  constructor(private readonly paymentsService: PaymentsService) {}

  @Get('wallet')
  async getWallet(@CurrentUser() user: User) {
    const wallet = await this.paymentsService.getWallet(user.id);
    return {
      id: wallet.id,
      balance: wallet.balance,
      currency: wallet.currency,
      updated_at: wallet.updated_at,
    };
  }

  @Get('transactions')
  async getTransactions(
    @CurrentUser() user: User,
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number,
    @Query('limit', new DefaultValuePipe(20), ParseIntPipe) limit: number,
  ) {
    const wallet = await this.paymentsService.getWallet(user.id);
    return this.paymentsService.getTransactionHistory(wallet.id, page, limit);
  }

  @Post('fund')
  async fundWallet(@CurrentUser() user: User, @Body() dto: FundWalletDto) {
    if (process.env.NODE_ENV === 'development') {
      const wallet = await this.paymentsService.getWallet(user.id);
      const tx = await this.paymentsService.creditWallet(
        wallet.id,
        dto.amount,
        'Mock Instant Wallet Top Up (Dev Mode)',
      );
      return { status: 'success', transaction: tx, message: 'Wallet credited instantly (Dev Mode)' };
    }
    return this.paymentsService.initiateFunding(user.id, dto.amount);
  }

  @Post('verify')
  async verifyPayment(@CurrentUser() user: User, @Body() dto: VerifyPaymentDto) {
    const transaction = await this.paymentsService.verifyAndCreditWallet(dto.reference);
    const wallet = await this.paymentsService.getWallet(user.id);
    return { transaction, new_balance: wallet.balance };
  }

  @Post('transfer')
  async transfer(@CurrentUser() user: User, @Body() dto: TransferDto) {
    const result = await this.paymentsService.transferBetweenWallets(
      user.id,
      dto.to_wallet_id,
      dto.amount,
      dto.description,
    );
    const wallet = await this.paymentsService.getWallet(user.id);
    return { message: 'Transfer successful', new_balance: wallet.balance, ...result };
  }

  @Post('webhook/paystack')
  @Public()
  async handleWebhook(
    @Req() req: Request,
    @Headers('x-paystack-signature') signature: string,
  ) {
    await this.paymentsService.handlePaystackWebhook(signature, req.body as Buffer);
    return { received: true };
  }
}
