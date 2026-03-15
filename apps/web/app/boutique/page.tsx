import { API_URL } from '@/lib/constants';
import { ProductCard } from '@/components/shop/product-card';
import { CategoryBar } from '@/components/shop/category-bar';
import { SearchBar } from '@/components/shop/search-bar';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Boutique',
};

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

interface SearchParams {
  search?: string;
  category?: string;
  page?: string;
}

async function getProducts(params: SearchParams): Promise<{ data: Product[]; total: number }> {
  try {
    const queryParts: string[] = [];
    if (params.search) queryParts.push(`search=${encodeURIComponent(params.search)}`);
    if (params.category) queryParts.push(`categoryId=${params.category}`);
    const page = parseInt(params.page || '1', 10);
    queryParts.push(`skip=${(page - 1) * 20}&take=20`);

    const res = await fetch(`${API_URL}/products?${queryParts.join('&')}`, {
      next: { revalidate: 30 },
    });
    if (!res.ok) return { data: [], total: 0 };
    return res.json();
  } catch {
    return { data: [], total: 0 };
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

export default async function BoutiquePage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}): Promise<React.ReactElement> {
  const params = await searchParams;
  const [{ data: products, total }, categories] = await Promise.all([
    getProducts(params),
    getCategories(),
  ]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="text-3xl font-bold text-gray-900 mb-6">Boutique</h1>

      {/* Search */}
      <div className="mb-6">
        <SearchBar />
      </div>

      {/* Categories */}
      <div className="mb-8">
        <CategoryBar categories={categories} activeSlug={params.category} />
      </div>

      {/* Results info */}
      <p className="text-sm text-gray-500 mb-4">
        {total} produit{total !== 1 ? 's' : ''} trouve{total !== 1 ? 's' : ''}
        {params.search && ` pour "${params.search}"`}
      </p>

      {/* Products grid */}
      {products.length > 0 ? (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
          {products.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      ) : (
        <div className="text-center py-16">
          <p className="text-gray-500 text-lg">Aucun produit trouve.</p>
        </div>
      )}
    </div>
  );
}
