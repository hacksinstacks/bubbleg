"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useTranslation } from "next-i18next";
import ProtectedRoute from "@/components/util/ProtectedRoute";
import BubbleCard from "@/components/brand/BubbleCard";
import Link from "next/link";
import LoyaltyCard from "@/components/customer-feature/LoyaltyCard";
import RecentRewards from "@/components/customer-feature/RecentRewards";
import UserProfileCard from "@/components/customer-feature/UserProfileCard";
console.log(" profile page ");
interface ProfileData {
  user: {
    id: string;
    name?: string;
    email: string;
  };
  loyalty: {
    totalBalance: number;
    totalEarned: number;
    estimatedSolanaReward: number;
    recentTransactions: Array<{
      id: string;
      orderAmount: number;
      rewardAmount: string;
      createdAt: string;
    }>;
  };
  orders: {
    totalOrders: number;
    totalSpent: number;
  };
}

export default function ProfilePage() {
  const { t } = useTranslation("common");
  const router = useRouter();
  const [profileData, setProfileData] = useState<ProfileData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const response = await fetch("/api/profile/rewards", {
          credentials: "include",
        });

        if (response.ok) {
          const result = await response.json();
          setProfileData(result.data);
          console.log("logged in ");
        } else if (response.status === 401) {
          setError("Please login to view your profile");
          router.push("/customer/profile");
        } else {
          setError("Failed to load profile");
        }
      } catch (err) {
        console.error("Error fetching profile:", err);
        setError("Error loading profile");
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, [router]);

  return (
    <>
      <ProtectedRoute requiredRole="customer">
        <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
          {/* Header */}
          <BubbleCard tone="yellow" className="mb-8 p-5 sm:p-6">
            <p className="bubble-badge bg-[#FCF8E8]">Bubble-G account</p>
            <h1 className="mt-4 text-4xl font-black leading-tight text-[#212121]">
              {t("profile.yourProfile") || "Your Profile"}
            </h1>
            <p className="mt-2 font-bold text-[#A62446]">
              View your profile, loyalty balance, and reward history
            </p>
          </BubbleCard>

          {/* Loading State */}
          {loading && (
            <BubbleCard className="p-10 text-center">
              <div className="mx-auto h-12 w-12 animate-spin rounded-full border-4 border-[#A62446] border-t-transparent" />
              <p className="mt-4 font-black text-[#212121]">
                {t("common.loading")}
              </p>
            </BubbleCard>
          )}

          {/* Error State */}
          {error && (
            <BubbleCard tone="maroon" className="p-4 font-bold text-white">
              {error}
            </BubbleCard>
          )}

          {/* Profile Content */}
          {!loading && !error && profileData && (
            <div className="space-y-6">
              {/* Profile and Loyalty Overview */}
              <div className="grid gap-6 md:grid-cols-2">
                <UserProfileCard
                  name={profileData.user.name}
                  email={profileData.user.email}
                  totalOrders={profileData.orders.totalOrders}
                  totalSpent={profileData.orders.totalSpent}
                />

                <LoyaltyCard
                  totalBalance={profileData.loyalty.totalBalance}
                  estimatedSolanaReward={
                    profileData.loyalty.estimatedSolanaReward
                  }
                  totalEarned={profileData.loyalty.totalEarned}
                />
              </div>

              {/* Recent Rewards */}
              <RecentRewards
                transactions={profileData.loyalty.recentTransactions}
                loading={false}
              />

              {/* CTA Section */}
              <BubbleCard tone="paper" className="p-6 text-center">
                <h3 className="mb-3 text-2xl font-black text-white">
                  Ready to earn more rewards?
                </h3>
                <p className="mb-4 font-bold text-white/90">
                  Continue shopping to accumulate loyalty points
                </p>
                <Link
                  href="/customer/products"
                  className="inline-block rounded-xl bg-white px-6 py-3 font-black text-[#8662B0] transition hover:bg-gray-100"
                >
                  Browse Products
                </Link>
              </BubbleCard>

              {/* Back to Orders */}
              <div className="text-center">
                <Link
                  href="/customer/orders"
                  className="font-bold text-[#8662B0] underline hover:text-[#A62446]"
                >
                  ← View your orders
                </Link>
              </div>
            </div>
          )}
        </main>
      </ProtectedRoute>
    </>
  );
}
