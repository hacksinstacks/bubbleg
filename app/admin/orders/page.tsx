'use client';

import { useCallback, useEffect, useState } from 'react';
import { useTranslation } from 'next-i18next';
import ProtectedRoute from '@/components/util/ProtectedRoute';
import BubbleCard from '@/components/brand/BubbleCard';

interface Order {
  id: string;
  customer_name: string;
  phone_number: string;
  address: string;
  quantity: number;
  total_price: number;
  status: string;
  created_at: string;
  products?: {
    name: string;
    price: number;
  };
}

export default function OrdersPage() {
  const { t } = useTranslation('common');
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);

  const fetchOrders = useCallback(async () => {
    try {
      const response = await fetch('/api/orders/admin', {
        credentials: 'include',
      });

      if (response.ok) {
        const { data } = await response.json();
        setOrders(data);
      }
    } catch (error) {
      console.error('Error fetching orders:', error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const timeoutId = window.setTimeout(() => {
      void fetchOrders();
    }, 0);

    return () => window.clearTimeout(timeoutId);
  }, [fetchOrders]);

  const updateOrderStatus = async (orderId: string, newStatus: string) => {
    try {
      const response = await fetch('/api/orders/admin', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          order_id: orderId,
          status: newStatus,
        }),
      });

      if (response.ok) {
        alert('Order status updated');
        fetchOrders();
        setSelectedOrder(null);
      } else {
        alert('Error updating order');
      }
    } catch (error) {
      console.error('Error updating order:', error);
      alert('Error updating order');
    }
  };

  const getStatusColor = (status: string) => {
    const colors: { [key: string]: string } = {
      pending: 'bg-[#FFE194] text-[#212121]',
      confirmed: 'bg-[#4A89BF] text-white',
      shipped: 'bg-[#8662B0] text-white',
      delivered: 'bg-[#3B7E4F] text-white',
    };
    return colors[status] || 'bg-[#FCF8E8] text-[#212121]';
  };

  const statusOptions = ['pending', 'confirmed', 'shipped', 'delivered'];

  return (
    <ProtectedRoute requiredRole="admin">
      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
        <BubbleCard tone="yellow" className="mb-8 p-5 sm:p-6">
          <p className="bubble-badge bg-[#FCF8E8]">Order ledger</p>
          <h1 className="mt-4 text-4xl font-black leading-tight text-[#212121]">
            {t('admin.allOrders')}
          </h1>
          <p className="mt-2 font-bold text-[#A62446]">
            Review customer orders and keep delivery status current.
          </p>
        </BubbleCard>

        {loading ? (
          <BubbleCard className="p-10 text-center">
            <div className="mx-auto h-12 w-12 animate-spin rounded-full border-4 border-[#A62446] border-t-transparent" />
            <p className="mt-4 font-black text-[#212121]">{t('common.loading')}</p>
          </BubbleCard>
        ) : orders.length === 0 ? (
          <BubbleCard className="p-10 text-center">
            <p className="text-lg font-black text-[#212121]">No orders yet</p>
          </BubbleCard>
        ) : (
          <BubbleCard className="overflow-hidden p-0">
            <div className="overflow-x-auto">
              <table className="bubble-table min-w-[920px]">
                <thead>
                  <tr>
                    <th>Order</th>
                    <th>Customer</th>
                    <th>Product</th>
                    <th>Qty</th>
                    <th>Total</th>
                    <th>Status</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {orders.map((order) => (
                    <tr key={order.id} className="bg-[#FCF8E8]">
                      <td className="font-mono text-sm font-black">
                        {order.id.slice(0, 8)}...
                      </td>
                      <td>
                        <p className="font-black">{order.customer_name}</p>
                        <p className="text-xs font-bold text-[#212121]/65">
                          {order.phone_number}
                        </p>
                      </td>
                      <td className="font-bold">
                        {order.products?.name || 'Retail item'}
                      </td>
                      <td className="font-black">{order.quantity}</td>
                      <td className="text-lg font-black text-[#A62446]">
                        ₹{order.total_price}
                      </td>
                      <td>
                        <span
                          className={`inline-flex rounded-full border-2 border-[#212121] px-3 py-1 text-xs font-black ${getStatusColor(
                            order.status
                          )}`}
                        >
                          {t(`orders.${order.status}`)}
                        </span>
                      </td>
                      <td>
                        <button
                          type="button"
                          onClick={() => setSelectedOrder(order)}
                          className="bubble-button bubble-button-quiet px-3 py-2 text-xs"
                        >
                          {t('common.update')}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </BubbleCard>
        )}

        {selectedOrder && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#212121]/70 p-4">
            <BubbleCard className="w-full max-w-md p-5">
              <h2 className="text-2xl font-black text-[#212121]">
                Update Order Status
              </h2>

              <p className="mt-3 font-semibold text-[#212121]/75">
                Order {selectedOrder.id.slice(0, 8)} from{' '}
                <strong>{selectedOrder.customer_name}</strong>
              </p>

              <div className="my-6 space-y-2">
                {statusOptions.map((status) => (
                  <button
                    type="button"
                    key={status}
                    onClick={() =>
                      updateOrderStatus(selectedOrder.id, status)
                    }
                    className={`w-full rounded-[8px] border-2 border-[#212121] px-4 py-2 text-left font-black transition-colors ${
                      selectedOrder.status === status
                        ? 'bg-[#A62446] text-white'
                        : 'bg-[#FCF8E8] text-[#212121] hover:bg-[#FFE194]'
                    }`}
                  >
                    {t(`orders.${status}`)}
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={() => setSelectedOrder(null)}
                className="bubble-button bubble-button-quiet w-full px-4 py-3 text-sm"
              >
                {t('common.cancel')}
              </button>
            </BubbleCard>
          </div>
        )}
      </main>
    </ProtectedRoute>
  );
}
