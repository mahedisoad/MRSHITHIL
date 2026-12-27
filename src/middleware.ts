import type { NextRequest } from "next/server";
import { updateAdminSession } from "@/lib/supabase/middleware";

// Next.js 15.5.31 uses middleware.ts for route protection.
export async function middleware(request: NextRequest) {
  return updateAdminSession(request);
}

export const config = {
  matcher: ["/admin/:path*"],
};
