"use server";

import { revalidatePath } from "next/cache";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import {
  ADMIN_LOCALE_COOKIE,
  normalizeAdminLocale,
  type AdminLocale,
} from "@/lib/i18n/admin";
import { getAdminT } from "@/lib/i18n/admin-server";

export interface LoginActionState {
  error?: string;
}

export async function setAdminLocaleAction(locale: AdminLocale) {
  const safeLocale = normalizeAdminLocale(locale);
  const cookieStore = await cookies();
  cookieStore.set(ADMIN_LOCALE_COOKIE, safeLocale, {
    path: "/admin",
    maxAge: 60 * 60 * 24 * 365,
    sameSite: "lax",
  });
  revalidatePath("/admin", "layout");
}

export async function signInAction(
  _prevState: LoginActionState,
  formData: FormData
): Promise<LoginActionState> {
  const { t } = await getAdminT();

  const loginSchema = z.object({
    email: z.string().trim().email(t.login.errors.invalidEmail),
    password: z.string().min(6, t.login.errors.shortPassword),
  });

  const parsed = loginSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
  });

  if (!parsed.success) {
    return {
      error: parsed.error.issues[0]?.message ?? t.login.errors.invalidForm,
    };
  }

  let supabase;
  try {
    supabase = await createClient();
  } catch {
    return {
      error: t.login.errors.serverConfig,
    };
  }

  const { data, error } = await supabase.auth.signInWithPassword({
    email: parsed.data.email,
    password: parsed.data.password,
  });

  if (error || !data.user) {
    return {
      error: t.login.errors.badCredentials,
    };
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", data.user.id)
    .maybeSingle();

  if (profile?.role !== "admin") {
    await supabase.auth.signOut();
    return {
      error: t.login.errors.unauthorized,
    };
  }

  redirect("/admin");
}

export async function signOutAction() {
  try {
    const supabase = await createClient();
    const { error } = await supabase.auth.signOut();
    if (error) {
      await supabase.auth.signOut({ scope: "local" });
    }
  } catch {
    try {
      const supabase = await createClient();
      await supabase.auth.signOut({ scope: "local" });
    } catch {
      // Fall through to explicit cookie cleanup
    }
  }

  // Defense-in-depth: always purge Supabase auth cookies locally so a 503
  // from Supabase Auth can never leave an active admin session cookie behind.
  try {
    const cookieStore = await cookies();
    for (const cookie of cookieStore.getAll()) {
      if (cookie.name.startsWith("sb-")) {
        cookieStore.delete(cookie.name);
      }
    }
  } catch {
    // Ignore cookie store errors outside request context
  }

  redirect("/admin/login");
}
