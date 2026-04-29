"use client";

import Link from "next/link";
import AuthForm from "@/components/AuthForm";
import { useAuth } from "@/hooks/useAuth";

export default function LoginPage() {
  const { handleLogin } = useAuth();

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="w-full max-w-sm">
        {/* Logo */}
        <div className="mb-8 flex flex-col items-center gap-2 text-center">
          <span className="inline-flex h-10 w-10 items-center justify-center rounded-lg bg-foreground text-background text-lg font-bold font-mono">
            P
          </span>
          <h1 className="text-xl font-semibold tracking-tight">
            Sign in to PEX
          </h1>
          <p className="text-sm text-muted-foreground">
            Personal Exchange — real-time trading
          </p>
        </div>

        {/* Card */}
        <div className="rounded-xl border border-border bg-card p-6 shadow-sm">
          <AuthForm
            mode="login"
            onSubmit={({ email, password }) => handleLogin(email, password)}
          />
        </div>

        <p className="mt-4 text-center text-sm text-muted-foreground">
          Don&apos;t have an account?{" "}
          <Link
            href="/register"
            className="font-medium text-foreground underline-offset-4 hover:underline"
          >
            Sign up
          </Link>
        </p>
      </div>
    </div>
  );
}
