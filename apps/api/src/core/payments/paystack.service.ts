import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import axios, { AxiosInstance } from 'axios';

@Injectable()
export class PaystackService {
  private readonly http: AxiosInstance;
  private readonly logger = new Logger(PaystackService.name);

  constructor(private readonly config: ConfigService) {
    this.http = axios.create({
      baseURL: 'https://api.paystack.co',
      headers: {
        Authorization: `Bearer ${this.config.get<string>('PAYSTACK_SECRET_KEY')}`,
        'Content-Type': 'application/json',
      },
    });
  }

  async initializePayment(
    email: string,
    amountKobo: number,
    reference: string,
    metadata: object,
  ): Promise<{ authorization_url: string; access_code: string; reference: string }> {
    const { data } = await this.http.post('/transaction/initialize', {
      email,
      amount: amountKobo,
      reference,
      metadata,
    });
    return data.data;
  }

  async verifyPayment(reference: string): Promise<Record<string, unknown>> {
    const { data } = await this.http.get(`/transaction/verify/${reference}`);
    return data.data;
  }

  async initiateTransfer(
    amount: number,
    recipient_code: string,
    reference: string,
    reason: string,
  ): Promise<Record<string, unknown>> {
    const { data } = await this.http.post('/transfer', {
      source: 'balance',
      amount,
      recipient: recipient_code,
      reference,
      reason,
    });
    return data.data;
  }

  async createTransferRecipient(
    bank_code: string,
    account_number: string,
    name: string,
  ): Promise<{ recipient_code: string }> {
    const { data } = await this.http.post('/transferrecipient', {
      type: 'nuban',
      name,
      account_number,
      bank_code,
      currency: 'NGN',
    });
    return { recipient_code: data.data.recipient_code as string };
  }

  async resolveAccount(
    account_number: string,
    bank_code: string,
  ): Promise<{ account_name: string; account_number: string }> {
    const { data } = await this.http.get('/bank/resolve', {
      params: { account_number, bank_code },
    });
    return data.data;
  }
}
