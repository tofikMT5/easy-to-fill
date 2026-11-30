"use client";

import { useEffect, useState, type ReactNode } from "react";
import { useRouter, usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Library,
  Archive,
  MessageCircle,
  LifeBuoy,
  User,
  LogOut,
  Landmark,
} from "lucide-react";
import { api } from "@/lib/api";
import type { Me } from "@/lib/types";
import { Spinner } from "@/components/ui";

const NAV = [
  { href: "/operator", label: "Dashboard", labelHi: "डैशबोर्ड", icon: LayoutDashboard, exact: true },
  { href: "/operator/forms", label: "Forms", labelHi: "फ़ॉर्म्स", icon: Library },
  { href: "/operator/saved", label: "Saved forms", labelHi: "सेव्ड फ़ॉर्म्स", icon: Archive },
  { href: "/operator/links", label: "WhatsApp links", labelHi: "लिंक्स", icon: MessageCircle },
  { href: "/operator/support", label: "Support", labelHi: "सहायता", icon: LifeBuoy },
  { href: "/operator/profile", label: "Profile", labelHi: "प्रोफ़ाइल", icon: User },
];

export default function OperatorLayout({ children }: { children: ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const [me, setMe] = useState<Me | null>(null);
  const [state, setState] = useState<"loading" | "ok">("loading");

  useEffect(() => {
    api<Me>("/api/auth/me")
      .then((d) => {
        if (!d.authenticated) {
          router.replace("/login");
          return;
        }
        if (d.role === "admin") {
          router.replace("/admin");
          return;
        }
        setMe(d);
        setState("ok");
      })
      .catch(() => router.replace("/login"));
  }, [router]);

  async function logout() {
    try {
      await api("/api/auth/logout", { method: "POST", body: {} });
    } finally {
      router.replace("/login");
    }
  }

  if (state === "loading" || !me) {
    return (
      <div className="grid min-h-screen place-items-center">
        <Spinner label="Loading kiosk…" />
      </div>
    );
  }

  return (
    <div className="flex min-h-screen">
      {/* sidebar */}
      <aside className="no-print card-pine flex w-60 shrink-0 flex-col p-4 lg:rounded-none">
        <div className="flex items-center gap-2.5 px-2 py-2">
          <div className="grid h-9 w-9 place-items-center rounded-lg bg-[color:var(--color-saffron)]">
            <Landmark size={18} color="#fff" />
          </div>
          <div className="min-w-0">
            <p className="truncate text-sm font-bold leading-tight">Easy to Fill</p>
            <p className="hindi text-[11px] text-[#b9c6b2]">ई-मित्र फ़ॉर्म सहायक</p>
          </div>
        </div>
        <nav className="mt-6 flex-1 space-y-1">
          {NAV.map((n) => {
            const active = n.exact ? pathname === n.href : pathname.startsWith(n.href);
            const Icon = n.icon;
            return (
              <a key={n.href} href={n.href} className={`nav-item ${active ? "active" : ""}`}>
                <Icon size={17} />
                <span className="flex-1">{n.label}</span>
              </a>
            );
          })}
        </nav>
        <div className="mt-4 border-t border-white/10 pt-3">
          <div className="flex items-center gap-2.5 px-2">
            <div className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-white/10 text-sm font-bold">
              {me.name?.[0]?.toUpperCase() ?? "O"}
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-[13px] font-semibold">{me.name}</p>
              <p className="truncate text-[11px] text-[#b9c6b2]">{me.email}</p>
            </div>
          </div>
          <button onClick={logout} className="nav-item mt-2 w-full text-[#f2c8a5] hover:bg-red-500/20">
            <LogOut size={17} />
            <span>Log out</span>
          </button>
        </div>
      </aside>

      {/* main */}
      <div className="min-w-0 flex-1 bg-paper">
        <header className="no-print flex h-14 items-center justify-between border-b border-[color:var(--color-line)] bg-[color:var(--color-card)]/80 px-6 backdrop-blur">
          <div className="flex items-center gap-2 text-sm text-[color:var(--color-ink-mute)]">
            <span className="badge badge-pine">e-Mitra kiosk</span>
            <span className="hidden sm:inline">Rajasthan</span>
          </div>
          <p className="hindi text-sm font-semibold text-[color:var(--color-ink-soft)]">{me.shopName}</p>
        </header>
        <main className="p-6">{children}</main>
      </div>
    </div>
  );
}
