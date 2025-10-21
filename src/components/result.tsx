'use client';

import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { CheckCircle2, XCircle, AlertTriangle, Info } from 'lucide-react';
import { useCheckout } from '@/store/checkout';
import { formatCurrencyBRL } from '@/lib/utils';
import type { ComponentType } from 'react';

export default function ResultPage() {
  const sp = useSearchParams();
  const status = sp.get('status');
  const { lastOrder } = useCheckout();

  const view = getViewForStatus(status);

  const Icon = view.icon;
  const ringClass =
    view.tone === 'success' ? 'bg-green-100 text-green-700' :
    view.tone === 'error' ? 'bg-red-100 text-red-700' :
    view.tone === 'warning' ? 'bg-amber-100 text-amber-700' :
    'bg-gray-100 text-gray-700';

  return (
    <div className="min-h-dvh flex items-center justify-center p-6">
      <div className="w-full max-w-2xl border rounded-2xl p-8 space-y-6 bg-white shadow-sm">
        <div className={`mx-auto flex size-16 items-center justify-center rounded-full ${ringClass}`}>
          <Icon className="size-9" aria-hidden="true" />
        </div>
        <div className="text-center">
          <h1 className="text-2xl font-bold">{view.title}</h1>
          <p className="text-sm text-gray-600">{view.description}</p>
          {view.extra && (
            <p className="text-xs text-gray-500">{view.extra}</p>
          )}
        </div>
        {lastOrder && (
          <div className="rounded-xl border p-4">
            <div className="flex items-center justify-between mb-2">
              <div className="text-sm text-gray-600">Pedido</div>
              <div className="text-xs text-gray-500">#{lastOrder.id.slice(0, 8)}</div>
            </div>
            <div className="text-sm text-gray-700 mb-1">Cliente: <b>{lastOrder.buyer.name}</b></div>
            <div className="text-xs text-gray-500 mb-3">Contato: {lastOrder.buyer.email}</div>
            <div className="text-sm font-medium mb-2">Itens</div>
            <div className="space-y-2">
              {lastOrder.items.map(it => (
                <div key={it.id} className="flex items-center justify-between text-sm">
                  <div className="truncate pr-2">{it.title} <span className="text-gray-500">x{it.quantity}</span></div>
                  <div className="font-medium">{formatCurrencyBRL(it.price * it.quantity)}</div>
                </div>
              ))}
            </div>
            <div className="mt-3 flex items-center justify-between text-base">
              <div className="text-gray-700">Total ({lastOrder.totalItems})</div>
              <div className="font-semibold">{formatCurrencyBRL(lastOrder.totalPrice)}</div>
            </div>
            {lastOrder.pixCode && (
              <div className="mt-3 text-sm">
                <div className="text-gray-700 font-medium">Código Pix</div>
                <div className="font-mono break-all select-all text-gray-800">{lastOrder.pixCode}</div>
              </div>
            )}
            {lastOrder.boletoNumber && (
              <div className="mt-3 text-sm">
                <div className="text-gray-700 font-medium">Linha digitável</div>
                <div className="font-mono break-all select-all text-gray-800">{lastOrder.boletoNumber}</div>
              </div>
            )}
            <div className="mt-2 text-sm text-gray-700">Previsão de entrega: <b>{new Date(lastOrder.etaDate).toLocaleDateString('pt-BR')}</b></div>
          </div>
        )}
        <div className="flex gap-3 justify-center pt-2">
          {view.showRetry && (
            <Link className="rounded-lg border px-4 py-2 hover:bg-gray-50" href="/checkout">Tentar novamente</Link>
          )}
          <Link className="rounded-lg bg-black text-white px-4 py-2 hover:bg-black/90" href="/catalog">Voltar ao catálogo</Link>
        </div>
      </div>
    </div>
  );
}

type Tone = 'success' | 'error' | 'warning' | 'info';

function normalize(raw: string | null): string {
  if (!raw) return '';
  return raw.toString().trim().toLowerCase().replace(/[\s-]+/g, '_');
}

function getViewForStatus(raw: string | null): {
  title: string;
  description: string;
  extra?: string;
  tone: Tone;
  icon: ComponentType<{ className?: string }>;
  showRetry: boolean;
} {
  const key = normalize(raw);

  const success = ['approved', 'paid', 'success', 'ok'];
  const error = ['rejected', 'failed', 'error', 'denied', 'declined'];
  const warning = ['cancelled', 'canceled', 'cancelado', 'expired', 'timeout', 'expirado'];
  const info = ['pending', 'processing', 'processando', 'idle', 'aguardando'];

  if (success.includes(key)) {
    return {
      title: 'Pagamento aprovado',
      description: 'Recebemos seu pagamento com sucesso. Obrigado pela compra!',
      tone: 'success',
      icon: CheckCircle2,
      showRetry: false,
    };
  }
  if (error.includes(key)) {
    return {
      title: 'Pagamento rejeitado',
      description: 'Não foi possível aprovar seu pagamento. Verifique os dados e tente novamente.',
      tone: 'error',
      icon: XCircle,
      showRetry: true,
    };
  }
  if (warning.includes(key)) {
    return {
      title: key.includes('expired') || key.includes('expirado') ? 'Pagamento expirado' : 'Pagamento cancelado',
      description: 'A transação não foi concluída. Você pode tentar novamente quando quiser.',
      tone: 'warning',
      icon: AlertTriangle,
      showRetry: true,
    };
  }
  if (info.includes(key)) {
    return {
      title: 'Pagamento em processamento',
      description: 'Estamos processando sua transação. Você será atualizado em instantes.',
      tone: 'info',
      icon: Info,
      showRetry: false,
    };
  }

  return {
    title: 'Status desconhecido',
    description: 'Não conseguimos identificar o status informado.',
    extra: raw ? `Valor recebido: ${raw}` : undefined,
    tone: 'info',
    icon: Info,
    showRetry: true,
  };
}