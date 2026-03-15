'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { api, ApiError } from '@/lib/api';
import { useAuthStore } from '@/stores/auth.store';
import { formatPrice, formatDate, formatOrderStatus, formatPaymentStatus, getStatusColor } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Spinner } from '@/components/ui/spinner';

interface Order {
  id: string;
  orderNumber: string;
  status: string;
  totalAmount: number;
  createdAt: string;
  payment?: { status: string } | null;
  items: { id: string; quantity: number; unitPrice: number; product: { name: string } }[];
}

interface Stats {
  totalOrders: number;
  pendingOrders: number;
  totalRevenue: number;
  paidRevenue: number;
}

export default function ComptePage(): React.ReactElement {
  const router = useRouter();
  const { user, isAuthenticated, isLoading: authLoading, logout, setUser } = useAuthStore();
  const [orders, setOrders] = useState<Order[]>([]);
  const [stats, setStats] = useState<Stats | null>(null);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState<'orders' | 'profile'>('orders');
  const [profileForm, setProfileForm] = useState({ firstName: '', lastName: '', phone: '' });
  const [profileSaving, setProfileSaving] = useState(false);
  const [profileMsg, setProfileMsg] = useState('');

  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      router.push('/auth/login');
    }
  }, [authLoading, isAuthenticated, router]);

  useEffect(() => {
    if (user) {
      setProfileForm({
        firstName: user.firstName,
        lastName: user.lastName,
        phone: '',
      });
    }
  }, [user]);

  useEffect(() => {
    async function load(): Promise<void> {
      try {
        const [ordersRes, statsRes] = await Promise.all([
          api.get<{ data: Order[] }>('/orders/my'),
          api.get<Stats>('/orders/my/stats'),
        ]);
        setOrders(ordersRes.data);
        setStats(statsRes);
      } catch {
        // Handle error
      } finally {
        setLoading(false);
      }
    }
    if (isAuthenticated) load();
  }, [isAuthenticated]);

  const handleProfileUpdate = async (e: React.FormEvent): Promise<void> => {
    e.preventDefault();
    setProfileSaving(true);
    setProfileMsg('');
    try {
      const updated = await api.put<{ firstName: string; lastName: string }>('/users/me', profileForm);
      setUser({ ...user!, firstName: updated.firstName, lastName: updated.lastName });
      setProfileMsg('Profil mis a jour');
    } catch (err) {
      setProfileMsg(err instanceof ApiError ? err.message : 'Erreur');
    } finally {
      setProfileSaving(false);
    }
  };

  const handlePayOrder = async (orderId: string): Promise<void> => {
    router.push(`/paiement?orderId=${orderId}`);
  };

  if (authLoading || loading) return <Spinner className="py-16" size="lg" />;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Mon compte</h1>
          <p className="text-gray-600 mt-1">Bonjour, {user?.firstName}!</p>
        </div>
        <Button variant="outline" onClick={logout}>
          Deconnexion
        </Button>
      </div>

      {/* Stats cards */}
      {stats && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          <div className="bg-white rounded-xl border border-gray-200 p-4">
            <p className="text-sm text-gray-500">Commandes</p>
            <p className="text-2xl font-bold text-gray-900">{stats.totalOrders}</p>
          </div>
          <div className="bg-white rounded-xl border border-gray-200 p-4">
            <p className="text-sm text-gray-500">En attente</p>
            <p className="text-2xl font-bold text-yellow-600">{stats.pendingOrders}</p>
          </div>
          <div className="bg-white rounded-xl border border-gray-200 p-4">
            <p className="text-sm text-gray-500">Total depense</p>
            <p className="text-2xl font-bold text-gray-900">{formatPrice(stats.totalRevenue)}</p>
          </div>
          <div className="bg-white rounded-xl border border-gray-200 p-4">
            <p className="text-sm text-gray-500">Paye</p>
            <p className="text-2xl font-bold text-green-600">{formatPrice(stats.paidRevenue)}</p>
          </div>
        </div>
      )}

      {/* Tabs */}
      <div className="flex gap-4 border-b border-gray-200 mb-6">
        <button
          onClick={() => setTab('orders')}
          className={`pb-3 text-sm font-medium border-b-2 transition-colors ${
            tab === 'orders'
              ? 'border-[var(--color-primary-600)] text-[var(--color-primary-600)]'
              : 'border-transparent text-gray-500 hover:text-gray-700'
          }`}
        >
          Mes commandes
        </button>
        <button
          onClick={() => setTab('profile')}
          className={`pb-3 text-sm font-medium border-b-2 transition-colors ${
            tab === 'profile'
              ? 'border-[var(--color-primary-600)] text-[var(--color-primary-600)]'
              : 'border-transparent text-gray-500 hover:text-gray-700'
          }`}
        >
          Mon profil
        </button>
      </div>

      {/* Orders tab */}
      {tab === 'orders' && (
        <div className="space-y-4">
          {orders.length === 0 ? (
            <div className="text-center py-12 text-gray-500">
              <p>Aucune commande pour le moment</p>
              <Button className="mt-4" onClick={() => router.push('/boutique')}>
                Decouvrir la boutique
              </Button>
            </div>
          ) : (
            orders.map((order) => (
              <div key={order.id} className="bg-white rounded-xl border border-gray-200 p-6">
                <div className="flex flex-wrap items-center justify-between gap-4 mb-4">
                  <div>
                    <span className="font-mono text-sm text-gray-500">{order.orderNumber}</span>
                    <span className="mx-2 text-gray-300">|</span>
                    <span className="text-sm text-gray-500">{formatDate(order.createdAt)}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(order.status)}`}>
                      {formatOrderStatus(order.status)}
                    </span>
                    {order.payment && (
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(order.payment.status)}`}>
                        {formatPaymentStatus(order.payment.status)}
                      </span>
                    )}
                  </div>
                </div>
                <div className="space-y-1 text-sm">
                  {order.items.map((item) => (
                    <div key={item.id} className="flex justify-between text-gray-600">
                      <span>{item.product.name} x{item.quantity}</span>
                      <span>{formatPrice(item.unitPrice * item.quantity)}</span>
                    </div>
                  ))}
                </div>
                <div className="flex items-center justify-between mt-4 pt-4 border-t border-gray-100">
                  <span className="font-bold text-gray-900">{formatPrice(order.totalAmount)}</span>
                  {order.status === 'PENDING' && (!order.payment || order.payment.status !== 'SUCCESS') && (
                    <Button size="sm" onClick={() => handlePayOrder(order.id)}>
                      Finaliser le paiement
                    </Button>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* Profile tab */}
      {tab === 'profile' && (
        <div className="max-w-md">
          <form onSubmit={handleProfileUpdate} className="space-y-4">
            <Input
              label="Prenom"
              value={profileForm.firstName}
              onChange={(e) => setProfileForm((p) => ({ ...p, firstName: e.target.value }))}
              required
            />
            <Input
              label="Nom"
              value={profileForm.lastName}
              onChange={(e) => setProfileForm((p) => ({ ...p, lastName: e.target.value }))}
              required
            />
            <Input
              label="Telephone"
              value={profileForm.phone}
              onChange={(e) => setProfileForm((p) => ({ ...p, phone: e.target.value }))}
            />
            <Input
              label="Email"
              value={user?.email || ''}
              disabled
            />
            {profileMsg && (
              <p className="text-sm text-green-600">{profileMsg}</p>
            )}
            <Button type="submit" isLoading={profileSaving}>
              Sauvegarder
            </Button>
          </form>
        </div>
      )}
    </div>
  );
}
