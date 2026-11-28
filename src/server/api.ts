import { NextRequest, NextResponse } from "next/server";
import type { SessionActor } from "./session";
import { getSession, SESSION_COOKIE } from "./session";
import { checkCsrf, getClientIp } from "./csrf";

export function ok(data: any, init?: ResponseInit) {
  return NextResponse.json({ ok: true, data }, init);
}
export function fail(status: number, message: string, code?: string) {
  return NextResponse.json({ ok: false, error: message, code: code ?? "error" }, { status });
}

export function getIp(req: NextRequest): string {
  return getClientIp(req);
}

/** Read JSON body safely (≤ 512 kB). */
export async function readJson(req: NextRequest): Promise<any | null> {
  const len = Number(req.headers.get("content-length") || 0);
  if (len > 512 * 1024) return null;
  try {
    return await req.json();
  } catch {
    return null;
  }
}

/** CSRF check — for state-changing ops */
export function csrfGuardOk(req: NextRequest): { ok: boolean; reason?: string } {
  return checkCsrf(req);
}

/** Get actor; null if unauthenticated. */
export async function currentActor(req: NextRequest): Promise<SessionActor | null> {
  return getSession(req);
}

/** Set/clear session cookie helpers */
export function setSessionCookie(resp: NextResponse, raw: string, expiresAt: Date) {
  resp.cookies.set(SESSION_COOKIE, raw, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    expires: expiresAt,
    maxAge: Math.floor((expiresAt.getTime() - Date.now()) / 1000),
  });
}

export function clearSessionCookie(resp: NextResponse) {
  resp.cookies.set(SESSION_COOKIE, "", { httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", path: "/", maxAge: 0 });
}

/** Rate-limit helper factory */
export async function isPublicServerRequestRateLimited(req: NextRequest, key: string, limit: number, windowMs: number): Promise<boolean> {
  const { rateLimit, sweepRateLimits } = await import("./rate-limit");
  sweepRateLimits();
  const ip = getClientIp(req);
  const r = rateLimit({ key: `${key}:${ip}`, limit, windowMs });
  return !r.ok;
}

/** subscription display name for skeleton */
export type AuthContext = { actor: SessionActor };

export function pdfResponse(bytes: Buffer, filename?: string) {
  return new Response(bytes as unknown as BodyInit, {
    headers: {
      "Content-Type": "application/pdf",
      ...(filename ? { "Content-Disposition": `attachment; filename="${filename}"` } : {}),
      "Cache-Control": "no-store",
    },
  });
}
