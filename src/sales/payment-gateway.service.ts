import { Injectable, InternalServerErrorException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { randomInt } from 'crypto';
import { PaymentMethod, PaymentStatus } from './entities/payment.entity';

export interface GatewayResult {
  paymentStatus: PaymentStatus;
  gatewayReference: string | null;
}

@Injectable()
export class PaymentGatewayService {
  constructor(private readonly config: ConfigService) {}

  async charge(method: PaymentMethod, amount: number): Promise<GatewayResult> {
    if (method === PaymentMethod.Cash) {
      return { paymentStatus: PaymentStatus.Approved, gatewayReference: null };
    }
    if (this.config.get('GATEWAY_UNAVAILABLE') === 'true') {
      throw new InternalServerErrorException({
        message: 'Payment gateway unavailable.',
        errors: ['The payment gateway could not be reached. Try again or use another method.'],
      });
    }
    const date = new Date().toISOString().slice(0, 10).replace(/-/g, '');
    const reference = `GW-${date}-${randomInt(1000, 9999)}`;
    const limit = Number(this.config.get('GATEWAY_DECLINE_ABOVE', 20000));
    return {
      paymentStatus: amount > limit ? PaymentStatus.Declined : PaymentStatus.Approved,
      gatewayReference: reference,
    };
  }
}
