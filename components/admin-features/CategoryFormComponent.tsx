'use client';
//? This component is used for both adding a new category and editing an existing category based on the presence of categoryId prop. 
//? It handles form state, loading states, and API interactions for creating/updating categories.
import { useCallback, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';

interface CategoryFormComponentProps {
  categoryId?: string;
}

export default function CategoryFormComponent({ categoryId }: CategoryFormComponentProps) {
  //* Form state for category details
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    image_url: '',
  });
  //* 1.loader states
  const [loading, setLoading] = useState(false);
  //* 2.fetching states
  const [fetching, setFetching] = useState(categoryId ? true : false);
  //* 3.editing state
  const [isEditing, setIsEditing] = useState(!!categoryId);
  //* 4.error state
  const [error, setError] = useState('');
  const router = useRouter();
//! useCallback memoizes fetchCategory so it's NOT recreated on every render.
//! This is critical because fetchCategory is a dependency of useEffect.
//! Without useCallback:
//?   1. Component renders → fetchCategory function is created
//?   2. useEffect sees "new" fetchCategory → runs and calls setFormData
//?   3. setFormData triggers re-render → goes to step 1 (infinite loop!)
//! With useCallback:
//?   fetchCategory stays the same reference until categoryId changes → useEffect runs only when needed
const fetchCategory = useCallback(async () => {
    try {
      const res = await fetch(`/api/categories/${categoryId}`);
      if (!res.ok) throw new Error('Failed to fetch category');
      const { data } = await res.json();
      setFormData({
        name: data.name,
        description: data.description || '',
        image_url: data.image_url || '',
      });
      setIsEditing(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error loading category');
    } finally {
      setFetching(false);
    }
  }, [categoryId]);
//^ LIFECYCLE EVENTS
  useEffect(() => {
    if (categoryId) {
      const timeoutId = window.setTimeout(() => {
        void fetchCategory();
      }, 0);

      return () => window.clearTimeout(timeoutId);
    }
  }, [categoryId, fetchCategory]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const url = isEditing ? `/api/categories/${categoryId}` : '/api/categories';
      const method = isEditing ? 'PUT' : 'POST';

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(formData),
      });

      if (!res.ok) {
        const { error } = await res.json();
        throw new Error(error);
      }

      router.push('/admin/categories');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error saving category');
    } finally {
      setLoading(false);
    }
  };

  if (fetching) return <div className="p-8 text-center">Loading...</div>;

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-2xl mx-auto bg-white rounded-lg shadow p-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-8">
          {isEditing ? 'Edit Category' : 'Add New Category'}
        </h1>

        {error && (
          <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Category Name *
            </label>
            <input
              type="text"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              required
              placeholder="e.g., Electronics"
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Description
            </label>
            <textarea
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              placeholder="Category description..."
              rows={4}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Image URL
            </label>
            <input
              type="url"
              value={formData.image_url}
              onChange={(e) => setFormData({ ...formData, image_url: e.target.value })}
              placeholder="https://example.com/image.jpg"
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
            />
          </div>

          <div className="flex gap-4">
            <button
              type="submit"
              disabled={loading}
              className="flex-1 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 disabled:bg-gray-400"
            >
              {loading ? 'Saving...' : isEditing ? 'Update Category' : 'Add Category'}
            </button>
            <button
              type="button"
              onClick={() => router.back()}
              className="flex-1 bg-gray-300 text-gray-900 px-4 py-2 rounded-lg hover:bg-gray-400"
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
