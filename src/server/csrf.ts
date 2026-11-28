import type { NextRequest } from "next/server";

/* ---------- CSRF + origin checks ----------
 * Sessions are HttpOnly + SameSite=Lax cookies; state-changing routes additionally
 * require X-Requested-With and a matching Origin (when provided).
 */
export function checkCsrf(req: NextRequest): { ok: boolean; reason?: string } {
  const xrw = req.headers.get("x-requested-with");
  if (xrw !== "XMLHttpRequest") return { ok: false, reason: "missing x-requested-with" };
  // Fetch same-origin only (support reverse-proxy x-forwarded-host).
  const allowedHosts = new Set(
    [req.headers.get("host"), req.headers.get("x-forwarded-host")]
      .filter(Boolean)
      .flatMap((h) => h!.split(",").map((s) => s.trim())),
  );
  const origin = req.headers.get("origin") ?? req.headers.get("referer");
  if (origin && allowedHosts.size > 0) {
    try {
      const o = new URL(origin);
      if (!allowedHosts.has(o.host)) return { ok: false, reason: "origin mismatch" };
    } catch {
      return { ok: false, reason: "origin unparseable" };
    }
  }
  return { ok: true };
}

/* ---------- IP extraction ---------- */
export function getClientIp(req: NextRequest): string {
  const fwd = req.headers.get("x-forwarded-for");
  if (fwd) return fwd.split(",")[0].trim();
  return req.headers.get("x-real-ip") || "unknown";
}
