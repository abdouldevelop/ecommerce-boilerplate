'use client';

import Link from 'next/link';
import { cn } from '@/lib/utils';

interface Category {
  id: string;
  name: string;
  slug: string;
  _count?: { products: number };
}

interface CategoryBarProps {
  categories: Category[];
  activeSlug?: string;
}

export function CategoryBar({ categories, activeSlug }: CategoryBarProps): React.ReactElement {
  return (
    <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
      <Link
        href="/boutique"
        className={cn(
          'flex-shrink-0 px-4 py-2 rounded-full text-sm font-medium transition-colors',
          !activeSlug
            ? 'bg-[var(--color-primary-600)] text-white'
            : 'bg-gray-100 text-gray-700 hover:bg-gray-200',
        )}
      >
        Tous
      </Link>
      {categories.map((cat) => (
        <Link
          key={cat.id}
          href={`/boutique?category=${cat.slug}`}
          className={cn(
            'flex-shrink-0 px-4 py-2 rounded-full text-sm font-medium transition-colors whitespace-nowrap',
            activeSlug === cat.slug
              ? 'bg-[var(--color-primary-600)] text-white'
              : 'bg-gray-100 text-gray-700 hover:bg-gray-200',
          )}
        >
          {cat.name}
          {cat._count && (
            <span className="ml-1 text-xs opacity-70">({cat._count.products})</span>
          )}
        </Link>
      ))}
    </div>
  );
}
