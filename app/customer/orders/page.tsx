'use client';

import { useEffect, useState } from 'react';
import { useTranslation } from 'next-i18next';
import ProtectedRoute from '@/components/ProtectedRoute';
import Link from 'next/link';
import BubbleCard from '@/components/BubbleCard';
import { useRouter } from 'next/navigation';

interface Order {
  id: string;
  customerId: string;
  productId: string;
  quantity: number;
  totalPrice: number;
  customerName: string;
  status: string;
  created_at: string;
  address: string;
  phone_number: string;
}

export default function OrdersPage() {
  const { t } = useTranslation('common');
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        const response = await fetch('/api/orders', {
          credentials: 'include',
        });
        console.log('Fetch orders response status:', response.status);
        if (response.ok) {
          console.log('Fetch orders response:', response);
          const { data } = await response.json();
          setOrders(data);
          // router.push('/customer/orders');
        } else if (response.status === 401) {
          setError('Please login to view your orders');
          router.push('/auth/login');
        } else {
          setError('Failed to fetch orders');
        }
      } catch (err) {
        console.error('Error fetching orders:', err);
        setError('Error loading orders');
      } finally {
        setLoading(false);
      }
    };

    fetchOrders();
  }, []);

  const getStatusColor = (status: string) => {
    const colors: { [key: string]: string } = {
      pending: 'bg-[#FFE194] text-[#212121]',
      confirmed: 'bg-[#4A89BF] text-white',
      shipped: 'bg-[#8662B0] text-white',
      delivered: 'bg-[#3B7E4F] text-white',
    };
    return colors[status] || 'bg-[#FCF8E8] text-[#212121]';
  };

  return (
     <ProtectedRoute requiredRole="admin">
      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
        <BubbleCard tone="yellow" className="mb-8 p-5 sm:p-6">
          <p className="bubble-badge bg-[#FCF8E8]">Bubble-G account</p>
          <h1 className="mt-4 text-4xl font-black leading-tight text-[#212121]">
            {t('orders.yourOrders')}
          </h1>
          <p className="mt-2 font-bold text-[#A62446]">
            Track your recent retail orders and delivery status.
          </p>
        </BubbleCard>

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

        {orders.length === 0 && !loading && !error && (
          <BubbleCard className="p-10 text-center">
            <p className="mb-4 text-lg font-black text-[#212121]">
              You have not placed any orders yet.
            </p>
            <Link
              href="/customer/products"
              className="bubble-button px-6 py-3 text-sm"
            >
              {t('home.browseProducts')}
            </Link>
          </BubbleCard>
        )}

        {orders.length > 0 && (
          <div className="space-y-5">
            {orders.map((order) => (
              <BubbleCard key={order.id} className="p-5">
                <div className="grid grid-cols-1 gap-4 md:grid-cols-4">
                  <div>
                    <p className="text-xs font-black uppercase text-[#A62446]">
                      {t('orders.orderId')}
                    </p>
                    <p className="font-mono text-sm font-black text-[#212121]">
                      {order.id.slice(0, 8)}...
                    </p>
                  </div>
                  <div>
                    <p className="text-xs font-black uppercase text-[#A62446]">
                      {t('admin.orderDate')}
                    </p>
                    <p className="font-bold text-[#212121]">
                      {new Date(order.created_at).toLocaleDateString()}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs font-black uppercase text-[#A62446]">
                      {t('orders.total')}
                    </p>
                    <p className="text-xl font-black text-[#A62446]">
                      ₹{order.totalPrice}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs font-black uppercase text-[#A62446]">
                      {t('orders.status')}
                    </p>
                    <span
                      className={`mt-1 inline-flex rounded-full border-2 border-[#212121] px-3 py-1 text-sm font-black ${getStatusColor(
                        order.status
                      )}`}
                    >
                      {t(`orders.${order.status}`)}
                    </span>
                  </div>
                </div>

                <div className="mt-5 border-t-2 border-dashed border-[#A62446]/45 pt-4">
                  <p className="text-xs font-black uppercase text-[#A62446]">
                    {t('orders.deliveryAddress')}
                  </p>
                  <p className="font-bold text-[#212121]">{order.address}</p>
                  <p className="mt-2 text-sm font-semibold text-[#212121]/70">
                    {t('common.phoneNumber')}: {order.phone_number}
                  </p>
                </div>
              </BubbleCard>
            ))}
          </div>
        )}
      </main>
    </ProtectedRoute>
  );
}
