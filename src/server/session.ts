import type { NextRequest } from "next/server";
import { eq, and, gt } from "drizzle-orm";
import { db } from "@/db";
import { sessionsTable, operatorsTable, adminsTable } from "@/db/schema";
import { newToken, sha256Hex } from "./crypto";

export const SESSION_COOKIE = "et_session";
export const SESSION_TTL_HOURS = 12;
export const SESSION_COOKIE_MAX_AGE = SESSION_TTL_HOURS * 3600;

export type SessionActor = { actorType: "admin" | "operator"; actorId: string };

export async function createSession(actorType: "admin" | "operator", actorId: string, ip?: string) {
  const raw = newToken(32);
  const tokenHash = sha256Hex(raw);
  const expiresAt = new Date(Date.now() + SESSION_TTL_HOURS * 3600 * 1000);
  const id = crypto.randomUUID?.() ?? `${Date.now()}-${Math.random().toString(36).slice(2)}`;
  await db.insert(sessionsTable).values({ id, tokenHash, actorType, actorId, ip, expiresAt });
  return { raw, expiresAt };
}

export async function revokeSessionsFor(actorType: "admin" | "operator", actorId: string) {
  await db.delete(sessionsTable).where(and(eq(sessionsTable.actorType, actorType), eq(sessionsTable.actorId, actorId)));
}

export async function revokeSessionByRawToken(raw: string) {
  await db.delete(sessionsTable).where(eq(sessionsTable.tokenHash, sha256Hex(raw)));
}

export async function getSession(req: NextRequest): Promise<SessionActor | null> {
  const raw = req.cookies.get(SESSION_COOKIE)?.value;
  if (!raw) return null;
  const tokenHash = sha256Hex(raw);
  const rows = await db
    .select()
    .from(sessionsTable)
    .where(and(eq(sessionsTable.tokenHash, tokenHash), gt(sessionsTable.expiresAt, new Date())))
    .limit(1);
  const row = rows[0];
  if (!row) return null;

  // Re-check that the actor still exists / is active
  if (row.actorType === "admin") {
    const adm = await db.select().from(adminsTable).where(eq(adminsTable.id, row.actorId)).limit(1);
    if (!adm[0]) return null;
  } else {
    const op = await db.select().from(operatorsTable).where(eq(operatorsTable.id, row.actorId)).limit(1);
    if (!op[0] || !op[0].isActive) return null;
  }
  return { actorType: row.actorType as "admin" | "operator", actorId: row.actorId };
}

/** Return the session if it matches the required role and the actor exists. */
export async function requireRole(req: NextRequest, role: "admin" | "operator"): Promise<
  | { ok: true; session: SessionActor }
  | { ok: false; reason: string }
> {
  const session = await getSession(req);
  if (!session) return { ok: false, reason: "unauthenticated" };
  if (session.actorType !== role) return { ok: false, reason: "forbidden" };
  return { ok: true, session };
}
