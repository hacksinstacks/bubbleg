"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useTranslation } from "next-i18next";
import Link from "next/link";
import BrandLogo from "@/components/brand/BrandLogo";
import BubbleCard from "@/components/brand/BubbleCard";

export default function LoginPage() {
  const { t } = useTranslation("common");
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include", //? To involve cookie
        body: JSON.stringify(formData),
      });

      if (response.ok) {
        const { user } = await response.json();
        localStorage.setItem("userEmail", user.email);
        alert(t("auth.welcomeBack"));
        router.push("/customer/products");
      } else {
        const { error: message } = await response.json();
        setError(message || "Login failed");
      }
    } catch (err) {
      console.error("Login error:", err);
      setError("Login failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <BubbleCard className="w-full max-w-md p-5 sm:p-7">
      <BrandLogo href="/" />
      <div className="mt-6">
        <p className="bubble-badge bg-[#FFE194]">{t("auth.customerLogin")}</p>
        <h1 className="mt-3 text-3xl font-black leading-tight text-[#212121]">
          Welcome back to Bubble-G.
        </h1>
        <p className="mt-2 font-semibold text-[#212121]/70">
          Sign in to order daily retail items and track delivery.
        </p>
      </div>

      {error && (
        <div className="mt-5 rounded-[8px] border-2 border-[#A62446] bg-[#A62446] px-4 py-3 font-bold text-white">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="mt-6 space-y-4">
        <div>
          <label className="mb-1 block text-sm font-black text-[#212121]">
            {t("common.email")}
          </label>
          <input
            type="email"
            name="email"
            value={formData.email}
            onChange={handleInputChange}
            required
            className="bubble-input px-4 py-2"
            placeholder="you@example.com"
          />
        </div>

        <div>
          <label className="mb-1 block text-sm font-black text-[#212121]">
            {t("common.password")}
          </label>
          <input
            type="password"
            name="password"
            value={formData.password}
            onChange={handleInputChange}
            required
            className="bubble-input px-4 py-2"
            placeholder="••••••••"
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="bubble-button w-full px-4 py-3 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {loading ? t("common.loading") : t("common.login")}
        </button>
      </form>

      <p className="mt-6 text-center font-semibold text-[#212121]/75">
        New customer?{" "}
        <Link
          href="/auth/register"
          className="font-black text-[#A62446] underline"
        >
          {t("auth.createAccount")}
        </Link>
      </p>

      <div className="mt-5 border-t-2 border-dashed border-[#A62446]/45 pt-5">
        <Link
          href="/auth/admin-login"
          className="block text-center font-black text-[#A62446] underline decoration-double underline-offset-4"
        >
          {t("auth.adminLogin")}
        </Link>
      </div>
    </BubbleCard>
  );
}
