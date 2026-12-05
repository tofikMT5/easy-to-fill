"use client";

import { useEffect, useState, type ReactNode } from "react";
import { useRouter, usePathname } from "next/navigation";
import {
  Home,
  MessageCircle,
  LifeBuoy,
  User,
  LogOut,
  Landmark,
  Menu,
  X,
  Sparkles,
} from "lucide-react";
import { api } from "@/lib/api";
import type { Me } from "@/lib/types";
import { Spinner } from "@/components/ui";

const NAV = [
  { href: "/operator", label: "Dashboard", labelHi: "डैशबोर्ड", icon: Home, exact: true, iconBg: "from-[#679c8d] to-[#4c7c6f]" },
  { href: "/operator/links", label: "WhatsApp links", labelHi: "लिंक्स", icon: MessageCircle, iconBg: "from-[#f3976e] to-[#df7346]" },
  { href: "/operator/support", label: "Support", labelHi: "सहायता", icon: LifeBuoy, iconBg: "from-[#82a5cf] to-[#5e82af]" },
  { href: "/operator/profile", label: "Profile", labelHi: "प्रोफ़ाइल", icon: User, iconBg: "from-[#e8ba62] to-[#cb983b]" },
];

export default function OperatorLayout({ children }: { children: ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const [me, setMe] = useState<Me | null>(null);
  const [state, setState] = useState<"loading" | "ok">("loading");
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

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
      <div className="clay-canvas grid min-h-screen place-items-center">
        <div className="clay-card px-8 py-6">
          <Spinner label="Loading Rajasthan eMitra…" />
        </div>
      </div>
    );
  }

  const firstName = me.name?.split(" ")?.[0] || "Operator";

  const sidebarContent = (
    <div className="flex h-full flex-col">
      {/* Top Circular 3D Emblem & Rajasthan eMitra Branding */}
      <div className="flex flex-col items-center px-3 pt-4 pb-5 text-center">
        <div className="relative mb-3">
          <div className="grid h-20 w-20 place-items-center rounded-full border-4 border-[#fffdf9] bg-gradient-to-br from-[#fad6c0] via-[#f6be9e] to-[#ea976c] shadow-[0_14px_26px_-8px_rgba(74,98,88,0.38),inset_0_4px_8px_rgba(255,255,255,0.7)] anim-float-gentle">
            <Landmark size={34} className="text-[#4a2b1d] drop-shadow-xs" strokeWidth={2.2} />
          </div>
          <span
            className="absolute -right-1 -bottom-0.5 grid h-7 w-7 place-items-center rounded-full border-2 border-[#fffdf9] bg-gradient-to-br from-[#72b896] to-[#4f9674] text-white shadow-md"
            title="Verified e-Mitra Kiosk"
          >
            <Sparkles size={13} />
          </span>
        </div>
        <h2 className="text-[17px] font-extrabold tracking-tight text-[#2f2620]">
          Rajasthan eMitra
        </h2>
        <p className="hindi mt-0.5 text-[11px] font-semibold text-[#51625b]">
          ई-मित्र पोर्टल · नमस्ते {firstName}! <span className="anim-wave">👋</span>
        </p>
      </div>

      {/* Navigation Links */}
      <nav className="flex-1 space-y-2 px-1">
        {NAV.map((n) => {
          const active = n.exact ? pathname === n.href : pathname.startsWith(n.href);
          const Icon = n.icon;
          return (
            <a
              key={n.href}
              href={n.href}
              onClick={() => setMobileNavOpen(false)}
              className={`clay-nav-item ${active ? "active" : ""}`}
            >
              <span
                className={`grid h-8 w-8 shrink-0 place-items-center rounded-xl transition-transform ${
                  active
                    ? `bg-gradient-to-br ${n.iconBg} text-white shadow-[0_6px_14px_-4px_rgba(60,80,72,0.4)]`
                    : "bg-white/55 text-[#3e514a] shadow-[inset_0_2px_3px_rgba(255,255,255,0.8)]"
                }`}
              >
                <Icon size={16} strokeWidth={2.2} />
              </span>
              <span className="flex-1 truncate">{n.label}</span>
            </a>
          );
        })}
      </nav>

      {/* Bottom Peach 3D Kiosk Card */}
      <div className="mt-5 rounded-[22px] border border-[#fff3eb]/85 bg-gradient-to-br from-[#fde1d0] via-[#fad0b8] to-[#f4bfa1] p-4 text-center shadow-[0_14px_26px_-10px_rgba(120,82,62,0.28),inset_0_3px_6px_rgba(255,255,255,0.75)]">
        <div className="mx-auto mb-2 grid h-10 w-10 place-items-center rounded-2xl bg-gradient-to-br from-[#ffe08a] to-[#f1ad3c] text-[#6d4506] shadow-[0_8px_16px_-4px_rgba(195,134,26,0.45),inset_0_2px_4px_rgba(255,255,255,0.75)]">
          <span className="text-sm font-black">{me.name?.[0]?.toUpperCase() ?? "R"}</span>
        </div>
        <p className="hindi truncate text-[13px] font-bold text-[#3b281e]">{me.shopName || me.name}</p>
        <p className="truncate text-[11px] font-medium text-[#755444]">{me.email}</p>
        <button
          onClick={logout}
          className="clay-btn-coral mt-3 flex w-full items-center justify-center gap-1.5 px-3 py-2 text-xs"
        >
          <LogOut size={13} />
          <span>Log out</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="clay-canvas flex min-h-screen text-[#352a24]">
      {/* Desktop Pastel Sage 3D Sidebar */}
      <aside className="no-print clay-sidebar hidden w-[256px] shrink-0 flex-col p-4 lg:flex lg:rounded-r-[32px]">
        {sidebarContent}
      </aside>

      {/* Mobile Drawer Backdrop */}
      {mobileNavOpen && (
        <div className="no-print fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-[#2c241f]/40 backdrop-blur-[2px]"
            onClick={() => setMobileNavOpen(false)}
          />
          <aside className="clay-sidebar relative z-10 flex w-[264px] flex-col rounded-r-[28px] p-4 anim-pop-3d">
            <button
              onClick={() => setMobileNavOpen(false)}
              className="absolute top-3 right-3 grid h-8 w-8 place-items-center rounded-full bg-white/70 text-[#352a24] shadow-sm"
              aria-label="Close navigation"
            >
              <X size={16} />
            </button>
            {sidebarContent}
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="min-w-0 flex-1 flex flex-col">
        {/* Compact Responsive Top Strip for Mobile Menu */}
        <header className="no-print flex h-14 items-center justify-between px-5 lg:hidden">
          <button
            onClick={() => setMobileNavOpen(true)}
            className="clay-pill-badge flex items-center gap-2 px-3 py-1.5 text-xs font-bold text-[#352a24]"
          >
            <Menu size={16} />
            <span>Rajasthan eMitra</span>
          </button>
          <span className="clay-pill-badge hindi px-3 py-1 text-xs font-semibold text-[#5a4a40]">
            {me.shopName}
          </span>
        </header>

        <main className="flex-1 px-4 py-4 sm:px-7 sm:py-6">{children}</main>
      </div>
    </div>
  );
}
