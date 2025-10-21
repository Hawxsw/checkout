'use client';

import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { useCart, useCartTotals } from '@/store/cart';
import * as React from 'react';
import { X } from 'lucide-react';
import { formatCurrencyBRL } from '@/lib/utils';

type CartDrawerProps = {
  open: boolean;
  onClose: () => void;
  onFinalize: () => void;
};

export default function CartDrawer({ open, onClose, onFinalize }: CartDrawerProps) {
  const [mounted, setMounted] = React.useState(false);
  React.useEffect(() => setMounted(true), []);
  const { items, incrementQuantity, decrementQuantity, removeProduct } = useCart();
  const { totalItems, totalPrice } = useCartTotals();
  const panelRef = React.useRef<HTMLDivElement | null>(null);
  const firstFocusRef = React.useRef<HTMLButtonElement | null>(null);

  React.useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  React.useEffect(() => {
    if (open) {
      setTimeout(() => {
        firstFocusRef.current?.focus();
      }, 0);
    }
  }, [open]);

  if (!mounted) return null;

  return (
    <div className={`fixed inset-0 z-40 ${open ? '' : 'pointer-events-none'}`} aria-hidden={!open}>
      <div
        className={`absolute inset-0 bg-black/40 transition-opacity duration-300 ${open ? 'opacity-100' : 'opacity-0'}`}
        onClick={onClose}
      />
      <div
        className={`absolute right-0 top-0 h-full w-full max-w-md bg-background border-l shadow-xl transition-transform duration-300 ${open ? 'translate-x-0' : 'translate-x-full'}`}
        role="dialog"
        aria-modal="true"
        aria-labelledby="cart-title"
        ref={panelRef}
      >
        <div className="flex items-center justify-between p-4 border-b">
          <div id="cart-title" className="font-semibold">Seu carrinho</div>
          <Button ref={firstFocusRef} variant="ghost" size="icon" aria-label="Fechar" onClick={onClose}>
            <X className="size-5" />
          </Button>
        </div>
        <div className="h-[calc(100%-9rem)] overflow-y-auto p-4 space-y-3">
          {items.length === 0 ? (
            <div className="text-sm text-muted-foreground">Seu carrinho está vazio.</div>
          ) : (
            items.map(({ product, quantity }) => (
              <Card key={product.id} className="">
                <CardContent className="py-4">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="font-medium leading-tight">{product.title}</div>
                      <div className="text-sm text-muted-foreground">Qtd: {quantity}</div>
                    </div>
                    <div className="text-sm font-medium">{formatCurrencyBRL(product.price)}</div>
                  </div>
                  <div className="mt-3 flex items-center gap-2">
                    <Button size="sm" variant="outline" onClick={() => decrementQuantity(product.id)}>-</Button>
                    <div className="text-sm w-6 text-center">{quantity}</div>
                    <Button size="sm" onClick={() => incrementQuantity(product.id)}>+</Button>
                    <div className="ml-auto">
                      <Button size="sm" variant="destructive" onClick={() => removeProduct(product.id)}>Remover</Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))
          )}
        </div>
        <div className="absolute bottom-0 left-0 right-0 border-t p-4 bg-background">
          <div className="flex items-center justify-between text-sm mb-3" aria-label={`Itens: ${totalItems}, Total: ${formatCurrencyBRL(totalPrice)}`}>
            <div>Itens: {totalItems}</div>
            <div>Total: {formatCurrencyBRL(totalPrice)}</div>
          </div>
          <div className="flex gap-2">
            <Button className="flex-1" variant="outline" onClick={onClose}>Continuar comprando</Button>
            <Button className="flex-1" onClick={onFinalize} disabled={items.length === 0}>Finalizar</Button>
          </div>
        </div>
      </div>
    </div>
  );
}


