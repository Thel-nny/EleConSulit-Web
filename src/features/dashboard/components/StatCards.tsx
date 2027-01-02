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

/** The number takes the same colour as its icon; neutral is for values not tracked yet. */
const VALUE_TONE = {
  good: "text-emerald-700",
  warn: "text-amber-700",
  bad: "text-red-700",
  neutral: "text-slate-400",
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
            <p
              className={cn(
                "mt-2 text-3xl font-bold tracking-tight tabular-nums",
                VALUE_TONE[stat.tone]
              )}
            >
              {stat.value}
            </p>
            <p className="mt-1.5 text-sm text-slate-500">{stat.detail}</p>
          </div>
        );
      })}
    </div>
  );
}
