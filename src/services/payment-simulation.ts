import type { IPaymentStatus } from '@/types';

export class PaymentSimulation {
  static simulateCardPayment(cardNumber: string | undefined): IPaymentStatus {
    if (!cardNumber) return 'rejected';
    const lastDigit = cardNumber.replace(/\D/g, '').slice(-1);
    if (!lastDigit) return 'rejected';
    return Number(lastDigit) % 2 === 0 ? 'approved' : 'rejected';
  }

  static simulatePixPayment(): IPaymentStatus {
    return Math.random() < 0.7 ? 'approved' : 'rejected';
  }

  static simulateBoletoPayment(): IPaymentStatus {
    return Math.random() < 0.6 ? 'approved' : 'rejected';
  }
}
