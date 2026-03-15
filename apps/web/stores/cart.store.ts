'use client';

import { create } from 'zustand';
import { api } from '@/lib/api';

interface Product {
  id: string;
  name: string;
  slug: string;
  price: number;
  images: string[];
  stock: number;
}

interface CartItem {
  id: string;
  productId: string;
  quantity: number;
  product: Product;
}

interface CartState {
  items: CartItem[];
  total: number;
  itemCount: number;
  isOpen: boolean;
  isLoading: boolean;
  openCart: () => void;
  closeCart: () => void;
  toggleCart: () => void;
  fetchCart: () => Promise<void>;
  addItem: (productId: string, quantity?: number) => Promise<void>;
  updateItem: (itemId: string, quantity: number) => Promise<void>;
  removeItem: (itemId: string) => Promise<void>;
  clearCart: () => Promise<void>;
  syncCart: () => Promise<void>;
  addLocalItem: (product: Product, quantity?: number) => void;
  removeLocalItem: (productId: string) => void;
  updateLocalItem: (productId: string, quantity: number) => void;
}

function calculateTotal(items: CartItem[]): { total: number; itemCount: number } {
  return {
    total: items.reduce((sum, item) => sum + item.product.price * item.quantity, 0),
    itemCount: items.reduce((sum, item) => sum + item.quantity, 0),
  };
}

export const useCartStore = create<CartState>((set, get) => ({
  items: [],
  total: 0,
  itemCount: 0,
  isOpen: false,
  isLoading: false,

  openCart: (): void => set({ isOpen: true }),
  closeCart: (): void => set({ isOpen: false }),
  toggleCart: (): void => set((s) => ({ isOpen: !s.isOpen })),

  fetchCart: async (): Promise<void> => {
    try {
      set({ isLoading: true });
      const data = await api.get<{
        items: CartItem[];
        total: number;
        itemCount: number;
      }>('/cart');
      set({ items: data.items, total: data.total, itemCount: data.itemCount });
    } catch {
      // User not logged in - keep local cart
    } finally {
      set({ isLoading: false });
    }
  },

  addItem: async (productId: string, quantity = 1): Promise<void> => {
    try {
      const data = await api.post<{
        items: CartItem[];
        total: number;
        itemCount: number;
      }>('/cart/items', { productId, quantity });
      set({ items: data.items, total: data.total, itemCount: data.itemCount, isOpen: true });
    } catch {
      // Fallback: handled by caller
    }
  },

  updateItem: async (itemId: string, quantity: number): Promise<void> => {
    try {
      const data = await api.put<{
        items: CartItem[];
        total: number;
        itemCount: number;
      }>(`/cart/items/${itemId}`, { quantity });
      set({ items: data.items, total: data.total, itemCount: data.itemCount });
    } catch {
      // Handled by caller
    }
  },

  removeItem: async (itemId: string): Promise<void> => {
    try {
      const data = await api.delete<{
        items: CartItem[];
        total: number;
        itemCount: number;
      }>(`/cart/items/${itemId}`);
      set({ items: data.items, total: data.total, itemCount: data.itemCount });
    } catch {
      // Handled by caller
    }
  },

  clearCart: async (): Promise<void> => {
    try {
      await api.delete('/cart');
      set({ items: [], total: 0, itemCount: 0 });
    } catch {
      // Handled by caller
    }
  },

  syncCart: async (): Promise<void> => {
    const { items } = get();
    if (items.length === 0) return;

    try {
      const data = await api.post<{
        items: CartItem[];
        total: number;
        itemCount: number;
      }>('/cart/sync', {
        items: items.map((i) => ({
          productId: i.productId || i.product?.id,
          quantity: i.quantity,
        })),
      });
      set({ items: data.items, total: data.total, itemCount: data.itemCount });
    } catch {
      // Sync failed - keep local
    }
  },

  // Local cart operations (for non-authenticated users)
  addLocalItem: (product: Product, quantity = 1): void => {
    set((state) => {
      const existing = state.items.find((i) => i.product.id === product.id);
      let newItems: CartItem[];
      if (existing) {
        newItems = state.items.map((i) =>
          i.product.id === product.id
            ? { ...i, quantity: i.quantity + quantity }
            : i,
        );
      } else {
        newItems = [
          ...state.items,
          {
            id: `local-${Date.now()}`,
            productId: product.id,
            quantity,
            product,
          },
        ];
      }
      return { items: newItems, ...calculateTotal(newItems), isOpen: true };
    });
  },

  removeLocalItem: (productId: string): void => {
    set((state) => {
      const newItems = state.items.filter((i) => i.product.id !== productId);
      return { items: newItems, ...calculateTotal(newItems) };
    });
  },

  updateLocalItem: (productId: string, quantity: number): void => {
    set((state) => {
      const newItems =
        quantity === 0
          ? state.items.filter((i) => i.product.id !== productId)
          : state.items.map((i) =>
              i.product.id === productId ? { ...i, quantity } : i,
            );
      return { items: newItems, ...calculateTotal(newItems) };
    });
  },
}));
