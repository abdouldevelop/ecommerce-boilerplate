'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { api, ApiError } from '@/lib/api';
import { useCartStore } from '@/stores/cart.store';
import { useAuthStore } from '@/stores/auth.store';
import { formatPrice } from '@/lib/utils';
import { PAYMENT_CHANNELS } from '@/lib/constants';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

export default function PaiementPage(): React.ReactElement {
  const router = useRouter();
  const { items, total, clearCart } = useCartStore();
  const { isAuthenticated } = useAuthStore();
  const [selectedChannel, setSelectedChannel] = useState<string>('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [orderId, setOrderId] = useState<string>('');

  useEffect(() => {
    if (!isAuthenticated) {
      router.push('/auth/login');
    }
  }, [isAuthenticated, router]);

  const handleCreateOrder = async (): Promise<void> => {
    if (!selectedChannel) {
      setError('Veuillez choisir un moyen de paiement');
      return;
    }

    setIsLoading(true);
    setError('');

    try {
      // Create order from cart
      const order = await api.post<{ id: string }>('/orders');
      setOrderId(order.id);

      // Init payment
      const payment = await api.post<{ paymentUrl: string }>('/payments/init', {
        orderId: order.id,
        channel: selectedChannel,
      });

      // Clear cart after successful order
      await clearCart();

      // Redirect to payment provider
      if (payment.paymentUrl) {
        window.location.href = payment.paymentUrl;
      }
    } catch (err) {
      if (err instanceof ApiError) {
        setError(err.message);
      } else {
        setError('Une erreur est survenue');
      }
      setIsLoading(false);
    }
  };

  if (items.length === 0 && !orderId) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-16 text-center">
        <h1 className="text-2xl font-bold">Votre panier est vide</h1>
        <Button className="mt-4" onClick={() => router.push('/boutique')}>
          Retour a la boutique
        </Button>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="text-3xl font-bold text-gray-900 mb-8">Paiement</h1>

      {/* Order summary */}
      <div className="bg-white rounded-xl border border-gray-200 p-6 mb-8">
        <h2 className="text-lg font-semibold mb-4">Resume de la commande</h2>
        <div className="space-y-2">
          {items.map((item) => (
            <div key={item.id} className="flex justify-between text-sm">
              <span className="text-gray-600">
                {item.product.name} x{item.quantity}
              </span>
              <span className="font-medium">
                {formatPrice(item.product.price * item.quantity)}
              </span>
            </div>
          ))}
        </div>
        <div className="border-t mt-4 pt-4 flex justify-between text-lg font-bold">
          <span>Total a payer</span>
          <span>{formatPrice(total)}</span>
        </div>
      </div>

      {/* Payment channel selection */}
      <div className="bg-white rounded-xl border border-gray-200 p-6 mb-8">
        <h2 className="text-lg font-semibold mb-4">Moyen de paiement</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {PAYMENT_CHANNELS.map((channel) => (
            <button
              key={channel.id}
              onClick={() => setSelectedChannel(channel.id)}
              className={cn(
                'flex items-center gap-3 p-4 border-2 rounded-xl transition-all',
                selectedChannel === channel.id
                  ? 'border-[var(--color-primary-600)] bg-[var(--color-primary-50)]'
                  : 'border-gray-200 hover:border-gray-300',
              )}
            >
              <div className={cn(
                'w-10 h-10 rounded-full flex items-center justify-center',
                selectedChannel === channel.id ? 'bg-[var(--color-primary-600)] text-white' : 'bg-gray-100 text-gray-500',
              )}>
                <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" />
                </svg>
              </div>
              <span className="font-medium text-gray-900">{channel.label}</span>
            </button>
          ))}
        </div>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 p-4 rounded-lg mb-6">
          {error}
        </div>
      )}

      <Button
        size="lg"
        className="w-full"
        onClick={handleCreateOrder}
        isLoading={isLoading}
        disabled={!selectedChannel}
      >
        Payer {formatPrice(total)}
      </Button>
    </div>
  );
}
