"use client";

import Link from 'next/link';
import { useEffect, useMemo } from 'react';
import Protected from '@/components/Protected';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/store/auth';
import { useCart, useCartTotals } from '@/store/cart';
import { useCheckout } from '@/store/checkout';
import type { IPaymentMethod } from '@/types';
import { formatCurrencyBRL } from '@/lib/utils';
import { isValidCardNumber, isValidCVV, isValidEmail, isValidExpiry } from '@/lib/validation';

import BuyerForm from '@/components/checkout/BuyerForm';
import CartItems from '@/components/checkout/CartItems';
import PaymentSection from '@/components/checkout/PaymentSection';
import OrderSummary from '@/components/checkout/OrderSummary';

export default function CheckoutPage() {
  return (
    <Protected>
      <CheckoutInner />
    </Protected>
  );
}

function CheckoutInner() {
  const router = useRouter();
  const { user, logout } = useAuth();
  const { items, incrementQuantity, decrementQuantity, removeProduct, clearCart } = useCart();
  const { totalItems, totalPrice } = useCartTotals();
  const { buyer, setBuyer, method, setMethod, card, setCard, preparePaymentArtifacts, status, startPayment, reset, saveLastOrder, pixCode, boletoNumber, getRemainingTtlMs, checkAndExpireIfNeeded } = useCheckout();

  const paymentMethodLabel: Record<IPaymentMethod, string> = {
    pix: 'Pix',
    credit_card: 'Cartão de crédito',
    boleto: 'Boleto',
  };

  useEffect(() => {
    setBuyer({ name: user?.name || '', email: user?.email || '' });
  }, [setBuyer, user]);

  useEffect(() => {
    if (status === 'pending') {
      reset();
    }
  }, [reset, status]);

  useEffect(() => {
    if (status === 'approved' || status === 'rejected' || status === 'cancelled' || status === 'expired') {
      const s = status;
      const orderId = (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') ? crypto.randomUUID() : `${Date.now()}-${Math.random().toString(16).slice(2)}`;
      const now = new Date();
      const eta = new Date(now.getTime() + 5 * 24 * 60 * 60 * 1000);
      const orderItems = items.map(i => ({ id: i.product.id, title: i.product.title, price: i.product.price, image: i.product.image, quantity: i.quantity }));
      const buyerInfo = { name: buyer.name || user?.name || '', email: buyer.email || user?.email || '' };
      saveLastOrder({
        id: orderId,
        buyer: buyerInfo,
        method,
        status: s,
        items: orderItems,
        totalItems,
        totalPrice,
        createdAt: now.toISOString(),
        etaDate: eta.toISOString(),
        pixCode: method === 'pix' ? pixCode : undefined,
        boletoNumber: method === 'boleto' ? boletoNumber : undefined,
      });
      if (s === 'approved') {
        clearCart();
      }
      reset();
      router.replace(`/result?status=${s}`);
    }
  }, [status, clearCart, reset, router, saveLastOrder, items, buyer, method, totalItems, totalPrice, user, pixCode, boletoNumber]);

  const canConfirm = useMemo(() => {
    if (!buyer.name || !buyer.email) return false;
    if (!isValidEmail(buyer.email)) return false;
    if (!method) return false;
    if (method === 'credit_card') {
      const holderOk = Boolean(card?.holder && card?.holder.trim().length > 1);
      const numberOk = Boolean(card?.number && isValidCardNumber(card.number));
      const expOk = Boolean(card?.exp && isValidExpiry(card.exp));
      const cvvOk = Boolean(card?.cvv && isValidCVV(card.cvv));
      return holderOk && numberOk && expOk && cvvOk;
    }
    return true;
  }, [buyer.email, buyer.name, card?.cvv, card?.exp, card?.holder, card?.number, method]);

  useEffect(() => {
    if (status !== 'pending') return;
    if (method !== 'pix' && method !== 'boleto') return;
    const interval = setInterval(() => {
      checkAndExpireIfNeeded();
    }, 1000);
    return () => clearInterval(interval);
  }, [status, method, checkAndExpireIfNeeded]);

  const remainingMs = status === 'pending' ? getRemainingTtlMs() : undefined;

  return (
    <div className="min-h-dvh bg-gray-50">
      <div className="mx-auto max-w-6xl p-6 lg:p-8 space-y-6">
        <header className="flex items-center justify-between">
          <Link href="/catalog" className="inline-flex items-center gap-2 text-sm text-gray-700 hover:text-black transition-colors">
            <span className="inline-block rotate-180">➜</span>
            <span className="underline">Voltar ao catálogo</span>
          </Link>
          <div className="flex items-center gap-3">
            <div className="hidden sm:flex items-center gap-2 rounded-full bg-white px-4 py-1 shadow-sm border text-sm text-gray-700" aria-label={`Itens: ${totalItems}, Total: ${formatCurrencyBRL(totalPrice)}`}>
              <span>Itens:</span>
              <b>{totalItems}</b>
              <span className="text-gray-300">•</span>
              <span>Total:</span>
              <b>{formatCurrencyBRL(totalPrice)}</b>
            </div>
            <button onClick={logout} className="text-sm font-medium text-red-600 hover:text-red-700 underline">
              Sair
            </button>
          </div>
        </header>

        <div className="grid gap-6 lg:grid-cols-3">
          <div className="lg:col-span-2 space-y-6">
            <BuyerForm buyerName={buyer.name} buyerEmail={buyer.email} onChange={(b) => setBuyer(b)} />
            <CartItems
              items={items}
              totalItems={totalItems}
              totalPrice={totalPrice}
              onIncrement={incrementQuantity}
              onDecrement={decrementQuantity}
              onRemove={removeProduct}
            />
            <PaymentSection
              method={method}
              setMethod={setMethod}
              card={card}
              setCard={setCard}
              paymentMethodLabel={paymentMethodLabel}
              pixCode={pixCode}
              boletoNumber={boletoNumber}
              status={status}
              remainingMs={remainingMs ?? undefined}
            />
          </div>

          <aside className="space-y-6">
            <OrderSummary
              buyerName={buyer.name}
              buyerEmail={buyer.email}
              method={method}
              paymentMethodLabel={paymentMethodLabel}
              totalItems={totalItems}
              totalPrice={totalPrice}
              canConfirm={canConfirm}
              status={status}
              onConfirm={() => { preparePaymentArtifacts(); startPayment(); }}
            />
          </aside>
        </div>
      </div>
    </div>
  );
}