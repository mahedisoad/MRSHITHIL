import type { NextRequest } from "next/server";
import { updateAdminSession } from "@/lib/supabase/middleware";

// Next.js 16 uses proxy.ts for route protection.
export async function proxy(request: NextRequest) {
  return updateAdminSession(request);
}

export const config = {
  matcher: ["/admin/:path*"],
};
