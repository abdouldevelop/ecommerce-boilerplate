'use client';

import Link from 'next/link';
import { useCartStore } from '@/stores/cart.store';
import { useAuthStore } from '@/stores/auth.store';
import { formatPrice } from '@/lib/utils';
import { Button } from '@/components/ui/button';

export function CartView(): React.ReactElement {
  const { items, total, updateItem, removeItem, updateLocalItem, removeLocalItem } = useCartStore();
  const { isAuthenticated } = useAuthStore();

  const handleUpdateQuantity = (item: { id: string; product: { id: string } }, quantity: number): void => {
    if (isAuthenticated) {
      if (quantity <= 0) {
        removeItem(item.id);
      } else {
        updateItem(item.id, quantity);
      }
    } else {
      if (quantity <= 0) {
        removeLocalItem(item.product.id);
      } else {
        updateLocalItem(item.product.id, quantity);
      }
    }
  };

  if (items.length === 0) {
    return (
      <div className="text-center py-16">
        <svg className="mx-auto h-16 w-16 text-gray-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M3 3h2l.4 2M7 13h10l4-8H5.4m1.6 8l-1.35-7M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 100 4 2 2 0 000-4z" />
        </svg>
        <h2 className="mt-4 text-xl font-semibold text-gray-900">Votre panier est vide</h2>
        <p className="mt-2 text-gray-500">Decouvrez nos produits et ajoutez-les a votre panier</p>
        <Link href="/boutique">
          <Button className="mt-6">Voir la boutique</Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
      <div className="lg:col-span-2 space-y-4">
        {items.map((item) => (
          <div key={item.id} className="flex gap-4 bg-white rounded-xl border border-gray-200 p-4">
            <div className="w-24 h-24 bg-gray-100 rounded-lg flex-shrink-0" />
            <div className="flex-1">
              <Link href={`/produit/${item.product.slug}`}>
                <h3 className="font-medium text-gray-900 hover:text-[var(--color-primary-600)]">
                  {item.product.name}
                </h3>
              </Link>
              <p className="text-lg font-bold text-[var(--color-primary-600)] mt-1">
                {formatPrice(item.product.price)}
              </p>
              <div className="flex items-center gap-3 mt-3">
                <div className="flex items-center border border-gray-300 rounded-lg">
                  <button
                    onClick={() => handleUpdateQuantity(item, item.quantity - 1)}
                    className="px-3 py-1 text-gray-600 hover:bg-gray-50"
                  >
                    -
                  </button>
                  <span className="px-3 py-1 text-sm font-medium border-x border-gray-300">
                    {item.quantity}
                  </span>
                  <button
                    onClick={() => handleUpdateQuantity(item, item.quantity + 1)}
                    className="px-3 py-1 text-gray-600 hover:bg-gray-50"
                  >
                    +
                  </button>
                </div>
                <span className="text-sm text-gray-500">
                  Sous-total: {formatPrice(item.product.price * item.quantity)}
                </span>
              </div>
            </div>
            <button
              onClick={() => {
                if (isAuthenticated) removeItem(item.id);
                else removeLocalItem(item.product.id);
              }}
              className="text-gray-400 hover:text-red-500 self-start"
            >
              <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        ))}
      </div>

      {/* Summary */}
      <div className="lg:col-span-1">
        <div className="bg-white rounded-xl border border-gray-200 p-6 sticky top-24">
          <h3 className="text-lg font-semibold mb-4">Resume de la commande</h3>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-gray-600">Sous-total</span>
              <span>{formatPrice(total)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Livraison</span>
              <span className="text-green-600">Gratuite</span>
            </div>
          </div>
          <div className="border-t border-gray-200 mt-4 pt-4 flex justify-between text-lg font-bold">
            <span>Total</span>
            <span>{formatPrice(total)}</span>
          </div>
          <Link href={isAuthenticated ? '/paiement' : '/auth/login'}>
            <Button className="w-full mt-6" size="lg">
              {isAuthenticated ? 'Passer la commande' : 'Se connecter pour commander'}
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
