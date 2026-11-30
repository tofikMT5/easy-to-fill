"use client";

import { useEffect, type ReactNode } from "react";
import { X } from "lucide-react";

export function Badge({ tone = "gray", children }: { tone?: "saffron" | "pine" | "gray" | "warn" | "err" | "info"; children: ReactNode }) {
  const cls =
    tone === "saffron" ? "badge-saffron" : tone === "pine" ? "badge-pine" : tone === "warn" ? "badge-warn" : tone === "err" ? "badge-err" : tone === "info" ? "badge-info" : "badge-gray";
  return <span className={`badge ${cls}`}>{children}</span>;
}

export function Button({
  children,
  onClick,
  variant = "primary",
  disabled,
  type = "button",
  className = "",
  title,
}: {
  children: ReactNode;
  onClick?: () => void;
  variant?: "primary" | "pine" | "ghost" | "danger" | "soft";
  disabled?: boolean;
  type?: "button" | "submit";
  className?: string;
  title?: string;
}) {
  return (
    <button type={type} onClick={onClick} disabled={disabled} title={title} className={`btn btn-${variant} ${className}`}>
      {children}
    </button>
  );
}

export function Modal({
  open,
  onClose,
  title,
  children,
  wide,
}: {
  open: boolean;
  onClose: () => void;
  title: ReactNode;
  children: ReactNode;
  wide?: boolean;
}) {
  useEffect(() => {
    if (!open) return;
    const h = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", h);
    return () => window.removeEventListener("keydown", h);
  }, [open, onClose]);

  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" role="dialog" aria-modal="true">
      <div className="absolute inset-0 bg-[#14201a]/60 backdrop-blur-[2px]" onClick={onClose} />
      <div className={`card relative z-10 w-full ${wide ? "max-w-4xl" : "max-w-lg"} max-h-[88vh] overflow-auto`}>
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-[color:var(--color-line)] bg-[color:var(--color-card)] px-5 py-3.5">
          <h3 className="text-[15px] font-bold text-[color:var(--color-ink)]">{title}</h3>
          <button onClick={onClose} className="rounded-md p-1 text-[color:var(--color-ink-mute)] hover:bg-[color:var(--color-cream)]" aria-label="Close">
            <X size={18} />
          </button>
        </div>
        <div className="p-5">{children}</div>
      </div>
    </div>
  );
}

export function Field({
  label,
  labelHi,
  children,
  required,
  error,
  hint,
}: {
  label: string;
  labelHi?: string;
  children: ReactNode;
  required?: boolean;
  error?: string;
  hint?: string;
}) {
  return (
    <div>
      <label className="label">
        {labelHi ? <span className="hindi text-[0.78rem]">{labelHi}</span> : <span>{label}</span>}
        {labelHi && <span className="ml-1.5 normal-case tracking-normal text-[color:var(--color-ink-mute)]">· {label}</span>}
        {required && <span className="ml-1 text-[color:var(--color-saffron-deep)]">*</span>}
      </label>
      {children}
      {hint && !error && <p className="mt-1 text-xs text-[color:var(--color-ink-mute)]">{hint}</p>}
      {error && <p className="mt-1 text-xs font-semibold text-[color:var(--color-error)]">{error}</p>}
    </div>
  );
}

export function EmptyState({ icon, title, sub, action }: { icon: ReactNode; title: string; sub?: string; action?: ReactNode }) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 py-16 text-center">
      <div className="grid h-14 w-14 place-items-center rounded-2xl bg-[color:var(--color-pine-soft)] text-[color:var(--color-pine)]">{icon}</div>
      <div>
        <p className="text-[15px] font-bold text-[color:var(--color-ink)]">{title}</p>
        {sub && <p className="mt-1 max-w-sm text-sm text-[color:var(--color-ink-mute)]">{sub}</p>}
      </div>
      {action}
    </div>
  );
}

export function Spinner({ label }: { label?: string }) {
  return (
    <div className="flex items-center justify-center gap-3 py-10 text-sm text-[color:var(--color-ink-mute)]">
      <span className="h-4 w-4 animate-spin rounded-full border-2 border-[color:var(--color-saffron)] border-t-transparent" />
      {label ?? "Loading…"}
    </div>
  );
}

export function StatCard({ label, value, icon, tone = "cream" }: { label: string; value: ReactNode; icon: ReactNode; tone?: "cream" | "saffron" | "pine" }) {
  const toneCls =
    tone === "saffron"
      ? "bg-[color:var(--color-saffron-soft)] text-[color:var(--color-saffron-deep)]"
      : tone === "pine"
        ? "bg-[color:var(--color-pine-soft)] text-[color:var(--color-pine)]"
        : "bg-[color:var(--color-cream)] text-[color:var(--color-ink-soft)]";
  return (
    <div className="card flex items-center gap-4 p-4">
      <div className={`grid h-11 w-11 shrink-0 place-items-center rounded-xl ${toneCls}`}>{icon}</div>
      <div className="min-w-0">
        <p className="truncate text-xs font-semibold uppercase tracking-wide text-[color:var(--color-ink-mute)]">{label}</p>
        <p className="text-xl font-bold leading-tight text-[color:var(--color-ink)]">{value}</p>
      </div>
    </div>
  );
}

export function Toast({ msg, onDone, kind = "success" }: { msg: string; onDone: () => void; kind?: "success" | "error" }) {
  useEffect(() => {
    const t = setTimeout(onDone, 3200);
    return () => clearTimeout(t);
  }, [onDone]);
  return (
    <div
      role="status"
      className={`no-print toast fixed bottom-5 right-5 z-[60] flex items-center gap-2 rounded-xl px-4 py-3 text-sm font-semibold text-white shadow-xl ${
        kind === "error" ? "bg-[#b91c1c]" : "bg-[color:var(--color-pine)]"
      }`}
    >
      {kind === "error" ? "⚠" : "✓"} {msg}
    </div>
  );
}
