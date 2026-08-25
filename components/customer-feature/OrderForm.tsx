'use client';

import { useState } from 'react';
import { useTranslation } from 'next-i18next';
import { useRouter } from 'next/navigation';
import BubbleCard from '../brand/BubbleCard';

interface OrderFormProps {
  productId: string;
  productName: string;
  price: number;
}

export default function OrderForm({ productId, productName, price }: OrderFormProps) {
  const { t } = useTranslation('common');
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [quantity, setQuantity] = useState(1);
  const [formData, setFormData] = useState({
    address: '',
    city: '',
    state: '',
    pincode: '',
  });

  const totalPrice = price * quantity;

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);

    try {
      const response = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          productId,
          quantity,
          ...formData,
        }),
      });

      if (response.ok) {
        alert(t('orders.orderPlaced'));
        router.push('/customer/orders');
      } else {
        const error = await response.json();
        alert(`Error: ${error.error}`);
      }
    } catch (error) {
      console.error('Error placing order:', error);
      alert('Failed to place order');
    } finally {
      setLoading(false);
    }
  };

  return (
    <BubbleCard className="p-5 sm:p-6">
      <div className="mb-5">
        <p className="bubble-badge bg-[#FFE194]">{t('orders.title')}</p>
        <h2 className="mt-3 text-2xl font-black leading-tight text-[#212121]">
          {productName}
        </h2>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="mb-1 block text-sm font-black text-[#212121]">
            {t('products.quantity')}
          </label>
          <input
            type="number"
            min="1"
            max="100"
            value={quantity}
            onChange={(e) => setQuantity(Math.max(1, Number.parseInt(e.target.value, 10) || 1))}
            className="bubble-input px-3 py-2"
          />
        </div>

        <div className="rounded-[8px] border-2 border-dashed border-[#A62446] bg-[#FFF8DD] p-4">
          <div className="mb-2 flex justify-between font-bold">
            <span>{t('products.price')}:</span>
            <span>₹{price}</span>
          </div>
          <div className="mb-2 flex justify-between font-bold">
            <span>{t('orders.quantity')}:</span>
            <span>{quantity}</span>
          </div>
          <div className="border-t-2 border-[#212121] pt-2 flex justify-between text-lg font-black">
            <span>{t('orders.total')}:</span>
            <span className="text-[#A62446]">₹{totalPrice}</span>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label className="mb-1 block text-sm font-black text-[#212121]">
              {t('common.address')}
            </label>
            <input
              type="text"
              name="address"
              value={formData.address}
              onChange={handleInputChange}
              required
              className="bubble-input px-3 py-2"
            />
          </div>

          <div>
            <label className="mb-1 block text-sm font-black text-[#212121]">
              {t('common.city')}
            </label>
            <input
              type="text"
              name="city"
              value={formData.city}
              onChange={handleInputChange}
              className="bubble-input px-3 py-2"
            />
          </div>
          <div>
            <label className="mb-1 block text-sm font-black text-[#212121]">
              {t('common.state')}
            </label>
            <input
              type="text"
              name="state"
              value={formData.state}
              onChange={handleInputChange}
              className="bubble-input px-3 py-2"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="mb-1 block text-sm font-black text-[#212121]">
              {t('common.pincode')}
            </label>
            <input
              type="text"
              name="pincode"
              value={formData.pincode}
              onChange={handleInputChange}
              className="bubble-input px-3 py-2"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="bubble-button w-full px-4 py-3 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {loading ? t('common.loading') : t('orders.placeOrder')}
        </button>
      </form>
    </BubbleCard>
  );
}
