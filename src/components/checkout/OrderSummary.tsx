'use client';

import { Button } from '@/components/ui/button';
import { formatCurrencyBRL } from '@/lib/utils';
import type { IPaymentMethod } from '@/types';

export type OrderSummaryProps = {
  buyerName: string;
  buyerEmail: string;
  method: IPaymentMethod | null;
  paymentMethodLabel: Record<IPaymentMethod, string>;
  totalItems: number;
  totalPrice: number;
  canConfirm: boolean;
  status: 'idle' | 'pending' | 'approved' | 'rejected' | 'cancelled' | 'expired';
  onConfirm: () => void;
};

export default function OrderSummary({ buyerName, buyerEmail, method, paymentMethodLabel, totalItems, totalPrice, canConfirm, status, onConfirm }: OrderSummaryProps) {
  return (
    <section className="bg-white border rounded-xl p-5 lg:p-6 shadow-sm space-y-4 sticky top-6">
      <h2 className="font-semibold text-lg">Revisão</h2>
      <div className="text-sm text-gray-600">
        Comprador: <b>{buyerName || '-'}</b>
        <span className="text-gray-300 mx-1">•</span>
        <b>{buyerEmail || '-'}</b>
        <span className="text-gray-300 mx-1">•</span>
        Método: <b>{method ? paymentMethodLabel[method] : '-'}</b>
      </div>
      <div className="flex items-center justify-between text-sm text-gray-700">
        <span>Itens</span>
        <b>{totalItems}</b>
      </div>
      <div className="flex items-center justify-between text-base">
        <span className="font-medium">Total</span>
        <span className="font-semibold">{formatCurrencyBRL(totalPrice)}</span>
      </div>
      <div aria-live="polite" className="text-sm text-gray-600">{status === 'pending' ? 'Processando…' : ''}</div>
      <Button
        disabled={!canConfirm || totalItems === 0 || status === 'pending'}
        onClick={onConfirm}
        className="w-full"
      >
        {status === 'pending' ? 'Processando...' : 'Confirmar pedido'}
      </Button>
    </section>
  );
}


