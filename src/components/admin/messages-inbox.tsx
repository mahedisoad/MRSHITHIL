"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import {
  Archive,
  Check,
  Loader2,
  Mail,
  MailOpen,
  Trash2,
} from "lucide-react";
import {
  deleteMessageAction,
  updateMessageStatusAction,
} from "@/app/admin/messages/actions";
import { useAdminI18n } from "@/components/admin/admin-i18n-provider";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/toast";
import { cn } from "@/lib/utils";
import type { ContactMessageRow, ContactMessageStatus } from "@/types/database";

type StatusFilter = "all" | ContactMessageStatus;

export function MessagesInbox({
  messages,
  statusFilter,
  page,
  totalPages,
}: {
  messages: ContactMessageRow[];
  statusFilter: StatusFilter;
  page: number;
  totalPages: number;
}) {
  const { locale, t } = useAdminI18n();
  const router = useRouter();
  const toast = useToast();

  const [busyIds, setBusyIds] = useState<string[]>([]);

  const navigateFilters = (nextStatus: StatusFilter, nextPage: number) => {
    const params = new URLSearchParams();
    if (nextStatus !== "all") params.set("status", nextStatus);
    if (nextPage > 1) params.set("page", String(nextPage));
    const qs = params.toString();
    router.push(qs ? `/admin/messages?${qs}` : "/admin/messages");
  };

  const handleStatusChange = async (
    id: string,
    nextStatus: ContactMessageStatus
  ) => {
    setBusyIds((prev) => (prev.includes(id) ? prev : [...prev, id]));
    try {
      const res = await updateMessageStatusAction(id, nextStatus);
      if (res.error) toast.error(res.error);
      else if (res.success) toast.success(res.success);
    } catch {
      toast.error(t.messages.results.updateError);
    } finally {
      setBusyIds((prev) => prev.filter((item) => item !== id));
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm(t.messages.confirmDelete)) return;
    setBusyIds((prev) => (prev.includes(id) ? prev : [...prev, id]));
    try {
      const res = await deleteMessageAction(id);
      if (res.error) toast.error(res.error);
      else if (res.success) toast.success(res.success);
    } catch {
      toast.error(t.messages.results.deleteError);
    } finally {
      setBusyIds((prev) => prev.filter((item) => item !== id));
    }
  };

  const statusTabs: Array<{ key: StatusFilter; label: string }> = [
    { key: "all", label: t.messages.statusAll },
    { key: "unread", label: t.messages.statusUnread },
    { key: "read", label: t.messages.statusRead },
    { key: "archived", label: t.messages.statusArchived },
  ];

  const statusBadge = (status: ContactMessageStatus) => {
    if (status === "unread") {
      return <Badge variant="warning">{t.messages.statusUnread}</Badge>;
    }
    if (status === "read") {
      return <Badge variant="success">{t.messages.statusRead}</Badge>;
    }
    return <Badge variant="neutral">{t.messages.statusArchived}</Badge>;
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap gap-2">
        {statusTabs.map((tab) => (
          <button
            key={tab.key}
            type="button"
            onClick={() => navigateFilters(tab.key, 1)}
            className={cn(
              "min-h-9 cursor-pointer rounded-full border px-4 py-1.5 text-xs font-medium transition-colors sm:text-sm",
              statusFilter === tab.key
                ? "border-yale-blue bg-yale-blue text-white"
                : "border-dust-grey bg-white text-graphite hover:border-stormy-teal"
            )}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {messages.length === 0 ? (
        <Card className="border-dashed border-dust-grey bg-white p-10 text-center text-sm text-ink-muted">
          {t.messages.empty}
        </Card>
      ) : (
        <div className="space-y-4">
          {messages.map((msg) => {
            const rowBusy = busyIds.includes(msg.id);
            return (
              <Card
                key={msg.id}
                className={cn(
                  "flex flex-col gap-3 border-dust-grey bg-white p-5",
                  msg.status === "unread" && "border-l-4 border-l-yale-blue"
                )}
              >
                <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <span className="text-base font-semibold text-graphite">
                      {msg.name}
                    </span>
                    {statusBadge(msg.status)}
                  </div>

                  <time
                    dateTime={msg.created_at}
                    className="text-xs text-ink-muted"
                  >
                    {new Date(msg.created_at).toLocaleString(
                      locale === "bn" ? "bn-BD" : "en-US",
                      {
                        year: "numeric",
                        month: "short",
                        day: "numeric",
                        hour: "2-digit",
                        minute: "2-digit",
                        timeZone: "Asia/Dhaka",
                      }
                    )}
                  </time>
                </div>

                <div className="flex flex-wrap gap-x-5 gap-y-1 text-xs text-ink-muted">
                  <a
                    href={`mailto:${msg.email}`}
                    className="inline-flex items-center gap-1 text-yale-blue hover:underline"
                  >
                    <Mail className="h-3.5 w-3.5" aria-hidden="true" />
                    {msg.email}
                  </a>
                  {msg.phone ? (
                    <span>
                      {t.messages.phoneLabel} {msg.phone}
                    </span>
                  ) : null}
                </div>

                <p className="text-sm font-medium text-graphite">
                  {t.messages.subjectLabel} {msg.subject}
                </p>

                <p className="whitespace-pre-line text-sm text-ink-muted">
                  {msg.message}
                </p>

                <div className="flex flex-wrap items-center gap-2 border-t border-dust-grey/70 pt-3">
                  {msg.status !== "read" ? (
                    <Button
                      type="button"
                      variant="primary"
                      size="sm"
                      disabled={rowBusy}
                      onClick={() => void handleStatusChange(msg.id, "read")}
                    >
                      {rowBusy ? (
                        <Loader2
                          className="h-3.5 w-3.5 animate-spin"
                          aria-hidden="true"
                        />
                      ) : (
                        <Check className="h-3.5 w-3.5" aria-hidden="true" />
                      )}
                      {t.messages.markReadBtn}
                    </Button>
                  ) : (
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      disabled={rowBusy}
                      onClick={() => void handleStatusChange(msg.id, "unread")}
                    >
                      <MailOpen className="h-3.5 w-3.5" aria-hidden="true" />
                      {t.messages.markUnreadBtn}
                    </Button>
                  )}

                  {msg.status !== "archived" ? (
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      disabled={rowBusy}
                      onClick={() => void handleStatusChange(msg.id, "archived")}
                    >
                      <Archive className="h-3.5 w-3.5" aria-hidden="true" />
                      {t.messages.archiveBtn}
                    </Button>
                  ) : null}

                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    disabled={rowBusy}
                    onClick={() => void handleDelete(msg.id)}
                    className="text-danger hover:bg-danger/10 hover:text-danger"
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    {t.common.delete}
                  </Button>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      {totalPages > 1 || page > 1 ? (
        <div className="flex items-center justify-between gap-4 pt-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={page <= 1}
            onClick={() => navigateFilters(statusFilter, page - 1)}
          >
            {t.messages.prevPage}
          </Button>
          <span className="text-xs text-ink-muted">
            {t.messages.pageOf(page, totalPages)}
          </span>
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={page >= totalPages}
            onClick={() => navigateFilters(statusFilter, page + 1)}
          >
            {t.messages.nextPage}
          </Button>
        </div>
      ) : null}
    </div>
  );
}
