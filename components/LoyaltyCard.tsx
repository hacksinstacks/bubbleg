'use client';

import React from 'react';

interface LoyaltyCardProps {
  totalBalance: number;
  estimatedSolanaReward: number;
  totalEarned: number;
}

export default function LoyaltyCard({
  totalBalance,
  estimatedSolanaReward,
  totalEarned,
}: LoyaltyCardProps) {
  return (
    <div className="rounded-2xl bg-gradient-to-br from-[#FFE194] to-[#FFC107] p-6 text-[#212121]">
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-xl font-black">💰 Loyalty Balance</h2>
        <span className="rounded-full bg-white px-3 py-1 text-xs font-bold text-[#FFC107]">
          Active
        </span>
      </div>
      
      <div className="mb-4 space-y-3">
        <div className="rounded-lg bg-white/50 p-3">
          <p className="text-xs font-bold text-[#666]">Total Balance</p>
          <p className="mt-1 text-3xl font-black">₹{totalBalance.toFixed(2)}</p>
        </div>
        
        <div className="grid grid-cols-2 gap-3">
          <div className="rounded-lg bg-white/50 p-3">
            <p className="text-xs font-bold text-[#666]">Est. Solana Reward</p>
            <p className="mt-1 text-2xl font-black">◎ {estimatedSolanaReward.toFixed(2)}</p>
          </div>
          
          <div className="rounded-lg bg-white/50 p-3">
            <p className="text-xs font-bold text-[#666]">Rewards Earned</p>
            <p className="mt-1 text-2xl font-black">{totalEarned}</p>
          </div>
        </div>
      </div>
      
      <p className="text-xs font-bold text-[#666]">
        ✓ Earn ₹1 for every ₹100 spent
      </p>
    </div>
  );
}
