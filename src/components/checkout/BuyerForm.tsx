'use client';

import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { isValidEmail } from '@/lib/validation';

export type BuyerFormProps = {
  buyerName: string;
  buyerEmail: string;
  onChange: (buyer: { name: string; email: string }) => void;
};

export default function BuyerForm({ buyerName, buyerEmail, onChange }: BuyerFormProps) {
  return (
    <section className="bg-white border rounded-xl p-5 lg:p-6 shadow-sm space-y-4">
      <h2 className="font-semibold text-lg">Dados do comprador</h2>
      <div className="grid sm:grid-cols-2 gap-4">
        <div>
          <Label className="text-sm text-gray-600" htmlFor="buyer-name">Nome</Label>
          <Input id="buyer-name" className="bg-white" placeholder="Seu nome" value={buyerName} onChange={e => onChange({ name: e.target.value, email: buyerEmail })} />
        </div>
        <div>
          <Label className="text-sm text-gray-600" htmlFor="buyer-email">E-mail</Label>
          <Input id="buyer-email" type="email" inputMode="email" className="bg-white" placeholder="seu@email.com" value={buyerEmail}
            onChange={e => onChange({ name: buyerName, email: e.target.value })} />
          {!isValidEmail(buyerEmail) && buyerEmail && (
            <div className="text-xs text-red-600 mt-1">E-mail inválido</div>
          )}
        </div>
      </div>
    </section>
  );
}


