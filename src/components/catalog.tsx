'use client';

import * as React from 'react';
import { Button } from '@/components/ui/button';
import Image from 'next/image';
import { Card, CardContent, CardFooter, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { PRODUCTS } from '@/lib/products';
import HeaderBar from '@/components/shared/HeaderBar';
import { useRouter } from 'next/navigation';
import CartDrawer from '@/components/shared/CartDrawer';
import { useCart } from '@/store/cart';
import { useAuth } from '@/store/auth';
import { formatCurrencyBRL } from '@/lib/utils';


export default function CatalogPage() {
  const router = useRouter();
  const { user, isAuthenticated } = useAuth();
  const { addProduct } = useCart();
  const [search, setSearch] = React.useState('');
  const [drawerOpen, setDrawerOpen] = React.useState(false);

  const listRef = React.useRef<HTMLDivElement | null>(null);
  const rowRefs = React.useRef<HTMLDivElement[]>([]);

  const rows = React.useMemo(() => {
    const chunks: typeof PRODUCTS[] = [];
    for (let i = 0; i < PRODUCTS.length; i += 3) {
      chunks.push(PRODUCTS.slice(i, i + 3));
    }
    return chunks;
  }, []);

  React.useEffect(() => {
    const container = listRef.current;
    if (!container) return;

    const handleScroll = () => {
      const top = container.scrollTop;
      const bottom = top + container.clientHeight;

      rowRefs.current.forEach((el) => {
        if (!el) return;
        const elTop = el.offsetTop;
        const elBottom = elTop + el.offsetHeight;
        const isVisible = elBottom > top && elTop < bottom;
        const isPast = elBottom <= top + 1;

        if (isVisible) {
          el.dataset.state = 'visible';
        } else if (isPast) {
          el.dataset.state = 'past';
        } else {
          el.dataset.state = 'hidden';
        }
      });
    };

    requestAnimationFrame(handleScroll);
    container.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('resize', handleScroll);
    return () => {
      container.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', handleScroll);
    };
  }, []);

  return (
    <div className="min-h-dvh p-6 max-w-7xl 2xl:max-w-8xl mx-auto flex flex-col">
      <HeaderBar
        search={search}
        onSearchChange={setSearch}
        logoSrc="/logo.png"
        onCartClick={() => setDrawerOpen(true)}
      />

      <div className="text-sm text-muted-foreground mb-3">Olá, <b>{user?.name}</b></div>


      <h1 className="text-2xl font-bold mb-3">Catálogo</h1>

      <div
        ref={listRef}
        className="flex-1 overflow-y-auto snap-y snap-mandatory"
      >
        {rows
          .map((group) => group.filter((p) => p.title.toLowerCase().includes(search.toLowerCase())))
          .map((group, rowIndex) => (
          <div
            key={`row-${rowIndex}`}
            ref={(el) => {
              if (el) rowRefs.current[rowIndex] = el;
            }}
            className="snap-start h-full transition-all duration-500 will-change-transform will-change-opacity data-[state=hidden]:opacity-0 data-[state=hidden]:translate-y-6 data-[state=visible]:opacity-100 data-[state=visible]:translate-y-0 data-[state=past]:opacity-0 data-[state=past]:-translate-y-4 data-[state=past]:scale-95"
            data-state="hidden"
          >
            <div className="h-full grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8 items-stretch px-4 md:px-6 lg:px-8">
              {group.map((p) => (
                <div key={p.id} className="h-full flex items-stretch pb-6">
                  <Card className="h-full w-full max-w-none flex flex-col shadow-md hover:shadow-lg transition-shadow">
                    <CardHeader className="pb-0">
                      <CardTitle className="text-xl">{p.title}</CardTitle>
                      <CardDescription className="text-base">{formatCurrencyBRL(p.price)}</CardDescription>
                    </CardHeader>
                    <CardContent className="flex-1 flex items-center justify-center py-8 md:py-10">
                      {p.image ? (
                        <div className="relative w-full h-56 md:h-64 lg:h-72 overflow-hidden rounded-lg border">
                          <Image
                            src={p.image}
                            alt={p.title}
                            fill
                            className="object-cover"
                            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 33vw, 33vw"
                            priority={false}
                          />
                        </div>
                      ) : (
                        <div className="h-full w-full rounded-lg bg-muted/40 border border-dashed flex items-center justify-center text-muted-foreground">
                          Visual do produto
                        </div>
                      )}
                    </CardContent>
                    <CardFooter className="justify-end">
                      <Button onClick={() => addProduct(p, 1)}>Adicionar</Button>
                    </CardFooter>
                  </Card>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
      <CartDrawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        onFinalize={() => {
          if (isAuthenticated) {
            router.push('/checkout');
          } else {
            router.push('/login?next=%2Fcheckout');
          }
        }}
      />
    </div>
  );
}