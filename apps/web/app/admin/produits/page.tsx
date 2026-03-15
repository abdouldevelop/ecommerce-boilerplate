'use client';

import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { api, ApiError } from '@/lib/api';
import { useAuthStore } from '@/stores/auth.store';
import { formatPrice } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Modal } from '@/components/ui/modal';
import { Spinner } from '@/components/ui/spinner';

interface Product {
  id: string;
  name: string;
  slug: string;
  price: number;
  stock: number;
  status: string;
  featured: boolean;
  category?: { name: string } | null;
}

interface ProductForm {
  name: string;
  description: string;
  price: string;
  comparePrice: string;
  stock: string;
  categoryId: string;
  status: string;
  featured: boolean;
}

const emptyForm: ProductForm = {
  name: '',
  description: '',
  price: '',
  comparePrice: '',
  stock: '',
  categoryId: '',
  status: 'DRAFT',
  featured: false,
};

export default function AdminProductsPage(): React.ReactElement {
  const router = useRouter();
  const { user, isAuthenticated, isLoading: authLoading } = useAuthStore();
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<ProductForm>(emptyForm);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!authLoading && (!isAuthenticated || user?.role !== 'ADMIN')) {
      router.push('/');
    }
  }, [authLoading, isAuthenticated, user, router]);

  const loadProducts = useCallback(async (): Promise<void> => {
    try {
      const res = await api.get<{ data: Product[] }>('/products?take=100&status=ACTIVE');
      const resDraft = await api.get<{ data: Product[] }>('/products?take=100&status=DRAFT');
      setProducts([...res.data, ...resDraft.data]);
    } catch {
      // Handle error
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (user?.role === 'ADMIN') loadProducts();
  }, [user, loadProducts]);

  const handleSubmit = async (e: React.FormEvent): Promise<void> => {
    e.preventDefault();
    setSaving(true);
    setError('');

    const body = {
      name: form.name,
      description: form.description || undefined,
      price: parseInt(form.price, 10),
      comparePrice: form.comparePrice ? parseInt(form.comparePrice, 10) : undefined,
      stock: parseInt(form.stock || '0', 10),
      categoryId: form.categoryId || undefined,
      status: form.status,
      featured: form.featured,
    };

    try {
      if (editingId) {
        await api.put(`/products/${editingId}`, body);
      } else {
        await api.post('/products', body);
      }
      setModalOpen(false);
      setForm(emptyForm);
      setEditingId(null);
      await loadProducts();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Erreur');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string): Promise<void> => {
    if (!confirm('Supprimer ce produit ?')) return;
    try {
      await api.delete(`/products/${id}`);
      await loadProducts();
    } catch {
      // Handle error
    }
  };

  const openEditModal = (product: Product): void => {
    setEditingId(product.id);
    setForm({
      name: product.name,
      description: '',
      price: product.price.toString(),
      comparePrice: '',
      stock: product.stock.toString(),
      categoryId: '',
      status: product.status,
      featured: product.featured,
    });
    setModalOpen(true);
  };

  if (authLoading || loading) return <Spinner className="py-16" size="lg" />;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Produits</h1>
        <Button onClick={() => { setEditingId(null); setForm(emptyForm); setModalOpen(true); }}>
          Ajouter un produit
        </Button>
      </div>

      {/* Products table */}
      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Produit</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Prix</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Stock</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {products.map((product) => (
                <tr key={product.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4">
                    <div>
                      <p className="font-medium text-gray-900">{product.name}</p>
                      {product.category && (
                        <p className="text-sm text-gray-500">{product.category.name}</p>
                      )}
                    </div>
                  </td>
                  <td className="px-6 py-4 text-sm">{formatPrice(product.price)}</td>
                  <td className="px-6 py-4 text-sm">
                    <span className={product.stock < 5 ? 'text-red-600 font-medium' : ''}>
                      {product.stock}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <Badge variant={product.status === 'ACTIVE' ? 'success' : 'warning'}>
                      {product.status}
                    </Badge>
                  </td>
                  <td className="px-6 py-4 text-right space-x-2">
                    <Button size="sm" variant="outline" onClick={() => openEditModal(product)}>
                      Modifier
                    </Button>
                    <Button size="sm" variant="danger" onClick={() => handleDelete(product.id)}>
                      Supprimer
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Create/Edit Modal */}
      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingId ? 'Modifier le produit' : 'Ajouter un produit'}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <div className="bg-red-50 text-red-700 p-3 rounded-lg text-sm">{error}</div>
          )}
          <Input
            label="Nom du produit"
            value={form.name}
            onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
            required
          />
          <Input
            label="Description"
            value={form.description}
            onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
          />
          <div className="grid grid-cols-2 gap-4">
            <Input
              label="Prix (FCFA)"
              type="number"
              value={form.price}
              onChange={(e) => setForm((p) => ({ ...p, price: e.target.value }))}
              required
            />
            <Input
              label="Ancien prix"
              type="number"
              value={form.comparePrice}
              onChange={(e) => setForm((p) => ({ ...p, comparePrice: e.target.value }))}
            />
          </div>
          <Input
            label="Stock"
            type="number"
            value={form.stock}
            onChange={(e) => setForm((p) => ({ ...p, stock: e.target.value }))}
          />
          <div className="flex items-center gap-4">
            <select
              value={form.status}
              onChange={(e) => setForm((p) => ({ ...p, status: e.target.value }))}
              className="px-3 py-2 border border-gray-300 rounded-lg text-sm"
            >
              <option value="DRAFT">Brouillon</option>
              <option value="ACTIVE">Actif</option>
              <option value="ARCHIVED">Archive</option>
            </select>
            <label className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={form.featured}
                onChange={(e) => setForm((p) => ({ ...p, featured: e.target.checked }))}
                className="rounded"
              />
              Produit vedette
            </label>
          </div>
          <div className="flex gap-3 pt-4">
            <Button type="submit" isLoading={saving}>
              {editingId ? 'Sauvegarder' : 'Creer'}
            </Button>
            <Button type="button" variant="outline" onClick={() => setModalOpen(false)}>
              Annuler
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
