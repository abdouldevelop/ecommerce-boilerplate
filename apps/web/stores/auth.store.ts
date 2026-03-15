'use client';

import { create } from 'zustand';
import { api, ApiError } from '@/lib/api';

interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  role: string;
}

interface AuthState {
  user: User | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (data: {
    email: string;
    password: string;
    firstName: string;
    lastName: string;
    phone?: string;
  }) => Promise<void>;
  logout: () => Promise<void>;
  loadUser: () => Promise<void>;
  setUser: (user: User | null) => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  isLoading: true,
  isAuthenticated: false,

  login: async (email: string, password: string): Promise<void> => {
    const response = await api.post<{
      user: User;
      tokens: { accessToken: string; refreshToken: string };
    }>('/auth/login', { email, password }, { skipAuth: true });

    localStorage.setItem('accessToken', response.tokens.accessToken);
    localStorage.setItem('refreshToken', response.tokens.refreshToken);

    set({ user: response.user, isAuthenticated: true });
  },

  register: async (data): Promise<void> => {
    const response = await api.post<{
      user: User;
      tokens: { accessToken: string; refreshToken: string };
    }>('/auth/register', data, { skipAuth: true });

    localStorage.setItem('accessToken', response.tokens.accessToken);
    localStorage.setItem('refreshToken', response.tokens.refreshToken);

    set({ user: response.user, isAuthenticated: true });
  },

  logout: async (): Promise<void> => {
    try {
      await api.post('/auth/logout');
    } catch {
      // Ignore errors on logout
    }
    localStorage.removeItem('accessToken');
    localStorage.removeItem('refreshToken');
    set({ user: null, isAuthenticated: false });
  },

  loadUser: async (): Promise<void> => {
    const token = typeof window !== 'undefined' ? localStorage.getItem('accessToken') : null;
    if (!token) {
      set({ isLoading: false });
      return;
    }

    try {
      const user = await api.get<User>('/users/me');
      set({ user, isAuthenticated: true, isLoading: false });
    } catch (error) {
      if (error instanceof ApiError && error.status === 401) {
        localStorage.removeItem('accessToken');
        localStorage.removeItem('refreshToken');
      }
      set({ user: null, isAuthenticated: false, isLoading: false });
    }
  },

  setUser: (user: User | null): void => {
    set({ user, isAuthenticated: !!user });
  },
}));
