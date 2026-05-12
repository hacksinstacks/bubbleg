'use client';

import React from 'react';

interface Transaction {
  id: string;
  orderAmount: number;
  rewardAmount: string | number;
  createdAt: string;
}

interface RecentRewardsProps {
  transactions: Transaction[];
  loading?: boolean;
}

export default function RecentRewards({
  transactions,
  loading = false,
}: RecentRewardsProps) {
  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-IN', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  };

  if (loading) {
    return (
      <div className="rounded-2xl border-2 border-[#212121] bg-white p-6">
        <h3 className="mb-4 font-black text-[#212121]">Recent Rewards</h3>
        <div className="flex justify-center py-8">
          <div className="h-12 w-12 animate-spin rounded-full border-4 border-[#A62446] border-t-transparent" />
        </div>
      </div>
    );
  }

  if (transactions.length === 0) {
    return (
      <div className="rounded-2xl border-2 border-[#212121] bg-white p-6">
        <h3 className="mb-4 font-black text-[#212121]">Recent Rewards</h3>
        <div className="py-8 text-center">
          <p className="text-lg font-bold text-[#666]">No rewards yet</p>
          <p className="mt-2 text-sm text-[#999]">
            Your rewards will appear here once you make your first purchase
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="rounded-2xl border-2 border-[#212121] bg-white p-6">
      <h3 className="mb-4 font-black text-[#212121]">Recent Rewards</h3>
      <div className="space-y-3">
        {transactions.map((tx) => (
          <div
            key={tx.id}
            className="flex items-center justify-between rounded-lg bg-[#FCF8E8] p-4"
          >
            <div className="flex-1">
              <p className="font-bold text-[#212121]">
                Purchase Reward
              </p>
              <p className="text-sm text-[#666]">
                Order: ₹{(tx.orderAmount / 100).toFixed(2)}
              </p>
              <p className="text-xs text-[#999]">
                {formatDate(tx.createdAt)}
              </p>
            </div>
            <div className="text-right">
              <p className="text-lg font-black text-[#3B7E4F]">
                +₹{Number(tx.rewardAmount).toFixed(2)}
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
