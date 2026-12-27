"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";

const loginSchema = z.object({
  email: z.string().trim().email("সঠিক ইমেইল ঠিকানা লিখুন।"),
  password: z.string().min(6, "পাসওয়ার্ড কমপক্ষে ৬ অক্ষরের হতে হবে।"),
});

export interface LoginActionState {
  error?: string;
}

export async function signInAction(
  _prevState: LoginActionState,
  formData: FormData
): Promise<LoginActionState> {
  const parsed = loginSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
  });

  if (!parsed.success) {
    return {
      error:
        parsed.error.issues[0]?.message ?? "ইমেইল ও পাসওয়ার্ড সঠিকভাবে দিন।",
    };
  }

  let supabase;
  try {
    supabase = await createClient();
  } catch {
    return {
      error: "সার্ভার কনফিগারেশন অসম্পূর্ণ। Supabase পরিবেশ ভেরিয়েবল যাচাই করুন।",
    };
  }

  const { data, error } = await supabase.auth.signInWithPassword({
    email: parsed.data.email,
    password: parsed.data.password,
  });

  if (error || !data.user) {
    return {
      error: "ইমেইল অথবা পাসওয়ার্ড সঠিক নয়।",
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
      error: "এই অ্যাকাউন্টটির অ্যাডমিন প্রবেশাধিকার নেই।",
    };
  }

  redirect("/admin");
}

export async function signOutAction() {
  try {
    const supabase = await createClient();
    await supabase.auth.signOut();
  } catch {
    // Redirect to login even if env is missing
  }
  redirect("/admin/login");
}
