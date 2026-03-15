'use client';

import { create } from 'zustand';
import { api } from '@/lib/api';

interface Product {
  id: string;
  name: string;
  slug: string;
  price: number;
  images: string[];
}

interface SearchState {
  query: string;
  results: Product[];
  isSearching: boolean;
  isOpen: boolean;
  setQuery: (query: string) => void;
  search: (query: string) => Promise<void>;
  clearSearch: () => void;
  openSearch: () => void;
  closeSearch: () => void;
}

let debounceTimer: ReturnType<typeof setTimeout> | null = null;

export const useSearchStore = create<SearchState>((set) => ({
  query: '',
  results: [],
  isSearching: false,
  isOpen: false,

  setQuery: (query: string): void => {
    set({ query });

    if (debounceTimer) clearTimeout(debounceTimer);

    if (!query.trim()) {
      set({ results: [], isSearching: false });
      return;
    }

    set({ isSearching: true });
    debounceTimer = setTimeout(async () => {
      try {
        const results = await api.get<Product[]>(
          `/products/search?q=${encodeURIComponent(query)}&take=8`,
          { skipAuth: true },
        );
        set({ results, isSearching: false });
      } catch {
        set({ results: [], isSearching: false });
      }
    }, 300);
  },

  search: async (query: string): Promise<void> => {
    if (!query.trim()) return;
    set({ isSearching: true, query });

    try {
      const results = await api.get<Product[]>(
        `/products/search?q=${encodeURIComponent(query)}&take=20`,
        { skipAuth: true },
      );
      set({ results, isSearching: false });
    } catch {
      set({ results: [], isSearching: false });
    }
  },

  clearSearch: (): void => {
    set({ query: '', results: [], isOpen: false });
  },

  openSearch: (): void => set({ isOpen: true }),
  closeSearch: (): void => set({ isOpen: false }),
}));
