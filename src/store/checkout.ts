'use client';

import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { IPaymentMethod, IPaymentStatus } from '@/types';
import { PaymentSimulation } from '@/services/payment-simulation';


interface Buyer {
  name: string;
  email: string;
}

interface CardData {
  holder: string;
  number: string;
  exp: string;
  cvv: string;
}

interface OrderItem {
  id: number;
  title: string;
  price: number;
  image?: string;
  quantity: number;
}

interface OrderSummary {
  id: string;
  buyer: Buyer;
  method: IPaymentMethod | null;
  status: IPaymentStatus;
  items: OrderItem[];
  totalItems: number;
  totalPrice: number;
  createdAt: string;
  etaDate: string;
  pixCode?: string;
  boletoNumber?: string;
}

interface CheckoutState {
  buyer: Buyer;
  method: IPaymentMethod | null;
  status: IPaymentStatus;
  card?: CardData;
  pixCode?: string;
  boletoNumber?: string;
  attemptId?: string;
  expiresAt?: string;
  lastOrder?: OrderSummary;
  setBuyer: (buyer: Buyer) => void;
  setMethod: (method: IPaymentMethod) => void;
  setCard: (card: CardData) => void;
  preparePaymentArtifacts: () => void;
  reset: () => void;
  startPayment: () => Promise<void>;
  checkAndExpireIfNeeded: () => void;
  getRemainingTtlMs: () => number | null;
  saveLastOrder: (order: OrderSummary) => void;
  clearLastOrder: () => void;
}
const STORAGE_KEYS = {
  CHECKOUT: 'checkout-storage',
} as const;

const PIX_CODE_SAMPLE = '00020126580014BR.GOV.BCB.PIX...';
const BOLETO_NUMBER_SAMPLE = '23793.38127 60001.234567 89012.345678 1 23450000010000';

const SIMULATED_PROCESSING_DELAY = 1500;
const TTL_MS_PIX = 10 * 60 * 1000;
const TTL_MS_BOLETO = 2 * 24 * 60 * 60 * 1000;

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

 

export const useCheckout = create<CheckoutState>()(
  persist(
    (set, get) => ({
      buyer: { name: '', email: '' },
      method: null,
      status: 'idle',

      setBuyer(buyer: Buyer) {
        set({ buyer });
      },

      setMethod(method: IPaymentMethod) {
        set({ method });
      },

      setCard(card: CardData) {
        set({ card });
      },

      preparePaymentArtifacts(): void {
        const { method } = get();
        const now = Date.now();
        const newAttemptId = typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
          ? crypto.randomUUID()
          : `${now}-${Math.random().toString(16).slice(2)}`;

        if (method === 'pix') {
          set({
            pixCode: PIX_CODE_SAMPLE,
            boletoNumber: undefined,
            attemptId: newAttemptId,
            expiresAt: new Date(now + TTL_MS_PIX).toISOString(),
          });
          return;
        }
        if (method === 'boleto') {
          set({
            boletoNumber: BOLETO_NUMBER_SAMPLE,
            pixCode: undefined,
            attemptId: newAttemptId,
            expiresAt: new Date(now + TTL_MS_BOLETO).toISOString(),
          });
          return;
        }
        
        set({
          pixCode: undefined,
          boletoNumber: undefined,
          attemptId: newAttemptId,
          expiresAt: undefined,
        });
      },

      reset(): void {
        set({
          buyer: { name: '', email: '' },
          method: null,
          status: 'idle',
          card: undefined,
          pixCode: undefined,
          boletoNumber: undefined,
          attemptId: undefined,
          expiresAt: undefined,
        });
      },

      async startPayment(): Promise<void> {
        const { method, card, status, expiresAt } = get();
        
        if (status === 'pending') return;
        set({ status: 'pending' });
        await sleep(SIMULATED_PROCESSING_DELAY);

        let newStatus: IPaymentStatus = 'rejected';

        switch (method) {
          case 'credit_card':
            newStatus = PaymentSimulation.simulateCardPayment(card?.number);
            break;
          case 'pix':
            
            if (expiresAt && Date.now() > new Date(expiresAt).getTime()) {
              newStatus = 'expired';
            } else {
              newStatus = PaymentSimulation.simulatePixPayment();
            }
            break;
          case 'boleto':
            if (expiresAt && Date.now() > new Date(expiresAt).getTime()) {
              newStatus = 'expired';
            } else {
              newStatus = PaymentSimulation.simulateBoletoPayment();
            }
            break;
          default:
            newStatus = 'rejected';
        }

        set({ status: newStatus });
      },

      checkAndExpireIfNeeded() {
        const { status, expiresAt } = get();
        if (status !== 'pending') return;
        if (!expiresAt) return;
        const now = Date.now();
        const exp = new Date(expiresAt).getTime();
        if (now >= exp) {
          set({ status: 'expired' });
        }
      },

      getRemainingTtlMs() {
        const { expiresAt } = get();
        if (!expiresAt) return null;
        const remaining = new Date(expiresAt).getTime() - Date.now();
        return Math.max(0, remaining);
      },

      saveLastOrder(order: OrderSummary) {
        set({ lastOrder: order });
      },

      clearLastOrder() {
        set({ lastOrder: undefined });
      },
    }),
    {
      name: STORAGE_KEYS.CHECKOUT,
      partialize: (state) => ({
        buyer: state.buyer,
        method: state.method,
        status: state.status,
        pixCode: state.pixCode,
        boletoNumber: state.boletoNumber,
        attemptId: state.attemptId,
        expiresAt: state.expiresAt,
        lastOrder: state.lastOrder,
      }),
    }
  )
);
