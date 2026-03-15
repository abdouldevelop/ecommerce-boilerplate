'use client';

import { useEffect } from 'react';
import { useAuthStore } from '@/stores/auth.store';
import { useCartStore } from '@/stores/cart.store';
import { CartDrawer } from '@/components/cart/cart-drawer';

export function Providers({ children }: { children: React.ReactNode }): React.ReactElement {
  const { loadUser, isAuthenticated } = useAuthStore();
  const { fetchCart, syncCart } = useCartStore();

  useEffect(() => {
    loadUser();
  }, [loadUser]);

  useEffect(() => {
    if (isAuthenticated) {
      syncCart().then(() => fetchCart());
    }
  }, [isAuthenticated, syncCart, fetchCart]);

  return (
    <>
      {children}
      <CartDrawer />
    </>
  );
}
