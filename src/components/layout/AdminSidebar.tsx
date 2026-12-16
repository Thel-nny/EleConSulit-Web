"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import axios from "axios";
import {
  BellRing,
  Coins,
  Cpu,
  LayoutDashboard,
  LogOut,
  ScanLine,
  ScrollText,
  Wrench,
  Zap,
  type LucideIcon,
} from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

type NavItem = {
  label: string;
  href: string;
  icon: LucideIcon;
  ready: boolean;
};

// Sections from the admin use cases; only the dashboard is built so far.
const NAV: NavItem[] = [
  {
    label: "Dashboard",
    href: "/dashboard",
    icon: LayoutDashboard,
    ready: true,
  },
  { label: "Devices", href: "/devices", icon: Cpu, ready: false },
  { label: "Reading review", href: "/readings", icon: ScanLine, ready: false },
  { label: "Alerts", href: "/alerts", icon: BellRing, ready: false },
  { label: "Maintenance", href: "/maintenance", icon: Wrench, ready: false },
  { label: "Rate table", href: "/rates", icon: Coins, ready: false },
  {
    label: "Activity log",
    href: "/audit-logs",
    icon: ScrollText,
    ready: false,
  },
];

export function AdminSidebar() {
  const pathname = usePathname();
  const [signingOut, setSigningOut] = useState(false);

  async function SignOut() {
    setSigningOut(true);
    try {
      await axios.delete("/api/auth");
      // Full page load: clears the kept sidebar state and any cached admin pages.
      window.location.replace("/login");
    } catch {
      toast.error("Couldn't sign out. Please try again.");
      setSigningOut(false);
    }
  }

  return (
    <aside className="sticky top-0 flex h-screen w-60 shrink-0 flex-col bg-[#123C38] text-teal-50">
      <div className="flex items-center gap-3 px-5 py-6">
        <div className="flex size-9 items-center justify-center rounded-xl bg-white/10">
          <Zap className="size-4.5 text-teal-300" />
        </div>
        <div className="leading-tight">
          <p className="text-base font-extrabold tracking-tight text-white">
            eleconsulit
          </p>
          <p className="text-[11px] text-teal-200/70">System administrator</p>
        </div>
      </div>

      <nav aria-label="Admin sections" className="flex-1 space-y-1 px-3">
        {NAV.map((item) => {
          const Icon = item.icon;
          const active = pathname.startsWith(item.href);
          const base =
            "flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition";

          if (!item.ready) {
            return (
              <span
                key={item.href}
                aria-disabled="true"
                className={cn(base, "cursor-not-allowed text-teal-100/40")}
              >
                <Icon className="size-4" />
                {item.label}
                <span className="ml-auto rounded-full bg-white/5 px-1.5 py-0.5 text-[10px] text-teal-100/50">
                  Soon
                </span>
              </span>
            );
          }

          return (
            <Link
              key={item.href}
              href={item.href}
              aria-current={active ? "page" : undefined}
              className={cn(
                base,
                active
                  ? "bg-white/12 font-semibold text-white"
                  : "text-teal-100/80 hover:bg-white/6 hover:text-white"
              )}
            >
              <Icon className="size-4" />
              {item.label}
            </Link>
          );
        })}
      </nav>

      <div className="border-t border-white/10 p-3">
        <button
          type="button"
          onClick={() => void SignOut()}
          disabled={signingOut}
          className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm text-teal-100/80 transition hover:bg-white/6 hover:text-white disabled:opacity-60"
        >
          <LogOut className="size-4" />
          {signingOut ? "Signing out..." : "Sign out"}
        </button>
      </div>
    </aside>
  );
}
