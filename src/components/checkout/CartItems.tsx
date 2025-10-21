'use client';

import Image from 'next/image';
import Link from 'next/link';
import type { ICartItem } from '@/store/cart';
import { formatCurrencyBRL } from '@/lib/utils';

export type CartItemsProps = {
  items: ICartItem[];
  totalItems: number;
  totalPrice: number;
  onIncrement: (productId: number) => void;
  onDecrement: (productId: number) => void;
  onRemove: (productId: number) => void;
};

export default function CartItems({ items, totalItems, totalPrice, onIncrement, onDecrement, onRemove }: CartItemsProps) {
  return (
    <section className="bg-white border rounded-xl p-5 lg:p-6 shadow-sm space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="font-semibold text-lg">Seu carrinho</h2>
        {items.length > 0 && (
          <div className="text-sm text-gray-600">{totalItems} item{totalItems > 1 ? 's' : ''}</div>
        )}
      </div>
      {items.length === 0 ? (
        <p className="text-sm text-gray-600">Carrinho vazio. <Link className="underline" href="/catalog">Adicionar produtos</Link></p>
      ) : (
        <div className="space-y-3">
          {items.map((i) => (
            <div key={i.product.id} className="flex items-center justify-between gap-3 border rounded-lg p-3 hover:shadow-sm transition bg-white">
              <div className="flex items-center gap-3 min-w-0">
                <div className="size-14 shrink-0 overflow-hidden rounded-md border bg-gray-50">
                  <Image
                    src={i.product.image || '/file.svg'}
                    alt={i.product.title}
                    width={56}
                    height={56}
                    className="h-full w-full object-cover"
                  />
                </div>
                <div className="min-w-0">
                  <div className="font-medium truncate" title={i.product.title}>{i.product.title}</div>
                  <div className="text-sm text-gray-500">{formatCurrencyBRL(i.product.price)}</div>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button
                  className="h-8 w-8 rounded-md border bg-white hover:bg-gray-50 active:scale-95 transition text-lg leading-none"
                  onClick={() => onDecrement(i.product.id)}
                  aria-label={`Diminuir quantidade de ${i.product.title}`}
                >
                  −
                </button>
                <span className="w-6 text-center tabular-nums">{i.quantity}</span>
                <button
                  className="h-8 w-8 rounded-md border bg-white hover:bg-gray-50 active:scale-95 transition text-lg leading-none"
                  onClick={() => onIncrement(i.product.id)}
                  aria-label={`Aumentar quantidade de ${i.product.title}`}
                >
                  +
                </button>
                <button
                  className="ml-2 text-sm text-red-600 hover:text-red-700 underline"
                  onClick={() => onRemove(i.product.id)}
                >
                  Remover
                </button>
              </div>
            </div>
          ))}
          <div className="text-right font-semibold">Total: {formatCurrencyBRL(totalPrice)}</div>
        </div>
      )}
    </section>
  );
}


