'use client';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { isValidCardNumber, isValidCVV, isValidExpiry } from '@/lib/validation';
import type { IPaymentMethod } from '@/types';

export type PaymentSectionProps = {
  method: IPaymentMethod | null;
  setMethod: (m: IPaymentMethod) => void;
  card: { holder: string; number: string; exp: string; cvv: string } | undefined;
  setCard: (c: { holder: string; number: string; exp: string; cvv: string }) => void;
  paymentMethodLabel: Record<IPaymentMethod, string>;
  pixCode?: string | undefined | null;
  boletoNumber?: string | undefined | null;
  status: 'idle' | 'pending' | 'approved' | 'rejected' | 'cancelled' | 'expired';
  remainingMs?: number | undefined;
};

export default function PaymentSection({ method, setMethod, card, setCard, paymentMethodLabel, pixCode, boletoNumber, status, remainingMs }: PaymentSectionProps) {
  const remainingLabel = typeof remainingMs === 'number'
    ? formatRemaining(remainingMs)
    : null;
  return (
    <section className="bg-white border rounded-xl p-5 lg:p-6 shadow-sm space-y-4">
      <h2 className="font-semibold text-lg">Pagamento</h2>
      <div className="flex gap-3 flex-wrap">
        {(['pix', 'credit_card', 'boleto'] as IPaymentMethod[]).map(m => (
          <button
            key={m}
            className={`rounded-full border px-4 py-2 text-sm transition shadow-sm hover:shadow ${method === m ? 'bg-black text-white border-black' : 'bg-white text-gray-700 hover:bg-gray-50'}`}
            onClick={() => setMethod(m)}
            aria-pressed={method === m}
          >
            {paymentMethodLabel[m]}
          </button>
        ))}
      </div>

      {method === 'credit_card' && (
        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <Label className="text-sm text-gray-600" htmlFor="cc-holder">Titular</Label>
            <Input id="cc-holder" className="bg-white" placeholder="Nome impresso no cartão" value={card?.holder || ''} onChange={e => setCard({ ...(card || { holder: '', number: '', exp: '', cvv: '' }), holder: e.target.value })} />
          </div>
          <div>
            <Label className="text-sm text-gray-600" htmlFor="cc-number">Número</Label>
            <Input id="cc-number" className="bg-white" placeholder="0000 0000 0000 0000" inputMode="numeric" value={card?.number || ''}
              onChange={e => setCard({ ...(card || { holder: '', number: '', exp: '', cvv: '' }), number: e.target.value })} />
            {card && !isValidCardNumber(card.number) && card.number && (
              <div className="text-xs text-red-600 mt-1">Número do cartão inválido</div>
            )}
          </div>
          <div>
            <Label className="text-sm text-gray-600" htmlFor="cc-exp">Validade (MM/AA)</Label>
            <Input id="cc-exp" className="bg-white" placeholder="MM/AA" inputMode="numeric" value={card?.exp || ''}
              onChange={e => setCard({ ...(card || { holder: '', number: '', exp: '', cvv: '' }), exp: e.target.value })} />
            {card && !isValidExpiry(card.exp) && card.exp && (
              <div className="text-xs text-red-600 mt-1">Validade no formato MM/AA</div>
            )}
          </div>
          <div>
            <Label className="text-sm text-gray-600" htmlFor="cc-cvv">CVV</Label>
            <Input id="cc-cvv" className="bg-white" placeholder="000" inputMode="numeric" value={card?.cvv || ''}
              onChange={e => setCard({ ...(card || { holder: '', number: '', exp: '', cvv: '' }), cvv: e.target.value })} />
            {card && !isValidCVV(card.cvv) && card.cvv && (
              <div className="text-xs text-red-600 mt-1">CVV inválido</div>
            )}
          </div>
        </div>
      )}

      {method === 'pix' && (
        <div className="space-y-2">
          <p className="text-sm text-gray-600">Um código Pix será gerado na confirmação.</p>
          {status === 'pending' && pixCode && (
            <div className="rounded-md border p-3 bg-gray-50">
              <div className="text-xs text-gray-600 mb-1">Código Pix</div>
              <div className="font-mono text-sm break-all select-all" aria-live="polite">{pixCode}</div>
              <div className="mt-2 flex items-center justify-between gap-2">
                <div className="text-xs text-gray-600" aria-live="polite">
                  {remainingLabel ? `Expira em ${remainingLabel}` : ''}
                </div>
                <Button size="sm" onClick={() => navigator.clipboard?.writeText(pixCode)}>Copiar</Button>
              </div>
            </div>
          )}
        </div>
      )}
      {method === 'boleto' && (
        <div className="space-y-2">
          <p className="text-sm text-gray-600">Uma linha digitável será gerada na confirmação.</p>
          {status === 'pending' && boletoNumber && (
            <div className="rounded-md border p-3 bg-gray-50">
              <div className="text-xs text-gray-600 mb-1">Linha digitável</div>
              <div className="font-mono text-sm break-all select-all" aria-live="polite">{boletoNumber}</div>
              <div className="mt-2 flex items-center justify-between gap-2">
                <div className="text-xs text-gray-600" aria-live="polite">
                  {remainingLabel ? `Expira em ${remainingLabel}` : ''}
                </div>
                <Button size="sm" onClick={() => navigator.clipboard?.writeText(boletoNumber)}>Copiar</Button>
              </div>
            </div>
          )}
        </div>
      )}
    </section>
  );
}

function formatRemaining(ms: number): string {
  const totalSeconds = Math.max(0, Math.floor(ms / 1000));
  const m = Math.floor(totalSeconds / 60);
  const s = totalSeconds % 60;
  return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
}

