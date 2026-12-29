import type { Metadata } from "next";
import { requireAdmin } from "@/lib/auth";
import { getAdminMessages } from "@/lib/queries/admin-messages";
import { getAdminT } from "@/lib/i18n/admin-server";
import { MessagesInbox } from "@/components/admin/messages-inbox";
import type { ContactMessageStatus } from "@/types/database";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getAdminT();
  return { title: t.messages.pageTitle };
}

function firstParam(value: string | string[] | undefined): string | undefined {
  if (typeof value === "string") return value;
  if (Array.isArray(value)) return value[0];
  return undefined;
}

export default async function AdminMessagesPage({
  searchParams,
}: {
  searchParams: Promise<{
    status?: string | string[];
    page?: string | string[];
  }>;
}) {
  const [, params, { t }] = await Promise.all([
    requireAdmin(),
    searchParams,
    getAdminT(),
  ]);

  const rawStatus = firstParam(params.status);
  const rawPage = firstParam(params.page);

  const statusFilter: "all" | ContactMessageStatus =
    rawStatus === "unread" ||
    rawStatus === "read" ||
    rawStatus === "archived"
      ? rawStatus
      : "all";

  const pageNum = Number(rawPage ?? "1");

  const { messages, totalCount, page, totalPages } = await getAdminMessages({
    status: statusFilter,
    page: Number.isFinite(pageNum) && pageNum >= 1 ? pageNum : 1,
  });

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-semibold text-graphite sm:text-2xl">
          {t.messages.heading(totalCount)}
        </h2>
        <p className="mt-1 text-sm text-ink-muted">{t.messages.subtitle}</p>
      </div>
      <MessagesInbox
        messages={messages}
        statusFilter={statusFilter}
        page={page}
        totalPages={totalPages}
      />
    </div>
  );
}
