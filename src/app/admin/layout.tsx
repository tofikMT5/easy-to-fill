"use client";

import { useEffect, useState } from "react";
import { useRouter, usePathname } from "next/navigation";
import { LayoutDashboard, Users, FileSpreadsheet, Inbox, ShieldCheck, LogOut, Landmark } from "lucide-react";
import { api } from "@/lib/api";
import type { Me } from "@/lib/types";
import { Spinner } from "@/components/ui";

const NAV = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard, exact: true },
  { href: "/admin/operators", label: "Operators", icon: Users },
  { href: "/admin/forms", label: "Form library", icon: FileSpreadsheet },
  { href: "/admin/tickets", label: "Tickets", icon: Inbox },
  { href: "/admin/security", label: "Security log", icon: ShieldCheck },
];

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const [me, setMe] = useState<Me | null>(null);
  const [state, setState] = useState<"loading" | "ok">("loading");

  useEffect(() => {
    api<Me>("/api/auth/me")
      .then((d) => {
        if (!d.authenticated) return router.replace("/login");
        if (d.role !== "admin") return router.replace("/operator");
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
        <Spinner label="Loading admin…" />
      </div>
    );
  }

  return (
    <div className="flex min-h-screen">
      <aside className="card-pine flex w-60 shrink-0 flex-col p-4">
        <div className="flex items-center gap-2.5 px-2 py-2">
          <div className="grid h-9 w-9 place-items-center rounded-lg bg-[color:var(--color-saffron)]">
            <Landmark size={18} color="#fff" />
          </div>
          <div className="min-w-0">
            <p className="truncate text-sm font-bold leading-tight">Rajasthan eMitra</p>
            <p className="text-[11px] text-[#b9c6b2]">Super admin console</p>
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
            <div className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-white/10 text-sm font-bold">A</div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-[13px] font-semibold">Super Admin</p>
              <p className="truncate text-[11px] text-[#b9c6b2]">{me.email}</p>
            </div>
          </div>
          <button onClick={logout} className="nav-item mt-2 w-full text-[#f2c8a5] hover:bg-red-500/20">
            <LogOut size={17} />
            <span>Log out</span>
          </button>
        </div>
      </aside>
      <div className="min-w-0 flex-1 bg-paper">
        <header className="flex h-14 items-center justify-between border-b border-[color:var(--color-line)] bg-[color:var(--color-card)]/80 px-6 backdrop-blur">
          <span className="badge badge-err">super admin</span>
          <p className="text-sm text-[color:var(--color-ink-mute)]">Tenant control · does not see decrypted form data</p>
        </header>
        <main className="p-6">{children}</main>
      </div>
    </div>
  );
}
