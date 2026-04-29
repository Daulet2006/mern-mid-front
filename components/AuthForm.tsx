"use client";

import { useState } from "react";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

interface AuthFormProps {
  mode: "login" | "register";
  onSubmit: (fields: {
    name?: string;
    email: string;
    password: string;
  }) => Promise<void>;
}

export default function AuthForm({ mode, onSubmit }: AuthFormProps) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [generalError, setGeneralError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setFieldErrors({});
    setGeneralError(null);
    setLoading(true);

    try {
      await onSubmit({ name: mode === "register" ? name : undefined, email, password });
    } catch (err: unknown) {
      // ApiError shape
      interface ApiErrorLike {
        details?: { fieldErrors?: Record<string, string[]> };
        message?: string;
      }
      const apiErr = err as ApiErrorLike;
      if (apiErr?.details?.fieldErrors) {
        const fe: Record<string, string> = {};
        for (const [key, messages] of Object.entries(apiErr.details.fieldErrors)) {
          if (Array.isArray(messages)) fe[key] = messages[0];
        }
        setFieldErrors(fe);
      } else {
        setGeneralError(apiErr?.message ?? "Something went wrong");
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4" noValidate>
      {mode === "register" && (
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="name">Name</Label>
          <Input
            id="name"
            type="text"
            autoComplete="name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="John Doe"
            required
          />
          {fieldErrors.name && (
            <p className="text-xs text-price-down">{fieldErrors.name}</p>
          )}
        </div>
      )}

      <div className="flex flex-col gap-1.5">
        <Label htmlFor="email">Email</Label>
        <Input
          id="email"
          type="email"
          autoComplete="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="you@example.com"
          required
        />
        {fieldErrors.email && (
          <p className="text-xs text-price-down">{fieldErrors.email}</p>
        )}
      </div>

      <div className="flex flex-col gap-1.5">
        <Label htmlFor="password">Password</Label>
        <Input
          id="password"
          type="password"
          autoComplete={mode === "login" ? "current-password" : "new-password"}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="••••••••"
          required
        />
        {fieldErrors.password && (
          <p className="text-xs text-price-down">{fieldErrors.password}</p>
        )}
      </div>

      {generalError && (
        <p className="rounded-md border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-price-down">
          {generalError}
        </p>
      )}

      <Button type="submit" className="w-full" disabled={loading}>
        {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
        {loading
          ? mode === "login"
            ? "Signing in…"
            : "Creating account…"
          : mode === "login"
          ? "Sign In"
          : "Create Account"}
      </Button>
    </form>
  );
}
