import {
  BellRing,
  Cpu,
  ScanLine,
  CloudUpload,
  type LucideIcon,
} from "lucide-react";
import { cn } from "@/lib/utils";

export type Stat = {
  label: string;
  value: string;
  detail: string;
  icon: LucideIcon;
  tone: "good" | "warn" | "bad" | "neutral";
};

const TONE = {
  good: "bg-emerald-50 text-emerald-700",
  warn: "bg-amber-50 text-amber-700",
  bad: "bg-red-50 text-red-700",
  neutral: "bg-slate-100 text-slate-600",
};

export const STAT_ICONS = {
  devices: Cpu,
  review: ScanLine,
  alerts: BellRing,
  uploads: CloudUpload,
};

/** The four headline numbers at the top of the dashboard. */
export function StatCards({ stats }: { stats: Stat[] }) {
  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {stats.map((stat) => {
        const Icon = stat.icon;
        return (
          <div
            key={stat.label}
            className="rounded-xl bg-white p-5 ring-1 ring-slate-900/5"
          >
            <div className="flex items-start justify-between gap-3">
              <p className="text-sm text-slate-500">{stat.label}</p>
              <span
                className={cn(
                  "flex size-8 items-center justify-center rounded-lg",
                  TONE[stat.tone]
                )}
              >
                <Icon className="size-4" />
              </span>
            </div>
            <p className="mt-2 text-3xl font-bold tracking-tight text-slate-900 tabular-nums">
              {stat.value}
            </p>
            <p className="mt-1 text-xs text-slate-500">{stat.detail}</p>
          </div>
        );
      })}
    </div>
  );
}
