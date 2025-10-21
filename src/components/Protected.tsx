'use client';

import { useEffect, useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { useAuth } from '@/store/auth';

export default function Protected({ children }: { children: React.ReactNode }) {
  const { isAuthenticated } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  const [hasHydrated, setHasHydrated] = useState(false);
  useEffect(() => {
    const persistApi = (useAuth as unknown as { persist?: { hasHydrated?: () => boolean; onFinishHydration?: (cb: () => void) => () => void } }).persist;
    const checkHydrated = () => setHasHydrated(persistApi?.hasHydrated?.() ?? true);
    checkHydrated();
    const unsub = persistApi?.onFinishHydration?.(() => setHasHydrated(true));
    return () => unsub?.();
  }, []);

  useEffect(() => {
    if (!hasHydrated) return;
    if (!isAuthenticated) {
      const nextParam = encodeURIComponent(pathname || '/');
      router.replace(`/login?next=${nextParam}`);
    }
  }, [isAuthenticated, router, pathname, hasHydrated]);

  if (!hasHydrated) {
    return (
      <div className="min-h-dvh flex items-center justify-center text-sm text-gray-500">
        Carregando...
      </div>
    );
  }
  if (!isAuthenticated) return null;
  return <>{children}</>;
}