"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { useTranslation } from "next-i18next";
import BrandLogo from "@/components/brand/BrandLogo";
import BubbleCard from "@/components/brand/BubbleCard";
import LanguageSwitcher from "@/components/customer-feature/LanguageSwitcher";
import ProductCard from "@/components/customer-feature/ProductCard";

interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  image_url: string;
}

const retailGroups = [
  {
    title: "Atta, chawal, dal",
    detail: "Daily ration staples with clear rates and quick reorder.",
    accent: "bg-[#EEDAC1]",
  },
  {
    title: "Masale and dry goods",
    detail: "Haldi, mirch, jeera, tea, sugar and shop essentials.",
    accent: "bg-[#F0362C] text-white",
  },
  {
    title: "Polythene and packing",
    detail: "Carry bags, wrappers, packets and counter supplies.",
    accent: "bg-[#3B7E4F] text-white",
  },
];

const steps = ["Scan", "Browse", "Order", "Pay on delivery"];
//* Wrap this home page component in a seperate file and import it in the page.tsx file. This will help in keeping the code clean and organized.
export default function Home() {
  const { t } = useTranslation("common");
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const response = await fetch("/api/products");
        if (response.ok) {
          const { data } = await response.json();
          setProducts((data || []).slice(0, 6)); // Show only first 6 products
        }
      } catch (err) {
        console.error("Error fetching products:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, []);

  return (
    <div className="bubble-page text-[#212121]">
      <header className="mx-auto flex max-w-7xl items-center justify-between px-4 py-5 sm:px-6">
        <BrandLogo href="/" />
        <nav className="flex items-center gap-2 sm:gap-3">
          <Link
            href="/customer/products"
            className="bubble-button bubble-button-quiet px-3 py-2 text-sm sm:px-4"
          >
            Catalog
          </Link>
          <Link
            href="/auth/admin-login"
            className="hidden px-3 py-2 text-sm font-black text-[#A62446] underline decoration-double underline-offset-4 sm:inline-flex"
          >
            Shop owner
          </Link>
          <Link
            href="/auth/login"
            className="hidden px-3 py-2 text-sm font-black text-[#A62446] underline decoration-double underline-offset-4 sm:inline-flex"
          >
            Customer Login
          </Link>
          <LanguageSwitcher showLabel={false} />
        </nav>
      </header>

      <main>
        <section className="mx-auto grid max-w-7xl gap-32 px-4 pb-10 pt-2 sm:px-6 lg:grid-cols-[1.05fr_0.6fr] lg:items-center lg:pb-16 space-between">
          <div className="space-y-6">
            <div className="flex flex-wrap gap-2">
              <span className="bubble-badge">West Delhi retail channel</span>
              <span className="bubble-badge bg-[#FFE194]">
                Free delivery over ₹5000
              </span>
            </div>

            <div className="space-y-4">
              <h1 className="max-w-3xl text-5xl font-black leading-[0.95] text-[#212121] sm:text-6xl lg:text-7xl">
                Bubble-G Online
              </h1>
              <p className="max-w-2xl text-xl font-bold leading-8 text-[#A62446] sm:text-2xl">
                Your local shop counter on the web for atta, chawal, dal,
                masale, polythene and everyday retail items.
              </p>
              <p className="max-w-2xl text-base font-semibold leading-7 text-[#212121]/80">
                Browse fresh stock, place a simple order, and pay when the items
                reach your home or shop.
              </p>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row">
              <Link
                href="/customer/products"
                className="bubble-button px-6 py-3 text-base"
              >
                {t("home.startShopping")}
              </Link>
              <Link
                href="/auth/login"
                className="bubble-button bubble-button-orange px-6 py-3 text-base"
              >
                {t("auth.customerLogin")}
              </Link>
            </div>

            <div className="grid gap-3 sm:grid-cols-4">
              {steps.map((step, index) => (
                <div
                  key={step}
                  className="rounded-[8px] border-2 border-[#212121] bg-[#FCF8E8] p-3 shadow-[3px_3px_0_rgba(33,33,33,0.2)]"
                >
                  <p className="text-xs font-black uppercase text-[#A62446]">
                    Step {index + 1}
                  </p>
                  <p className="text-sm font-black">{step}</p>
                </div>
              ))}
            </div>
          </div>

          {/* <div className="relative aspect-[1494/704] w-full overflow-hidden rounded-[6px] bg-[#FCF8E8]"> */}
          <Image
            src="/brand/baccha.png"
            alt="Bubble-G retro web app concept screens"
            height={704}
            width={700}
          />
          {/* </div> */}
        </section>

        <section className="border-y-2 border-[#A62446] bg-[#FCF8E8]/88 py-10">
          <div className="mx-auto grid max-w-7xl px-4 sm:px-6 md:grid-cols-7 gap-6">
            {/* {retailGroups.map((group) => (
              <BubbleCard key={group.title} className="p-5">
                <div
                  className={`mb-4 inline-flex rounded-[8px] border-2 border-[#212121] px-3 py-2 text-sm font-black ${group.accent}`}
                >
                  In stock
                </div>
                <h2 className="bubble-section-title text-2xl">{group.title}</h2>
                <p className="mt-3 text-sm font-semibold leading-6 text-[#212121]/75">
                  {group.detail}
                </p>
              </BubbleCard>
            ))} */}

            <BubbleCard className="h-40 w-30">hi</BubbleCard>
            <BubbleCard className="h-40 w-30">hi</BubbleCard>
            <BubbleCard className="h-40 w-30">hi</BubbleCard>
            <BubbleCard className="h-40 w-30">hi</BubbleCard>
            <BubbleCard className="h-40 w-30">hi</BubbleCard>
            <BubbleCard className="h-40 w-30">hi</BubbleCard>
            <BubbleCard className="h-40 w-30">hi</BubbleCard>
            <BubbleCard className="h-40 w-30">hi</BubbleCard>
            <BubbleCard className="h-40 w-30">hi</BubbleCard>
            <BubbleCard className="h-40 w-30">hi</BubbleCard>
            <BubbleCard className="h-40 w-30">hi</BubbleCard>
            <BubbleCard className="h-40 w-30">hi</BubbleCard>
            <BubbleCard className="h-40 w-30">hi</BubbleCard>
            <BubbleCard className="h-40 w-30">hi</BubbleCard>
          </div>
        </section>
        <section className="border-y-2 border-[#A62446] bg-[#FCF8E8]/88 py-10">
          <div className="mx-auto grid max-w-7xl px-4 sm:px-6 md:grid-cols-7 gap-6">
            {/* {retailGroups.map((group) => (
              <BubbleCard key={group.title} className="p-5">
                <div
                  className={`mb-4 inline-flex rounded-[8px] border-2 border-[#212121] px-3 py-2 text-sm font-black ${group.accent}`}
                >
                  In stock
                </div>
                <h2 className="bubble-section-title text-2xl">{group.title}</h2>
                <p className="mt-3 text-sm font-semibold leading-6 text-[#212121]/75">
                  {group.detail}
                </p>
              </BubbleCard>
            ))} */}

            <BubbleCard className="h-40 w-30">hi</BubbleCard>
            <BubbleCard className="h-40 w-30">hi</BubbleCard>
            <BubbleCard className="h-40 w-30">hi</BubbleCard>
            <BubbleCard className="h-40 w-30">hi</BubbleCard>
            <BubbleCard className="h-40 w-30">hi</BubbleCard>
            <BubbleCard className="h-40 w-30">hi</BubbleCard>
            <BubbleCard className="h-40 w-30">hi</BubbleCard>
            <BubbleCard className="h-40 w-30">hi</BubbleCard>
            <BubbleCard className="h-40 w-30">hi</BubbleCard>
            <BubbleCard className="h-40 w-30">hi</BubbleCard>
            <BubbleCard className="h-40 w-30">hi</BubbleCard>
            <BubbleCard className="h-40 w-30">hi</BubbleCard>
            <BubbleCard className="h-40 w-30">hi</BubbleCard>
            <BubbleCard className="h-40 w-30">hi</BubbleCard>
          </div>
        </section>
        <section className="border-y-2 border-[#A62446] bg-[#FCF8E8]/88 py-10">
          <div className="mx-auto grid max-w-7xl px-4 sm:px-6 md:grid-cols-7 gap-6">
            {/* {retailGroups.map((group) => (
                <BubbleCard key={group.title} className="p-5">
                  <div
                    className={`mb-4 inline-flex rounded-[8px] border-2 border-[#212121] px-3 py-2 text-sm font-black ${group.accent}`}
                  >
                    In stock
                  </div>
                  <h2 className="bubble-section-title text-2xl">{group.title}</h2>
                  <p className="mt-3 text-sm font-semibold leading-6 text-[#212121]/75">
                    {group.detail}
                  </p>
                </BubbleCard>
              ))} */}

            <BubbleCard className="h-40 w-30">hi</BubbleCard>
            <BubbleCard className="h-40 w-30">hi</BubbleCard>
            <BubbleCard className="h-40 w-30">hi</BubbleCard>
            <BubbleCard className="h-40 w-30">hi</BubbleCard>
            <BubbleCard className="h-40 w-30">hi</BubbleCard>
            <BubbleCard className="h-40 w-30">hi</BubbleCard>
            <BubbleCard className="h-40 w-30">hi</BubbleCard>
            <BubbleCard className="h-40 w-30">hi</BubbleCard>
            <BubbleCard className="h-40 w-30">hi</BubbleCard>
            <BubbleCard className="h-40 w-30">hi</BubbleCard>
            <BubbleCard className="h-40 w-30">hi</BubbleCard>
            <BubbleCard className="h-40 w-30">hi</BubbleCard>
            <BubbleCard className="h-40 w-30">hi</BubbleCard>
            <BubbleCard className="h-40 w-30">hi</BubbleCard>
          </div>
        </section>

        {/* Featured Products Section */}
        {!loading && products.length > 0 && (
          <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
            <div className="mb-8 flex items-center justify-between">
              <div>
                <p className="bubble-badge bg-[#FFE194]">Popular items</p>
                <h2 className="mt-4 text-4xl font-black leading-tight text-[#212121] sm:text-5xl">
                  Featured Products
                </h2>
                <p className="mt-2 text-base font-semibold leading-7 text-[#212121]/75">
                  Fresh stock from our inventory
                </p>
              </div>
              <Link
                href="/customer/products"
                className="hidden bubble-button px-6 py-3 text-base md:inline-block"
              >
                View All
              </Link>
            </div>

            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {products.map((product) => (
                <ProductCard
                  key={product.id}
                  id={product.id}
                  name={product.name}
                  description={product.description}
                  price={product.price}
                  image_url={product.image_url}
                />
              ))}
            </div>

            <div className="mt-8 text-center md:hidden">
              <Link
                href="/customer/products"
                className="bubble-button px-6 py-3 text-base"
              >
                Browse All Products
              </Link>
            </div>
          </section>
        )}

        <section className="mx-auto grid max-w-7xl gap-6 px-4 py-12 sm:px-6 lg:grid-cols-[0.8fr_1.2fr]">
          <BubbleCard tone="maroon" className="p-6">
            <p className="text-sm font-black uppercase text-white/80">
              Bubble-G promise
            </p>
            <h2 className="mt-2 text-3xl font-black leading-tight">
              Quality, affordable prices, simple delivery.
            </h2>
            <ul className="mt-6 space-y-3 text-lg font-bold">
              <li>1. Quality retail items</li>
              <li>2. Affordable prices</li>
              <li>3. Free delivery if bill is above ₹5000</li>
            </ul>
          </BubbleCard>

          <BubbleCard className="grid gap-6 p-4 sm:grid-cols-[0.8fr_1.2fr] sm:p-6">
            <div className="relative min-h-44 overflow-hidden rounded-[6px] border-2 border-[#212121] bg-white">
              <Image
                src="/brand/bubbleg-vintage-logo.png"
                alt="Bubble-G vintage logo"
                fill
                sizes="280px"
                className="object-contain p-4"
              />
            </div>
            <div>
              <p className="bubble-badge bg-[#FFE194]">
                D-181, Shakurpur North
              </p>
              <h2 className="mt-4 text-3xl font-black leading-tight text-[#212121]">
                Built for customers who already know the local counter.
              </h2>
              <p className="mt-3 text-base font-semibold leading-7 text-[#212121]/75">
                Bubble-G keeps th2 e familiar shop-bill feeling, then makes
                product browsing and order tracking easier on mobile.
              </p>
            </div>
          </BubbleCard>
        </section>
      </main>

      <footer className="border-t-2 border-[#212121] bg-[#212121] px-4 py-6 text-white">
        <div className="mx-auto flex max-w-7xl flex-col gap-2 text-sm font-bold sm:flex-row sm:items-center sm:justify-between">
          <p>© 2026 Bubble-G. Local shop, online ease.</p>
          <Link href="/auth/register" className="text-[#FFE194] underline">
            Create customer account
          </Link>
        </div>
      </footer>
    </div>
  );
}
