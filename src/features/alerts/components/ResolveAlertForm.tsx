"use client";

import { useState } from "react";
import axios from "axios";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { MAX_REASON, ReasonSchema } from "@/features/devices/DeviceRules";
import { INPUT, LABEL } from "@/features/devices/components/FormStyles";
import { cn } from "@/lib/utils";

/** Closes an open alert by hand, e.g. after the camera was fixed on site. */
export function ResolveAlertForm({ alertId }: { alertId: string }) {
  const router = useRouter();
  const [reason, setReason] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  async function OnSubmit(event: React.FormEvent) {
    event.preventDefault();
    const body = ReasonSchema.safeParse({ reason });
    if (!body.success)
      return setError(body.error.issues[0]?.message ?? "Enter a reason.");
    setError("");
    setSaving(true);
    try {
      await axios.post(
        `/api/admin/alerts/${encodeURIComponent(alertId)}/resolve`,
        body.data
      );
      toast.success("Alert resolved.");
      setReason("");
      router.refresh();
    } catch (err) {
      if (axios.isAxiosError(err) && err.response?.status === 401)
        window.location.replace("/api/auth/expired");
      const message: unknown = axios.isAxiosError(err)
        ? err.response?.data?.message
        : undefined;
      toast.error(
        typeof message === "string" ? message : "Couldn't resolve the alert."
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={OnSubmit} noValidate className="space-y-3">
      <div className="space-y-1.5">
        <label htmlFor="resolve-reason" className={LABEL}>
          Mark as resolved
        </label>
        <p className="text-sm text-slate-500">
          Use this when the problem was fixed but the device can&apos;t report
          it, e.g. after a repair on site.
        </p>
        <textarea
          id="resolve-reason"
          rows={2}
          value={reason}
          maxLength={MAX_REASON}
          disabled={saving}
          aria-invalid={error ? true : undefined}
          onChange={(e) => setReason(e.target.value)}
          placeholder="Reason, for the audit record"
          className={cn(INPUT, "h-auto py-2")}
        />
      </div>
      {error ? <p className="text-sm text-destructive">{error}</p> : null}
      <Button type="submit" variant="outline" disabled={saving}>
        {saving ? "Saving..." : "Mark as resolved"}
      </Button>
    </form>
  );
}
