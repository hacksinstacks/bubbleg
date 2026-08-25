'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useTranslation } from 'next-i18next';
import BubbleCard from '../brand/BubbleCard';

interface ProductCardProps {
  id: string;
  name: string;
  description?: string;
  price: number;
  image_url?: string;
}

export default function ProductCard({
  id,
  name,
  description,
  price,
  image_url,
}: ProductCardProps) {
  const { t } = useTranslation('common');

  return (
    <Link href={`/customer/products/${id}`} className="block h-full">
      <BubbleCard className="group flex h-full flex-col overflow-hidden transition-transform hover:-translate-y-1">
        {image_url ? (
          <div className="relative h-48 w-full border-b-2 border-[#212121] bg-[#EEDAC1]">
            <Image
              src={image_url}
              alt={name}
              fill
              sizes="(min-width: 1024px) 33vw, (min-width: 768px) 50vw, 100vw"
              className="object-cover"
            />
          </div>
        ) : (
          <div className="flex h-48 w-full items-center justify-center border-b-2 border-[#212121] bg-[#FFE194]">
            <span className="rounded-[8px] border-2 border-[#212121] bg-[#FCF8E8] px-4 py-3 text-3xl font-black text-[#A62446]">
              BG
            </span>
          </div>
        )}

        <div className="flex flex-1 flex-col p-4">
          <div className="mb-3 flex items-start justify-between gap-3">
            <h3 className="text-xl font-black leading-tight text-[#212121] line-clamp-2">
              {name}
            </h3>
            <span className="bubble-badge shrink-0 bg-[#FFE194]">Stock</span>
          </div>

          {description && (
            <p className="mb-4 text-sm font-semibold leading-6 text-[#212121]/70 line-clamp-2">
              {description}
            </p>
          )}

          <div className="mt-auto flex items-center justify-between gap-3 border-t-2 border-dashed border-[#A62446]/45 pt-4">
            <span className="text-2xl font-black text-[#A62446]">₹{price}</span>
            <span className="bubble-button px-3 py-2 text-sm">
              {t('products.orderNow')}
            </span>
          </div>
        </div>
      </BubbleCard>
    </Link>
  );
}
