"use client";

import { useActionState } from "react";
import { Loader2, LogIn } from "lucide-react";
import { signInAction, type LoginActionState } from "@/app/admin/actions";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

const initialState: LoginActionState = {};

export function AdminLoginForm({ initialError }: { initialError?: string }) {
  const [state, formAction, isPending] = useActionState(
    signInAction,
    initialState
  );

  const errorMessage = state.error ?? initialError;

  return (
    <form action={formAction} className="space-y-5" noValidate>
      {errorMessage ? (
        <div
          role="alert"
          className="rounded-[var(--radius-sm)] border border-danger/30 bg-danger/10 px-4 py-3 text-sm text-danger"
        >
          {errorMessage}
        </div>
      ) : null}

      <div>
        <label
          htmlFor="admin-email"
          className="mb-1.5 block text-sm font-medium text-graphite"
        >
          ইমেইল
        </label>
        <Input
          id="admin-email"
          name="email"
          type="email"
          autoComplete="email"
          required
          placeholder="admin@example.com"
          disabled={isPending}
        />
      </div>

      <div>
        <label
          htmlFor="admin-password"
          className="mb-1.5 block text-sm font-medium text-graphite"
        >
          পাসওয়ার্ড
        </label>
        <Input
          id="admin-password"
          name="password"
          type="password"
          autoComplete="current-password"
          required
          placeholder="••••••••"
          disabled={isPending}
        />
      </div>

      <Button
        type="submit"
        variant="primary"
        size="lg"
        disabled={isPending}
        className="w-full"
      >
        {isPending ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            লগইন হচ্ছে...
          </>
        ) : (
          <>
            <LogIn className="h-4 w-4" aria-hidden="true" />
            লগইন করুন
          </>
        )}
      </Button>
    </form>
  );
}
