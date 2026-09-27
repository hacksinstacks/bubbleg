"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

interface ProtectedRouteProps {
  children: React.ReactNode;
  requiredRole?: "customer" | "admin";
}

interface AuthUser {
  role: "customer" | "admin";
}

export default function ProtectedRoute({
  children,
  requiredRole,
}: ProtectedRouteProps) {
  const router = useRouter();
  const [isAuthorized, setIsAuthorized] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    //^ Writing check auth function
    const checkAuth = async () => {
      const loginPath =
        requiredRole === "admin" ? "/auth/admin-login" : "/auth/login";
      try {
        const response = await fetch("/api/auth/me", {
          credentials: "include",
        });

        if (!response.ok) {
          router.push(loginPath);
          return;
        }

        const { user } = (await response.json()) as { user: AuthUser };

        if (requiredRole && user.role !== requiredRole) {
          router.push(loginPath);
          return;
        }

        setIsAuthorized(true);
      } catch {
        router.push(loginPath);
      } finally {
        setIsLoading(false);
      }
    };
    //^ then running it with in useEffect
    checkAuth();
  }, [router, requiredRole]); // ^this function will render when these value varies

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="bubble-card p-8 text-center">
          <div className="mx-auto h-12 w-12 animate-spin rounded-full border-4 border-[#A62446] border-t-transparent" />
          <p className="mt-4 font-black text-[#212121]">Loading...</p>
        </div>
      </div>
    );
  }

  if (!isAuthorized) {
    return null;
  }

  return <>{children}</>;
}
