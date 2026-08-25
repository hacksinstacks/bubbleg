'use client';

import { useEffect, useState } from 'react';
import { useTranslation } from 'next-i18next';
import ProductCard from '@/components/customer-feature/ProductCard';
import Link from 'next/link';
import BubbleCard from '@/components/brand/BubbleCard';

interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  image_url: string;
  categoryId: string;
  stockQuantity: number;
  
}

export default function ProductsPage() {
  const { t } = useTranslation('common');
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const response = await fetch('/api/products');
        if (response.ok) {
          const { data } = await response.json();
          setProducts(data);
        } else {
          const result = await response.json().catch(() => null);
          setError(result?.error || 'Failed to fetch products');
        }
      } catch (err) {
        console.error('Error fetching products:', err);
        setError('Error loading products');
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, []);

  return (
    <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <div className="mb-8 grid gap-4 lg:grid-cols-[1fr_0.45fr]">
        <BubbleCard tone="yellow" className="p-5 sm:p-6">
          <p className="bubble-badge bg-[#FCF8E8]">Bubble-G catalog</p>
          <h1 className="mt-4 text-4xl font-black leading-tight text-[#212121] sm:text-5xl">
            {t('products.browseAll')}
          </h1>
          <p className="mt-3 max-w-2xl text-base font-bold leading-7 text-[#A62446]">
            Atta, chawal, dal, masale and packing items ready for local
            delivery.
          </p>
        </BubbleCard>

        <BubbleCard tone="maroon" className="p-5">
          <p className="text-sm font-black uppercase text-white/80">
            Customer note
          </p>
          <p className="mt-3 text-2xl font-black leading-tight">
            Pay on delivery. Free delivery over ₹5000.
          </p>
        </BubbleCard>
      </div>

      {loading && (
        <BubbleCard className="p-10 text-center">
          <div className="mx-auto h-12 w-12 animate-spin rounded-full border-4 border-[#A62446] border-t-transparent" />
          <p className="mt-4 font-black text-[#212121]">{t('common.loading')}</p>
        </BubbleCard>
      )}

      {error && (
        <BubbleCard tone="maroon" className="p-4 font-bold">
          {error}
        </BubbleCard>
      )}

      {products.length === 0 && !loading && !error && (
        <BubbleCard className="p-10 text-center">
          <p className="text-lg font-black text-[#212121]">
            {t('home.noProducts')}
          </p>
          <Link
            href="/"
            className="bubble-button mt-5 px-6 py-3 text-sm"
          >
            {t('common.back')}
          </Link>
        </BubbleCard>
      )}

      {products.length > 0 && (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {products.map((product) => (
            <ProductCard
              key={product.id}
              id={product.id}
              name={product.name}
              description={product.description}
              price={product.price}
              image_url={product.image_url}
            />
          ))}
        </div>
      )}
    </main>
  );
}
