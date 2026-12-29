"use server";

import { createClient as createAnonClient } from "@supabase/supabase-js";
import { z } from "zod";
import { requireAdmin } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { getAdminT } from "@/lib/i18n/admin-server";

export interface AccountActionState {
  error?: string;
  success?: string;
}

export async function changePasswordAction(payload: {
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
}): Promise<AccountActionState> {
  const [{ email }, { t }] = await Promise.all([requireAdmin(), getAdminT()]);

  if (!email) {
    return { error: t.account.validation.genericError };
  }

  const schema = z
    .object({
      currentPassword: z
        .string()
        .min(1, t.account.validation.currentRequired),
      newPassword: z
        .string()
        .min(8, t.account.validation.newMinLength)
        .max(128),
      confirmPassword: z.string().min(1, t.account.validation.mismatch),
    })
    .refine((data) => data.newPassword === data.confirmPassword, {
      message: t.account.validation.mismatch,
      path: ["confirmPassword"],
    })
    .refine((data) => data.newPassword !== data.currentPassword, {
      message: t.account.validation.samePassword,
      path: ["newPassword"],
    });

  const parsed = schema.safeParse(payload);
  if (!parsed.success) {
    return {
      error:
        parsed.error.issues[0]?.message ?? t.account.validation.genericError,
    };
  }

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabasePublishableKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!supabaseUrl || !supabasePublishableKey) {
    return { error: t.account.validation.genericError };
  }

  // Verify the current password on an isolated non-persistent client so an
  // MFA-enabled admin's AAL2 cookie session is never overwritten with AAL1.
  const verifyClient = createAnonClient(supabaseUrl, supabasePublishableKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
      detectSessionInUrl: false,
    },
  });

  const { error: verifyError } = await verifyClient.auth.signInWithPassword({
    email,
    password: parsed.data.currentPassword,
  });

  if (verifyError) {
    const isInvalidCreds =
      verifyError.code === "invalid_credentials" ||
      (verifyError.status === 400 &&
        /invalid login credentials/i.test(verifyError.message));
    return {
      error: isInvalidCreds
        ? t.account.validation.wrongCurrent
        : t.account.validation.genericError,
    };
  }

  const supabase = await createClient();
  const { error: updateError } = await supabase.auth.updateUser({
    password: parsed.data.newPassword,
  });

  if (updateError) {
    return { error: t.account.validation.genericError };
  }

  return { success: t.account.messages.updated };
}
