'use client';

import { useParams } from 'next/navigation';
import CategoryFormComponent from '@/components/admin-features/CategoryFormComponent';

export default function EditCategoryPage() {
  const params = useParams();
  const categoryId = params.id as string;

  return <CategoryFormComponent categoryId={categoryId} />;
}

