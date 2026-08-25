'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useTranslation } from 'next-i18next';
import Link from 'next/link';
import BrandLogo from '@/components/brand/BrandLogo';
import BubbleCard from '@/components/brand/BubbleCard';


//!Features
export default function RegisterPage() {
  const { t } = useTranslation('common');
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    email: '',
    name: '',
    phone: '',
    password: '',
    confirmPassword: '',
  });

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);

    if (formData.password !== formData.confirmPassword) {
      setError(t('auth.passwordMismatch'));
      return;
    }

    setLoading(true);

    try {
      const response = await fetch('/api/auth/signup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          email: formData.email,
          name: formData.name,
          phone: formData.phone,
          password: formData.password,
          confirmPassword: formData.confirmPassword,
        }),
      });

      if (response.ok) {
        const { user } = await response.json();
        localStorage.setItem('userEmail', user.email);
        alert('Account created successfully!');
        router.push('/customer/products');
      } else {
        const { error: message } = await response.json();
        setError(message || 'Registration failed');
      }
    } catch (err) {
      console.error('Registration error:', err);
      setError(t('auth.registrationFailed'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <BubbleCard className="w-full max-w-md p-5 sm:p-7">
      <BrandLogo href="/" />
      <div className="mt-6">
        <p className="bubble-badge bg-[#FFE194]">{t('auth.register')}</p>
        <h1 className="mt-3 text-3xl font-black leading-tight text-[#212121]">
          Create your Bubble-G account.
        </h1>
        <p className="mt-2 font-semibold text-[#212121]/70">
          Keep your orders, address and phone ready for quicker checkout.
        </p>
      </div>

      {error && (
        <div className="mt-5 rounded-[8px] border-2 border-[#A62446] bg-[#A62446] px-4 py-3 font-bold text-white">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="mt-6 space-y-4">
        <div>
          <label className="mb-1 block text-sm font-black text-[#212121]">
            {t('common.email')}
          </label>
          <input
            type="email"
            name="email"
            value={formData.email}
            onChange={handleInputChange}
            required
            className="bubble-input px-4 py-2"
            placeholder="you@example.com"
          />
        </div>

        <div>
          <label className="mb-1 block text-sm font-black text-[#212121]">
            {t('common.name')} (Optional)
          </label>
          <input
            type="text"
            name="name"
            value={formData.name}
            onChange={handleInputChange}
            className="bubble-input px-4 py-2"
            placeholder="Your full name"
          />
        </div>

        <div>
          <label className="mb-1 block text-sm font-black text-[#212121]">
            {t('common.phoneNumber')} (Optional)
          </label>
          <input
            type="tel"
            name="phone"
            value={formData.phone}
            onChange={handleInputChange}
            className="bubble-input px-4 py-2"
            placeholder="+91 9876543210"
          />
        </div>

        <div>
          <label className="mb-1 block text-sm font-black text-[#212121]">
            {t('common.password')}
          </label>
          <input
            type="password"
            name="password"
            value={formData.password}
            onChange={handleInputChange}
            required
            className="bubble-input px-4 py-2"
            placeholder="••••••••"
          />
        </div>

        <div>
          <label className="mb-1 block text-sm font-black text-[#212121]">
            {t('common.confirmPassword')}
          </label>
          <input
            type="password"
            name="confirmPassword"
            value={formData.confirmPassword}
            onChange={handleInputChange}
            required
            className="bubble-input px-4 py-2"
            placeholder="••••••••"
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="bubble-button w-full px-4 py-3 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {loading ? t('common.loading') : t('auth.register')}
        </button>
      </form>

      <p className="mt-6 text-center font-semibold text-[#212121]/75">
        {t('auth.alreadyHaveAccount')}{' '}
        <Link href="/auth/login" className="font-black text-[#A62446] underline">
          {t('common.login')}
        </Link>
      </p>
    </BubbleCard>
  );
}
