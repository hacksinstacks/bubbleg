'use client';

import { useEffect, useState } from 'react';
import { useTranslation } from 'next-i18next';
import ProtectedRoute from '@/components/util/ProtectedRoute';
import Link from 'next/link';
import BubbleCard from '@/components/brand/BubbleCard';

interface Stats {
  totalProducts: number;
  totalOrders: number;
  pendingOrders: number;
  totalRevenue: number;
}

interface AdminOrder {
  total_price?: number;
  status?: string;
}

const statStyles = [
  'bg-[#4A89BF] text-white',
  'bg-[#3B7E4F] text-white',
  'bg-[#FFE194] text-[#212121]',
  'bg-[#8662B0] text-white',
];

export default function AdminDashboard() {
  const { t } = useTranslation('common');
  const [stats, setStats] = useState<Stats>({
    totalProducts: 0,
    totalOrders: 0,
    pendingOrders: 0,
    totalRevenue: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const [productsRes, ordersRes] = await Promise.all([
          fetch('/api/products', { credentials: 'include' }),
          fetch('/api/orders/admin', { credentials: 'include' }),
        ]);

        const products = productsRes.ok ? await productsRes.json() : { data: [] };
        const orders = ordersRes.ok ? await ordersRes.json() : { data: [] };
        const orderData = (orders.data || []) as AdminOrder[];

        const totalRevenue = orderData.reduce(
          (sum, order) => sum + (order.total_price || 0),
          0
        );

        const pendingOrders = orderData.filter(
          (order) => order.status === 'pending'
        ).length;

        setStats({
          totalProducts: (products.data || []).length,
          totalOrders: orderData.length,
          pendingOrders,
          totalRevenue,
        });
      } catch (error) {
        console.error('Error fetching stats:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, []);

  const statCards = [
    { label: t('admin.manageProducts'), value: stats.totalProducts },
    { label: t('admin.viewOrders'), value: stats.totalOrders },
    { label: 'Pending Orders', value: stats.pendingOrders },
    { label: 'Total Revenue', value: `₹${stats.totalRevenue.toLocaleString()}` },
  ];

  return (
    <ProtectedRoute requiredRole="admin">
      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
        <BubbleCard tone="yellow" className="mb-8 grid gap-5 p-5 sm:p-6 lg:grid-cols-[1fr_0.4fr]">
          <div>
            <p className="bubble-badge bg-[#FCF8E8]">Bubble-G master stock</p>
            <h1 className="mt-4 text-4xl font-black leading-tight text-[#212121] sm:text-5xl">
              {t('admin.dashboard')}
            </h1>
            <p className="mt-3 max-w-2xl text-base font-bold leading-7 text-[#A62446]">
              Your shop ledger for products, orders, customer demand and stock
              movement.
            </p>
          </div>
          <div className="rounded-[8px] border-2 border-[#212121] bg-[#FCF8E8] p-4">
            <p className="text-sm font-black uppercase text-[#A62446]">Shop info</p>
            <p className="mt-2 text-lg font-black">D-181, Shakurpur North</p>
            <p className="text-sm font-bold text-[#212121]/70">
              West Delhi, 110034
            </p>
          </div>
        </BubbleCard>

        {loading ? (
          <BubbleCard className="p-10 text-center">
            <div className="mx-auto h-12 w-12 animate-spin rounded-full border-4 border-[#A62446] border-t-transparent" />
            <p className="mt-4 font-black text-[#212121]">{t('common.loading')}</p>
          </BubbleCard>
        ) : (
          <>
            <div className="mb-8 grid grid-cols-1 gap-5 md:grid-cols-4">
              {statCards.map((card, index) => (
                <BubbleCard key={card.label} className="overflow-hidden">
                  <div className={`border-b-2 border-[#212121] px-4 py-3 ${statStyles[index]}`}>
                    <p className="text-xs font-black uppercase">{card.label}</p>
                  </div>
                  <div className="p-5">
                    <p className="text-4xl font-black text-[#212121]">
                      {card.value}
                    </p>
                  </div>
                </BubbleCard>
              ))}
            </div>

            <div className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
              <BubbleCard className="p-5">
                <h2 className="text-2xl font-black text-[#212121]">
                  Quick Actions
                </h2>
                <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-4">
                  <Link
                    href="/admin/categories"
                    className="bubble-button px-4 py-3 text-center text-sm"
                  >
                    📁 Categories
                  </Link>
                  <Link
                    href="/admin/products/new"
                    className="bubble-button px-4 py-3 text-center text-sm"
                  >
                    {t('admin.addProduct')}
                  </Link>
                  <Link
                    href="/admin/products"
                    className="bubble-button bubble-button-orange px-4 py-3 text-center text-sm"
                  >
                    {t('admin.manageProducts')}
                  </Link>
                  <Link
                    href="/admin/orders"
                    className="bubble-button bubble-button-quiet px-4 py-3 text-center text-sm"
                  >
                    {t('admin.viewOrders')}
                  </Link>
                </div>
              </BubbleCard>

              <BubbleCard tone="maroon" className="p-5">
                <p className="text-sm font-black uppercase text-white/80">
                  Stock health
                </p>
                <div className="mt-4 grid grid-cols-3 gap-3 text-center">
                  <div className="rounded-[8px] bg-white p-3 text-[#212121]">
                    <p className="text-2xl font-black">60%</p>
                    <p className="text-xs font-black">Healthy</p>
                  </div>
                  <div className="rounded-[8px] bg-[#FFE194] p-3 text-[#212121]">
                    <p className="text-2xl font-black">25%</p>
                    <p className="text-xs font-black">Watch</p>
                  </div>
                  <div className="rounded-[8px] bg-[#FF6A00] p-3 text-white">
                    <p className="text-2xl font-black">15%</p>
                    <p className="text-xs font-black">Reorder</p>
                  </div>
                </div>
              </BubbleCard>
            </div>
          </>
        )}
      </main>
    </ProtectedRoute>
  );
}
