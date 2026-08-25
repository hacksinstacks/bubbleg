'use client';

import { use, useEffect, useState } from 'react';
import { useTranslation } from 'next-i18next';
import Image from 'next/image';
import Link from 'next/link';
import OrderForm from '@/components/customer-feature/OrderForm';
import BubbleCard from '@/components/brand/BubbleCard';

interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  image_url: string;
}

export default function ProductDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const { t } = useTranslation('common');
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchProduct = async () => {
      try {
        const response = await fetch(`/api/products/${id}`);
        if (response.ok) {
          const { data } = await response.json();
          setProduct(data);
        } else {
          setError('Product not found');
        }
      } catch (err) {
        console.error('Error fetching product:', err);
        setError('Error loading product');
      } finally {
        setLoading(false);
      }
    };

    fetchProduct();
  }, [id]);

  if (loading) {
    return (
      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
        <BubbleCard className="p-10 text-center">
          <div className="mx-auto h-12 w-12 animate-spin rounded-full border-4 border-[#A62446] border-t-transparent" />
          <p className="mt-4 font-black text-[#212121]">{t('common.loading')}</p>
        </BubbleCard>
      </main>
    );
  }

  if (error || !product) {
    return (
      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
        <BubbleCard tone="maroon" className="p-5 font-bold">
          {error || 'Product not found'}
        </BubbleCard>
        <Link
          href="/customer/products"
          className="bubble-button mt-5 px-6 py-3 text-sm"
        >
          {t('common.back')}
        </Link>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <Link
        href="/customer/products"
        className="mb-6 inline-flex text-sm font-black text-[#A62446] underline decoration-double underline-offset-4"
      >
        {t('common.back')} to catalog
      </Link>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-[0.95fr_1.05fr]">
        <BubbleCard className="overflow-hidden">
          {product.image_url ? (
            <div className="relative min-h-[22rem] w-full bg-[#EEDAC1] sm:min-h-[30rem]">
              <Image
                src={product.image_url}
                alt={product.name}
                fill
                sizes="(min-width: 1024px) 50vw, 100vw"
                className="object-cover"
                priority
              />
            </div>
          ) : (
            <div className="flex min-h-[22rem] items-center justify-center bg-[#FFE194] sm:min-h-[30rem]">
              <span className="rounded-[8px] border-2 border-[#212121] bg-[#FCF8E8] px-8 py-6 text-6xl font-black text-[#A62446]">
                BG
              </span>
            </div>
          )}
        </BubbleCard>

        <div className="space-y-6">
          <BubbleCard className="p-5 sm:p-6">
            <span className="bubble-badge bg-[#FFE194]">{t('products.inStock')}</span>
            <h1 className="mt-4 text-4xl font-black leading-tight text-[#212121]">
              {product.name}
            </h1>
            <p className="mt-4 text-base font-semibold leading-7 text-[#212121]/75">
              {product.description || 'Fresh stock available from Bubble-G.'}
            </p>

            <div className="mt-6 rounded-[8px] border-2 border-dashed border-[#A62446] bg-[#FFF8DD] p-4">
              <p className="text-sm font-black uppercase text-[#212121]/60">
                {t('products.price')}
              </p>
              <p className="text-5xl font-black text-[#A62446]">₹{product.price}</p>
            </div>
          </BubbleCard>

          <OrderForm
            productId={product.id}
            productName={product.name}
            price={product.price}
          />
        </div>
      </div>
    </main>
  );
}
