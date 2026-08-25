'use client';

import React from 'react';

interface UserProfileCardProps {
  name?: string;
  email: string;
  totalOrders: number;
  totalSpent: number;
}

export default function UserProfileCard({
  name,
  email,
  totalOrders,
  totalSpent,
}: UserProfileCardProps) {
  return (
    <div className="rounded-2xl border-2 border-[#212121] bg-white p-6">
      <h2 className="mb-4 font-black text-[#212121]">👤 Profile</h2>
      
      <div className="space-y-4">
        <div>
          <p className="text-xs font-bold text-[#666]">NAME</p>
          <p className="mt-1 font-black text-[#212121]">
            {name || 'Not provided'}
          </p>
        </div>
        
        <div>
          <p className="text-xs font-bold text-[#666]">EMAIL</p>
          <p className="mt-1 break-all font-bold text-[#212121]">
            {email}
          </p>
        </div>
        
        <div className="grid grid-cols-2 gap-4 border-t-2 border-[#212121] pt-4">
          <div>
            <p className="text-xs font-bold text-[#666]">Total Orders</p>
            <p className="mt-1 text-2xl font-black text-[#212121]">
              {totalOrders}
            </p>
          </div>
          
          <div>
            <p className="text-xs font-bold text-[#666]">Total Spent</p>
            <p className="mt-1 text-2xl font-black text-[#3B7E4F]">
              ₹{(totalSpent / 100).toFixed(2)}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
