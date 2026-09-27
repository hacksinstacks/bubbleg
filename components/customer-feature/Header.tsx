"use client";

import Link from "next/link";
import { useRouter, usePathname } from "next/navigation";
import { useTranslation } from "next-i18next";
import LanguageSwitcher from "./LanguageSwitcher";
import BrandLogo from "../brand/BrandLogo";
import { useState } from "react";

interface HeaderProps {
  userType?: "customer" | "admin";
  userName?: string;
}

export default function Header({ userType, userName }: HeaderProps) {
  const { t } = useTranslation("common");
  const router = useRouter();
  const pathname = usePathname();
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const navItems =
    userType === "admin"
      ? [
          { href: "/admin/dashboard", label: t("admin.dashboard") },
          { href: "/admin/products", label: t("admin.manageProducts") },
          { href: "/admin/orders", label: t("admin.viewOrders") },
          { href: "/admin/users", label: t("admin.manageUsers") },
        ]
      : [
          { href: "/customer/products", label: t("common.products") },
          { href: "/customer/orders", label: t("common.orders") },
          {
            href: "/customer/profile",
            label: t("common.profile") || "Profile",
          },
        ];

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST", credentials: "include" });
    router.push("/");
  };

  return (
    <header className="sticky top-0 z-40 border-b-2 border-[#212121] bg-[#FCF8E8]/95 shadow-[0_5px_0_rgba(166,36,70,0.2)] backdrop-blur">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
        <BrandLogo href="/" compact />

        <button
          type="button"
          onClick={() => setIsMenuOpen((open) => !open)}
          className="bubble-button bubble-button-quiet px-3 py-2 text-sm md:hidden"
          aria-expanded={isMenuOpen}
          aria-controls="bubble-main-nav" //!  LEARN ARIA-CONTROLS: The aria-controls attribute is used to indicate that the button controls the visibility of the navigation menu. It references the id of the nav element, which is "bubble-main-nav". This helps assistive technologies understand the relationship between the button and the menu it toggles.
        >
          Menu
        </button>

        <nav
          id="bubble-main-nav"
          className={`${
            isMenuOpen ? "flex" : "hidden"
          } absolute left-4 right-4 top-[82px] flex-col gap-2 rounded-[8px] border-2 border-[#212121] bg-[#FCF8E8] p-3 shadow-[5px_5px_0_rgba(33,33,33,0.18)] md:static md:flex md:flex-row md:items-center md:border-0 md:bg-transparent md:p-0 md:shadow-none`}
        >
          {navItems.map((item) => {
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`rounded-[8px] px-3 py-2 text-sm font-black transition-colors ${
                  isActive
                    ? "bg-[#A62446] text-white"
                    : "text-[#212121] hover:bg-[#FFE194]"
                }`}
              >
                {item.label}
              </Link>
            );
          })}

          <div className="flex items-center gap-2 md:ml-2">
            <LanguageSwitcher showLabel={false} />
            {userName ? (
              <div className="flex items-center gap-2">
                <span className="hidden text-sm font-bold text-[#212121]/75 sm:inline">
                  {userName}
                </span>
                <button
                  onClick={handleLogout}
                  className="bubble-button px-3 py-2 text-sm"
                >
                  {t("common.logout")}
                </button>
              </div>
            ) : (
              <Link
                href={
                  userType === "admin" ? "/auth/admin-login" : "/auth/login"
                }
                className="bubble-button bubble-button-orange px-3 py-2 text-sm"
              >
                {t("common.login")}
              </Link>
            )}
          </div>
        </nav>
      </div>
    </header>
  );
}
