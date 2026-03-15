'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { api } from '@/lib/api';
import { useAuthStore } from '@/stores/auth.store';
import { formatPrice } from '@/lib/utils';
import { Spinner } from '@/components/ui/spinner';

interface Stats {
  totalOrders: number;
  pendingOrders: number;
  totalRevenue: number;
  paidRevenue: number;
}

interface UserStats {
  total: number;
}

export default function AdminPage(): React.ReactElement {
  const router = useRouter();
  const { user, isAuthenticated, isLoading: authLoading } = useAuthStore();
  const [orderStats, setOrderStats] = useState<Stats | null>(null);
  const [userStats, setUserStats] = useState<UserStats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!authLoading && (!isAuthenticated || user?.role !== 'ADMIN')) {
      router.push('/');
    }
  }, [authLoading, isAuthenticated, user, router]);

  useEffect(() => {
    async function load(): Promise<void> {
      try {
        const [stats, users] = await Promise.all([
          api.get<Stats>('/orders/admin/stats'),
          api.get<{ total: number }>('/users?take=1'),
        ]);
        setOrderStats(stats);
        setUserStats(users);
      } catch {
        // Handle error
      } finally {
        setLoading(false);
      }
    }
    if (user?.role === 'ADMIN') load();
  }, [user]);

  if (authLoading || loading) return <Spinner className="py-16" size="lg" />;

  const adminLinks = [
    { href: '/admin/produits', label: 'Produits', desc: 'Gerer les produits', icon: '📦' },
    { href: '/admin/categories', label: 'Categories', desc: 'Gerer les categories', icon: '🏷' },
    { href: '/admin/commandes', label: 'Commandes', desc: 'Gerer les commandes', icon: '📋' },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="text-3xl font-bold text-gray-900 mb-8">Administration</h1>

      {/* Stats */}
      {orderStats && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          <div className="bg-white rounded-xl border border-gray-200 p-6">
            <p className="text-sm text-gray-500">Chiffre d&apos;affaires</p>
            <p className="text-2xl font-bold text-gray-900 mt-1">{formatPrice(orderStats.totalRevenue)}</p>
          </div>
          <div className="bg-white rounded-xl border border-gray-200 p-6">
            <p className="text-sm text-gray-500">Revenue paye</p>
            <p className="text-2xl font-bold text-green-600 mt-1">{formatPrice(orderStats.paidRevenue)}</p>
          </div>
          <div className="bg-white rounded-xl border border-gray-200 p-6">
            <p className="text-sm text-gray-500">Commandes totales</p>
            <p className="text-2xl font-bold text-gray-900 mt-1">{orderStats.totalOrders}</p>
          </div>
          <div className="bg-white rounded-xl border border-gray-200 p-6">
            <p className="text-sm text-gray-500">Clients</p>
            <p className="text-2xl font-bold text-gray-900 mt-1">{userStats?.total || 0}</p>
          </div>
        </div>
      )}

      {/* Quick links */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {adminLinks.map((link) => (
          <Link
            key={link.href}
            href={link.href}
            className="bg-white rounded-xl border border-gray-200 p-6 hover:shadow-md transition-shadow"
          >
            <span className="text-2xl">{link.icon}</span>
            <h3 className="text-lg font-semibold text-gray-900 mt-3">{link.label}</h3>
            <p className="text-sm text-gray-500 mt-1">{link.desc}</p>
          </Link>
        ))}
      </div>
    </div>
  );
}
