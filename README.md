## Checkout Challenge

Aplicação web de catálogo e checkout construída com Next.js (App Router), React 19, TypeScript e Zustand. Inclui autenticação mock, carrinho persistente e simulação de pagamento (Pix, Boleto e Cartão).

### Requisitos
- Node.js 18+ (recomendado 20+)
- pnpm 9+ (ou npm/yarn – exemplos abaixo usam pnpm)

### Instalação
```bash
pnpm install
```

### Desenvolvimento
```bash
pnpm dev
```
Acesse `http://localhost:3000`.

### Build e produção
```bash
pnpm build
pnpm start
```

### Lint
```bash
pnpm lint
```

## Fluxo e rotas principais
- `/` (Home): tela de login/registro.
- `/catalog`: catálogo de produtos com carrinho lateral.
- `/checkout`: checkout com dados do comprador, itens e pagamento.
- `/result`: resultado do pedido (aprovado, rejeitado, cancelado ou expirado).

## Autenticação (mock)
- Registro e login armazenados em `localStorage` via Zustand.
- Chave de usuários: `mock-users`.
- Ao registrar, o usuário é autenticado automaticamente.

## Carrinho e Checkout
- Carrinho persistido em `localStorage` (Zustand) com a chave: `cart-storage`.
- Checkout persistido com a chave: `checkout-storage`.
- Métodos de pagamento: `pix`, `boleto`, `credit_card` (simulados).
- Pix e Boleto possuem TTL de expiração durante status `pending`.

## Simulação de pagamento
- Implementada em `src/services/payment-simulation.ts`.
- Lógica de estado do checkout em `src/store/checkout.ts`.

## Atalhos de navegação
- Catálogo possui botão de adicionar ao carrinho e abre o `CartDrawer`.
- Ao finalizar no carrinho:
  - Se autenticado: redireciona para `/checkout`.
  - Se não autenticado: redireciona para `/login?next=%2Fcheckout`.

## Configurações e ferramentas
- Next.js 15 com App Router.
- TypeScript estrito, path alias `@/*` configurado em `tsconfig.json`.
- ESLint com `eslint-config-next`; comandos via `pnpm lint`.
- Tailwind CSS via PostCSS 4 (`postcss.config.mjs`).
- Shadcn UI (tokens em `components.json`).
- Imagens remotas permitidas: `images.unsplash.com` (ver `next.config.ts`).

## Scripts (package.json)
- `dev`: Next Dev com Turbopack
- `build`: Next Build com Turbopack
- `start`: Next Start
- `lint`: ESLint

## Dados e assets
- Produtos mock: `src/lib/products.ts`.
- Utilitários: `src/lib/utils.ts` e validações `src/lib/validation.ts`.
- Imagens em `public/`.

## Observações de execução
- O app usa `localStorage`; recursos de autenticação/carrinho requerem ambiente de browser.
- Limpeza de dados: apague as chaves `mock-users`, `auth-storage`, `cart-storage` e `checkout-storage` do `localStorage` para reset.

## Como testar rapidamente
1. Inicie com `pnpm dev`.
2. Registre um usuário na home (`/`).
3. Acesse `/catalog`, adicione itens ao carrinho e clique em “Finalizar”.
4. Em `/checkout`, selecione método e confirme; confira `/result`.

## Licença
Uso apenas para avaliação técnica.
