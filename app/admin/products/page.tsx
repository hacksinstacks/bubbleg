'use client';

import { useCallback, useEffect, useState } from 'react';
import Image from 'next/image';
import { useTranslation } from 'next-i18next';
import ProtectedRoute from '@/components/util/ProtectedRoute';
import ImageUpload from '@/components/admin-features/ImageUpload';
import BubbleCard from '@/components/brand/BubbleCard';

interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  image_url: string;
}

export default function ProductsPage() {
  const { t } = useTranslation('common');
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    price: '',
    image_url: '',
  });

  const fetchProducts = useCallback(async () => {
    try {
      const response = await fetch('/api/products');
      if (response.ok) {
        const { data } = await response.json();
        setProducts(data);
      }
    } catch (error) {
      console.error('Error fetching products:', error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const timeoutId = window.setTimeout(() => {
      void fetchProducts();
    }, 0);

    return () => window.clearTimeout(timeoutId);
  }, [fetchProducts]);

  const resetForm = () => {
    setFormData({
      name: '',
      description: '',
      price: '',
      image_url: '',
    });
    setEditingId(null);
  };

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleImageUpload = (url: string) => {
    setFormData({
      ...formData,
      image_url: url,
    });
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!formData.name || !formData.price) {
      alert('Please fill in all required fields');
      return;
    }

    const method = editingId ? 'PUT' : 'POST';
    const url = editingId
      ? `/api/products/${editingId}`
      : '/api/products';

    try {
      const response = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          name: formData.name,
          description: formData.description,
          price: Number.parseInt(formData.price, 10),
          image_url: formData.image_url,
        }),
      });

      if (response.ok) {
        alert(editingId ? 'Product updated' : 'Product added');
        resetForm();
        setShowForm(false);
        fetchProducts();
      } else {
        alert('Error saving product');
      }
    } catch (error) {
      console.error('Error saving product:', error);
      alert('Error saving product');
    }
  };

  const handleEdit = (product: Product) => {
    setFormData({
      name: product.name,
      description: product.description,
      price: product.price.toString(),
      image_url: product.image_url,
    });
    setEditingId(product.id);
    setShowForm(true);
  };

  const handleDelete = async (id: string) => {
    if (!confirm(t('admin.deleteConfirm'))) return;

    try {
      const response = await fetch(`/api/products/${id}`, {
        method: 'DELETE',
        credentials: 'include',
      });

      if (response.ok) {
        alert('Product deleted');
        fetchProducts();
      } else {
        alert('Error deleting product');
      }
    } catch (error) {
      console.error('Error deleting product:', error);
      alert('Error deleting product');
    }
  };

  return (
    <ProtectedRoute requiredRole="admin">
      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
        <BubbleCard tone="yellow" className="mb-8 flex flex-col gap-4 p-5 sm:p-6 md:flex-row md:items-center md:justify-between">
          <div>
            <p className="bubble-badge bg-[#FCF8E8]">Master inventory</p>
            <h1 className="mt-4 text-4xl font-black leading-tight text-[#212121]">
              {t('admin.manageProducts')}
            </h1>
            <p className="mt-2 font-bold text-[#A62446]">
              Add grocery, packing and wholesale stock for customers.
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              setShowForm(!showForm);
              if (!showForm) resetForm();
            }}
            className="bubble-button px-6 py-3 text-sm"
          >
            {showForm ? t('common.cancel') : t('admin.addProduct')}
          </button>
        </BubbleCard>

        {showForm && (
          <BubbleCard className="mb-8 p-5 sm:p-6">
            <h2 className="text-2xl font-black text-[#212121]">
              {editingId ? t('admin.editProduct') : t('admin.addProduct')}
            </h2>

            <form onSubmit={handleSubmit} className="mt-6 space-y-5">
              <div>
                <label className="mb-1 block text-sm font-black text-[#212121]">
                  {t('admin.productName')} *
                </label>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleInputChange}
                  required
                  className="bubble-input px-4 py-2"
                />
              </div>

              <div>
                <label className="mb-1 block text-sm font-black text-[#212121]">
                  {t('admin.productDescription')}
                </label>
                <textarea
                  name="description"
                  value={formData.description}
                  onChange={handleInputChange}
                  rows={4}
                  className="bubble-input px-4 py-2"
                />
              </div>

              <div>
                <label className="mb-1 block text-sm font-black text-[#212121]">
                  {t('admin.productPrice')} *
                </label>
                <input
                  type="number"
                  name="price"
                  value={formData.price}
                  onChange={handleInputChange}
                  required
                  min="0"
                  className="bubble-input px-4 py-2"
                />
              </div>

              <ImageUpload onUploadComplete={handleImageUpload} />

              <div className="flex flex-col gap-3 sm:flex-row">
                <button
                  type="submit"
                  className="bubble-button px-6 py-3 text-sm"
                >
                  {editingId ? t('admin.save') : t('common.add')}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowForm(false);
                    resetForm();
                  }}
                  className="bubble-button bubble-button-quiet px-6 py-3 text-sm"
                >
                  {t('common.cancel')}
                </button>
              </div>
            </form>
          </BubbleCard>
        )}

        {loading ? (
          <BubbleCard className="p-10 text-center">
            <div className="mx-auto h-12 w-12 animate-spin rounded-full border-4 border-[#A62446] border-t-transparent" />
          </BubbleCard>
        ) : products.length === 0 ? (
          <BubbleCard className="p-10 text-center">
            <p className="text-lg font-black text-[#212121]">
              No products added yet.
            </p>
          </BubbleCard>
        ) : (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {products.map((product) => (
              <BubbleCard key={product.id} className="overflow-hidden">
                {product.image_url ? (
                  <div className="relative h-44 w-full border-b-2 border-[#212121] bg-[#EEDAC1]">
                    <Image
                      src={product.image_url}
                      alt={product.name}
                      fill
                      sizes="(min-width: 1024px) 33vw, (min-width: 768px) 50vw, 100vw"
                      className="object-cover"
                    />
                  </div>
                ) : (
                  <div className="flex h-44 w-full items-center justify-center border-b-2 border-[#212121] bg-[#FFE194]">
                    <span className="text-4xl font-black text-[#A62446]">BG</span>
                  </div>
                )}
                <div className="p-4">
                  <h3 className="text-xl font-black leading-tight text-[#212121]">
                    {product.name}
                  </h3>
                  <p className="mt-2 text-sm font-semibold leading-6 text-[#212121]/70 line-clamp-2">
                    {product.description}
                  </p>
                  <p className="mt-3 text-2xl font-black text-[#A62446]">
                    ₹{product.price}
                  </p>
                  <div className="mt-4 flex gap-2">
                    <button
                      type="button"
                      onClick={() => handleEdit(product)}
                      className="bubble-button bubble-button-quiet flex-1 px-3 py-2 text-sm"
                    >
                      {t('common.edit')}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(product.id)}
                      className="bubble-button flex-1 px-3 py-2 text-sm"
                    >
                      {t('common.delete')}
                    </button>
                  </div>
                </div>
              </BubbleCard>
            ))}
          </div>
        )}
      </main>
    </ProtectedRoute>
  );
}
