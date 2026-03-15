'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { api } from '@/lib/api';
import { formatPrice } from '@/lib/utils';
import { useCartStore } from '@/stores/cart.store';
import { useAuthStore } from '@/stores/auth.store';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Spinner } from '@/components/ui/spinner';

interface Product {
  id: string;
  name: string;
  slug: string;
  description?: string;
  price: number;
  comparePrice?: number | null;
  images: string[];
  stock: number;
  featured: boolean;
  category?: { id: string; name: string; slug: string } | null;
}

export default function ProductDetailPage(): React.ReactElement {
  const params = useParams();
  const slug = params.slug as string;
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [quantity, setQuantity] = useState(1);
  const { addItem, addLocalItem } = useCartStore();
  const { isAuthenticated } = useAuthStore();

  useEffect(() => {
    async function load(): Promise<void> {
      try {
        const data = await api.get<Product>(`/products/${slug}`, { skipAuth: true });
        setProduct(data);
      } catch {
        setProduct(null);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [slug]);

  if (loading) return <Spinner className="py-16" size="lg" />;

  if (!product) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-16 text-center">
        <h1 className="text-2xl font-bold text-gray-900">Produit non trouve</h1>
        <Link href="/boutique">
          <Button className="mt-4">Retour a la boutique</Button>
        </Link>
      </div>
    );
  }

  const handleAddToCart = (): void => {
    if (isAuthenticated) {
      addItem(product.id, quantity);
    } else {
      addLocalItem(product, quantity);
    }
  };

  const discount = product.comparePrice
    ? Math.round(((product.comparePrice - product.price) / product.comparePrice) * 100)
    : 0;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Breadcrumb */}
      <nav className="flex items-center gap-2 text-sm text-gray-500 mb-6">
        <Link href="/" className="hover:text-gray-700">Accueil</Link>
        <span>/</span>
        <Link href="/boutique" className="hover:text-gray-700">Boutique</Link>
        {product.category && (
          <>
            <span>/</span>
            <Link href={`/boutique?category=${product.category.slug}`} className="hover:text-gray-700">
              {product.category.name}
            </Link>
          </>
        )}
        <span>/</span>
        <span className="text-gray-900">{product.name}</span>
      </nav>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 lg:gap-12">
        {/* Image Gallery */}
        <div className="space-y-4">
          <div className="aspect-square bg-gray-100 rounded-xl overflow-hidden flex items-center justify-center">
            <svg className="h-24 w-24 text-gray-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
          </div>
          {product.images.length > 1 && (
            <div className="flex gap-2 overflow-x-auto">
              {product.images.map((_, idx) => (
                <div key={idx} className="w-20 h-20 bg-gray-100 rounded-lg flex-shrink-0" />
              ))}
            </div>
          )}
        </div>

        {/* Product Info */}
        <div>
          {product.category && (
            <Badge variant="info">{product.category.name}</Badge>
          )}
          <h1 className="text-2xl md:text-3xl font-bold text-gray-900 mt-2">
            {product.name}
          </h1>

          <div className="flex items-center gap-3 mt-4">
            <span className="text-3xl font-bold text-gray-900">
              {formatPrice(product.price)}
            </span>
            {product.comparePrice && (
              <>
                <span className="text-lg text-gray-400 line-through">
                  {formatPrice(product.comparePrice)}
                </span>
                <Badge variant="danger">-{discount}%</Badge>
              </>
            )}
          </div>

          {/* Stock indicator */}
          <div className="mt-4">
            {product.stock > 10 ? (
              <span className="text-sm text-green-600 font-medium">En stock</span>
            ) : product.stock > 0 ? (
              <span className="text-sm text-yellow-600 font-medium">
                Plus que {product.stock} en stock
              </span>
            ) : (
              <span className="text-sm text-red-600 font-medium">Rupture de stock</span>
            )}
          </div>

          {/* Description */}
          {product.description && (
            <div className="mt-6">
              <h3 className="text-sm font-medium text-gray-900">Description</h3>
              <p className="mt-2 text-gray-600 leading-relaxed">{product.description}</p>
            </div>
          )}

          {/* Quantity + Add to cart */}
          <div className="mt-8 space-y-4">
            <div className="flex items-center gap-4">
              <span className="text-sm font-medium text-gray-700">Quantite:</span>
              <div className="flex items-center border border-gray-300 rounded-lg">
                <button
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  className="px-4 py-2 text-gray-600 hover:bg-gray-50 transition-colors"
                >
                  -
                </button>
                <span className="px-4 py-2 text-sm font-medium border-x border-gray-300">
                  {quantity}
                </span>
                <button
                  onClick={() => setQuantity(Math.min(product.stock, quantity + 1))}
                  className="px-4 py-2 text-gray-600 hover:bg-gray-50 transition-colors"
                >
                  +
                </button>
              </div>
            </div>

            <Button
              size="lg"
              className="w-full"
              onClick={handleAddToCart}
              disabled={product.stock === 0}
            >
              {product.stock === 0 ? 'Indisponible' : 'Ajouter au panier'}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
