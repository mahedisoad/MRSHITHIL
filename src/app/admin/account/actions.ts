"use server";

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

  const supabase = await createClient();

  const { error: verifyError } = await supabase.auth.signInWithPassword({
    email,
    password: parsed.data.currentPassword,
  });

  if (verifyError) {
    return { error: t.account.validation.wrongCurrent };
  }

  const { error: updateError } = await supabase.auth.updateUser({
    password: parsed.data.newPassword,
  });

  if (updateError) {
    return { error: t.account.validation.genericError };
  }

  return { success: t.account.messages.updated };
}
