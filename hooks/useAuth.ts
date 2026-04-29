"use client";

import { useCallback } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { ApiError } from "@/lib/api";
import { usePexStore } from "@/store";

export function useAuth() {
  const router = useRouter();

  // ✅ раздельные селекторы — safest вариант
  const user = usePexStore((s) => s.user);
  const authStatus = usePexStore((s) => s.authStatus);
  const hasHydrated = usePexStore((s) => s.hasHydrated);
  const hasRestoredSession = usePexStore((s) => s.hasRestoredSession);
  const login = usePexStore((s) => s.login);
  const register = usePexStore((s) => s.register);
  const storeLogout = usePexStore((s) => s.logout);
  const restoreSession = usePexStore((s) => s.restoreSession);

  const handleLogin = useCallback(
    async (email: string, password: string) => {
      try {
        await login(email, password);
        toast.success("Logged in successfully");
        router.push("/dashboard");
      } catch (err) {
        const msg = err instanceof ApiError ? err.message : "Login failed";
        toast.error(msg);
        throw err;
      }
    },
    [login, router],
  );

  const handleRegister = useCallback(
    async (name: string, email: string, password: string) => {
      try {
        await register(name, email, password);
        toast.success("Account created!");
        router.push("/dashboard");
      } catch (err) {
        const msg = err instanceof ApiError ? err.message : "Registration failed";
        toast.error(msg);
        throw err;
      }
    },
    [register, router],
  );

  const logout = useCallback(async () => {
    await storeLogout();
    router.push("/login");
    toast("Logged out");
  }, [storeLogout, router]);

  const handleUnauthorized = useCallback(async () => {
    await storeLogout();
    router.push("/login");
    toast.error("Session expired. Please log in again.");
  }, [storeLogout, router]);

  return {
    user,
    authStatus,
    hasHydrated,
    hasRestoredSession,
    isAuthenticated: authStatus === "authenticated" && !!user,
    handleLogin,
    handleRegister,
    logout,
    restoreSession,
    handleUnauthorized,
  };
}
