import Link from 'next/link';
import { SITE_NAME } from '@/lib/constants';
import { API_URL } from '@/lib/constants';
import { ProductCard } from '@/components/shop/product-card';
import { CategoryBar } from '@/components/shop/category-bar';

interface Product {
  id: string;
  name: string;
  slug: string;
  price: number;
  comparePrice?: number | null;
  images: string[];
  stock: number;
  category?: { name: string } | null;
}

interface Category {
  id: string;
  name: string;
  slug: string;
  _count?: { products: number };
}

async function getFeaturedProducts(): Promise<Product[]> {
  try {
    const res = await fetch(`${API_URL}/products/featured?take=8`, {
      next: { revalidate: 60 },
    });
    if (!res.ok) return [];
    return res.json();
  } catch {
    return [];
  }
}

async function getCategories(): Promise<Category[]> {
  try {
    const res = await fetch(`${API_URL}/categories`, {
      next: { revalidate: 300 },
    });
    if (!res.ok) return [];
    return res.json();
  } catch {
    return [];
  }
}

export default async function HomePage(): Promise<React.ReactElement> {
  const [products, categories] = await Promise.all([
    getFeaturedProducts(),
    getCategories(),
  ]);

  return (
    <div>
      {/* Hero Section */}
      <section className="bg-gradient-to-r from-[var(--color-primary-600)] to-[var(--color-primary-800)] text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 md:py-24">
          <div className="max-w-2xl">
            <h1 className="text-4xl md:text-5xl font-bold leading-tight">
              Bienvenue sur {SITE_NAME}
            </h1>
            <p className="mt-4 text-lg text-blue-100">
              Decouvrez nos produits de qualite a des prix imbattables.
              Livraison rapide partout en Cote d&apos;Ivoire.
            </p>
            <div className="mt-8 flex gap-4">
              <Link
                href="/boutique"
                className="inline-flex items-center px-6 py-3 bg-white text-[var(--color-primary-700)] font-medium rounded-lg hover:bg-gray-100 transition-colors"
              >
                Voir la boutique
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Categories */}
      {categories.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Categories</h2>
          <CategoryBar categories={categories} />
        </section>
      )}

      {/* Featured Products */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 pb-16">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold text-gray-900">Produits vedettes</h2>
          <Link
            href="/boutique"
            className="text-sm text-[var(--color-primary-600)] hover:text-[var(--color-primary-700)] font-medium"
          >
            Voir tout
          </Link>
        </div>
        {products.length > 0 ? (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
            {products.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        ) : (
          <div className="text-center py-12 text-gray-500">
            <p>Aucun produit disponible pour le moment.</p>
          </div>
        )}
      </section>
    </div>
  );
}
