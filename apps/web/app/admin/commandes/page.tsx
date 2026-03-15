'use client';

import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { api } from '@/lib/api';
import { useAuthStore } from '@/stores/auth.store';
import { formatPrice, formatDate, formatOrderStatus, getStatusColor } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Spinner } from '@/components/ui/spinner';
import { ORDER_STATUSES } from '@/lib/constants';

interface Order {
  id: string;
  orderNumber: string;
  status: string;
  totalAmount: number;
  createdAt: string;
  user?: { firstName: string; lastName: string; email: string };
  payment?: { status: string; channel: string } | null;
  items: { id: string; quantity: number; product: { name: string } }[];
}

export default function AdminOrdersPage(): React.ReactElement {
  const router = useRouter();
  const { user, isAuthenticated, isLoading: authLoading } = useAuthStore();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState('');

  useEffect(() => {
    if (!authLoading && (!isAuthenticated || user?.role !== 'ADMIN')) {
      router.push('/');
    }
  }, [authLoading, isAuthenticated, user, router]);

  const loadOrders = useCallback(async (): Promise<void> => {
    try {
      const query = filterStatus ? `?status=${filterStatus}&take=50` : '?take=50';
      const res = await api.get<{ data: Order[] }>(`/orders/admin${query}`);
      setOrders(res.data);
    } catch {
      // Handle error
    } finally {
      setLoading(false);
    }
  }, [filterStatus]);

  useEffect(() => {
    if (user?.role === 'ADMIN') loadOrders();
  }, [user, loadOrders]);

  const handleStatusChange = async (orderId: string, status: string): Promise<void> => {
    try {
      await api.put(`/orders/${orderId}/status`, { status });
      await loadOrders();
    } catch {
      // Handle error
    }
  };

  if (authLoading || loading) return <Spinner className="py-16" size="lg" />;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="text-3xl font-bold text-gray-900 mb-8">Commandes</h1>

      {/* Filter */}
      <div className="flex gap-2 mb-6 overflow-x-auto">
        <button
          onClick={() => setFilterStatus('')}
          className={`px-4 py-2 rounded-full text-sm font-medium ${
            !filterStatus ? 'bg-[var(--color-primary-600)] text-white' : 'bg-gray-100 text-gray-700'
          }`}
        >
          Toutes
        </button>
        {ORDER_STATUSES.map((s) => (
          <button
            key={s.value}
            onClick={() => setFilterStatus(s.value)}
            className={`px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap ${
              filterStatus === s.value ? 'bg-[var(--color-primary-600)] text-white' : 'bg-gray-100 text-gray-700'
            }`}
          >
            {s.label}
          </button>
        ))}
      </div>

      {/* Orders */}
      <div className="space-y-4">
        {orders.length === 0 ? (
          <div className="text-center py-12 text-gray-500">Aucune commande</div>
        ) : (
          orders.map((order) => (
            <div key={order.id} className="bg-white rounded-xl border border-gray-200 p-6">
              <div className="flex flex-wrap items-center justify-between gap-4 mb-4">
                <div>
                  <span className="font-mono text-sm font-bold text-gray-900">{order.orderNumber}</span>
                  <span className="mx-2 text-gray-300">|</span>
                  <span className="text-sm text-gray-500">{formatDate(order.createdAt)}</span>
                  {order.user && (
                    <>
                      <span className="mx-2 text-gray-300">|</span>
                      <span className="text-sm text-gray-600">
                        {order.user.firstName} {order.user.lastName}
                      </span>
                    </>
                  )}
                </div>
                <div className="flex items-center gap-2">
                  <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(order.status)}`}>
                    {formatOrderStatus(order.status)}
                  </span>
                  <span className="font-bold">{formatPrice(order.totalAmount)}</span>
                </div>
              </div>

              <div className="text-sm text-gray-600 mb-4">
                {order.items.map((item) => (
                  <span key={item.id} className="mr-3">
                    {item.product.name} x{item.quantity}
                  </span>
                ))}
              </div>

              <div className="flex items-center gap-2">
                <select
                  value={order.status}
                  onChange={(e) => handleStatusChange(order.id, e.target.value)}
                  className="px-3 py-1.5 border border-gray-300 rounded-lg text-sm"
                >
                  {ORDER_STATUSES.map((s) => (
                    <option key={s.value} value={s.value}>
                      {s.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
