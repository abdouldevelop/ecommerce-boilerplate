'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/stores/auth.store';
import { ApiError } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { SITE_NAME } from '@/lib/constants';

export default function RegisterPage(): React.ReactElement {
  const router = useRouter();
  const { register } = useAuthStore();
  const [form, setForm] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: '',
  });
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleChange = (field: string) => (e: React.ChangeEvent<HTMLInputElement>): void => {
    setForm((prev) => ({ ...prev, [field]: e.target.value }));
  };

  const handleSubmit = async (e: React.FormEvent): Promise<void> => {
    e.preventDefault();
    setError('');

    if (form.password !== form.confirmPassword) {
      setError('Les mots de passe ne correspondent pas');
      return;
    }

    if (form.password.length < 6) {
      setError('Le mot de passe doit contenir au moins 6 caracteres');
      return;
    }

    setIsLoading(true);

    try {
      await register({
        email: form.email,
        password: form.password,
        firstName: form.firstName,
        lastName: form.lastName,
        phone: form.phone || undefined,
      });
      router.push('/compte');
    } catch (err) {
      if (err instanceof ApiError) {
        setError(err.message);
      } else {
        setError('Une erreur est survenue');
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-200px)] flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Creer un compte</h1>
          <p className="mt-2 text-gray-600">
            Rejoignez {SITE_NAME} aujourd&apos;hui
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 p-3 rounded-lg text-sm">
              {error}
            </div>
          )}

          <div className="grid grid-cols-2 gap-4">
            <Input
              label="Prenom"
              value={form.firstName}
              onChange={handleChange('firstName')}
              placeholder="Jean"
              required
            />
            <Input
              label="Nom"
              value={form.lastName}
              onChange={handleChange('lastName')}
              placeholder="Kouassi"
              required
            />
          </div>

          <Input
            label="Adresse email"
            type="email"
            value={form.email}
            onChange={handleChange('email')}
            placeholder="votre@email.com"
            required
          />

          <Input
            label="Telephone (optionnel)"
            type="tel"
            value={form.phone}
            onChange={handleChange('phone')}
            placeholder="+225 07 00 00 00 00"
          />

          <Input
            label="Mot de passe"
            type="password"
            value={form.password}
            onChange={handleChange('password')}
            placeholder="Minimum 6 caracteres"
            required
          />

          <Input
            label="Confirmer le mot de passe"
            type="password"
            value={form.confirmPassword}
            onChange={handleChange('confirmPassword')}
            placeholder="Repetez votre mot de passe"
            required
          />

          <Button type="submit" className="w-full" size="lg" isLoading={isLoading}>
            Creer mon compte
          </Button>
        </form>

        <p className="mt-6 text-center text-sm text-gray-600">
          Deja un compte?{' '}
          <Link
            href="/auth/login"
            className="text-[var(--color-primary-600)] hover:text-[var(--color-primary-700)] font-medium"
          >
            Se connecter
          </Link>
        </p>
      </div>
    </div>
  );
}
