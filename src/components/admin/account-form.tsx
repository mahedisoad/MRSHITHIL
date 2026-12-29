"use client";

import { useState } from "react";
import { KeyRound, Loader2, ShieldCheck } from "lucide-react";
import { changePasswordAction } from "@/app/admin/account/actions";
import { useAdminI18n } from "@/components/admin/admin-i18n-provider";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/toast";

export function AccountForm({ email }: { email: string | null }) {
  const { t } = useAdminI18n();
  const toast = useToast();

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSubmitting(true);
    try {
      const res = await changePasswordAction({
        currentPassword,
        newPassword,
        confirmPassword,
      });
      if (res.error) {
        toast.error(res.error);
        return;
      }
      if (res.success) {
        toast.success(res.success);
        setCurrentPassword("");
        setNewPassword("");
        setConfirmPassword("");
      }
    } catch {
      toast.error(t.account.validation.genericError);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-xl space-y-6">
      <Card className="border-dust-grey bg-white p-6">
        <div className="mb-5 space-y-2 border-b border-dust-grey/70 pb-4">
          <p className="text-xs font-medium text-ink-muted">
            {t.account.emailLabel}
          </p>
          <p className="text-sm font-semibold text-graphite">{email ?? "—"}</p>
          <p className="flex items-center gap-1.5 text-xs text-stormy-teal">
            <ShieldCheck className="h-4 w-4 shrink-0" aria-hidden="true" />
            {t.account.signupDisabledNote}
          </p>
        </div>

        <form onSubmit={(e) => void handleSubmit(e)} className="space-y-4">
          <div>
            <label
              htmlFor="acc-current"
              className="mb-1.5 block text-sm font-medium text-graphite"
            >
              {t.account.currentPasswordLabel}
            </label>
            <Input
              id="acc-current"
              type="password"
              required
              autoComplete="current-password"
              disabled={submitting}
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
            />
          </div>

          <div>
            <label
              htmlFor="acc-new"
              className="mb-1.5 block text-sm font-medium text-graphite"
            >
              {t.account.newPasswordLabel}
            </label>
            <Input
              id="acc-new"
              type="password"
              required
              minLength={8}
              maxLength={128}
              autoComplete="new-password"
              disabled={submitting}
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
            />
          </div>

          <div>
            <label
              htmlFor="acc-confirm"
              className="mb-1.5 block text-sm font-medium text-graphite"
            >
              {t.account.confirmPasswordLabel}
            </label>
            <Input
              id="acc-confirm"
              type="password"
              required
              minLength={8}
              maxLength={128}
              autoComplete="new-password"
              disabled={submitting}
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
            />
          </div>

          <Button
            type="submit"
            variant="primary"
            size="md"
            disabled={submitting}
          >
            {submitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                {t.account.submitting}
              </>
            ) : (
              <>
                <KeyRound className="h-4 w-4" aria-hidden="true" />
                {t.account.submitBtn}
              </>
            )}
          </Button>
        </form>
      </Card>
    </div>
  );
}
