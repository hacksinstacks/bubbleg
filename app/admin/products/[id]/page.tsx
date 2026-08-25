'use client';

import { useParams } from 'next/navigation';
import ProductFormComponent from '@/components/admin-features/ProductFormComponent';

export default function EditProductPage() {
  const params = useParams();
  const productId = params.id as string;

  return <ProductFormComponent productId={productId} />;
}

