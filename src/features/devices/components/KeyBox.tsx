"use client";

import { useState } from "react";
import { Check, Copy, TriangleAlert } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";

/** A device key shown once, with a copy button. */
export function KeyBox({ deviceKey }: { deviceKey: string }) {
  const [copied, setCopied] = useState(false);

  async function CopyKey() {
    try {
      await navigator.clipboard.writeText(deviceKey);
      setCopied(true);
    } catch {
      toast.error("Couldn't copy. Select the key and copy it by hand.");
    }
  }

  return (
    <div className="space-y-4">
      <p className="flex gap-2 rounded-lg bg-amber-50 px-3 py-2.5 text-sm text-amber-900">
        <TriangleAlert className="mt-0.5 size-4 shrink-0" />
        <span>
          <strong>This is the only time the key is shown.</strong> Only a
          fingerprint of it is stored. If it&apos;s lost, issue a new key from
          the device&apos;s page.
        </span>
      </p>
      <div className="flex gap-2">
        <code className="min-w-0 flex-1 rounded-lg bg-slate-900 px-3 py-2 font-mono text-sm break-all text-slate-100 select-all">
          {deviceKey}
        </code>
        <Button type="button" variant="outline" onClick={CopyKey}>
          {copied ? <Check /> : <Copy />}
          {copied ? "Copied" : "Copy"}
        </Button>
      </div>
    </div>
  );
}
