'use client';

import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/store/auth';
import { useCartTotals } from '@/store/cart';
import { Input } from '@/components/ui/input';
import Image from 'next/image';
import * as React from 'react';
import { ShoppingCart, Search } from 'lucide-react';

type HeaderBarProps = {
  search: string;
  onSearchChange: (value: string) => void;
  logoSrc?: string;
  onCartClick?: () => void;
  avatarSrc?: string;
};

function getInitials(name?: string): string {
  if (!name) return 'U';
  const parts = name.trim().split(/\s+/).slice(0, 2);
  return parts.map((p) => p[0]?.toUpperCase() ?? '').join('') || 'U';
}

export default function HeaderBar({ search, onSearchChange, logoSrc, onCartClick, avatarSrc }: HeaderBarProps) {
  const { user, logout } = useAuth();
  const { totalItems } = useCartTotals();
  const [mounted, setMounted] = React.useState(false);
  React.useEffect(() => setMounted(true), []);
  const [menuOpen, setMenuOpen] = React.useState(false);
  const profileRef = React.useRef<HTMLDivElement | null>(null);
  React.useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (!profileRef.current) return;
      if (!profileRef.current.contains(e.target as Node)) setMenuOpen(false);
    };
    document.addEventListener('mousedown', onDocClick);
    return () => document.removeEventListener('mousedown', onDocClick);
  }, []);

  return (
    <header className="sticky top-0 z-10 mb-4 border bg-background/70 backdrop-blur supports-[backdrop-filter]:bg-background/60 shadow-sm rounded-xl">
      <div className="mx-auto max-w-7xl px-3 md:px-6 flex items-center gap-3 md:gap-4 justify-between py-2.5 md:py-3">
        <Link href="/" aria-label="Home" className="shrink-0">
          {logoSrc ? (
            <div className="relative h-10 w-10 md:h-12 md:w-12 overflow-hidden rounded-xl border">
              <Image src={logoSrc} alt="Logo" fill className="object-cover" />
            </div>
          ) : (
            <div className="h-10 w-10 md:h-12 md:w-12 rounded-xl border bg-muted" />
          )}
        </Link>
        <div className="flex-1 max-w-2xl">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" aria-hidden="true" />
            <Input
              value={search}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Buscar produto..."
              className="w-full h-10 md:h-11 rounded-full shadow-sm pl-9 pr-4 focus-visible:ring-2 focus-visible:ring-primary/50 focus-visible:ring-offset-2"
              inputMode="search"
            />
          </div>
        </div>
        <div className="flex items-center gap-3">
          <Button
            variant="secondary"
            size="icon-lg"
            className="group rounded-full shadow-sm relative focus-visible:ring-2 focus-visible:ring-primary/50 focus-visible:ring-offset-2 transition"
            onClick={onCartClick}
            aria-label="Abrir carrinho"
          >
            <ShoppingCart className="size-5 md:size-6" />
            <span
              className="absolute -top-1 -right-1 min-w-5 h-5 px-1 rounded-full bg-primary text-primary-foreground text-[11px] leading-5 text-center transition-transform group-hover:scale-110"
              suppressHydrationWarning
            >
              {mounted ? totalItems : 0}
            </span>
          </Button>
          <div className="relative" ref={profileRef}>
            <Button
              variant="outline"
              size="icon"
              className="rounded-full focus-visible:ring-2 focus-visible:ring-primary/50 focus-visible:ring-offset-2"
              aria-label="Abrir menu do usuário"
              aria-haspopup="menu"
              aria-expanded={menuOpen}
              onClick={() => setMenuOpen((o) => !o)}
            >
              {avatarSrc ? (
                <span className="relative inline-block h-8 w-8 overflow-hidden rounded-full">
                  <Image src={avatarSrc} alt="Avatar" fill className="object-cover" />
                </span>
              ) : (
                <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-muted text-xs font-medium" suppressHydrationWarning>
                  {mounted ? getInitials(user?.name) : ''}
                </span>
              )}
            </Button>
            {menuOpen && (
              <div className="absolute right-0 mt-2 w-44 rounded-xl border bg-popover/95 backdrop-blur shadow-lg p-1 ring-1 ring-border/50">
                <Button
                  variant="ghost"
                  className="w-full justify-start rounded-lg"
                  onClick={() => {
                    setMenuOpen(false);
                    logout();
                  }}
                >
                  Sair
                </Button>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}


