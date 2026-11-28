import { db } from "@/db";
import { auditTable } from "@/db/schema";

/** Fire-and-forget audit logging. Never contains personal data (no values, no names beyond ids). */
export async function logAudit(
  action: string,
  opts: { actorType?: string; actorId?: string; ip?: string; meta?: Record<string, any> } = {},
) {
  try {
    await db.insert(auditTable).values({
      actorType: opts.actorType ?? "system",
      actorId: opts.actorId ?? null,
      action,
      meta: opts.meta ?? null,
      ip: opts.ip ?? null,
    });
  } catch {
    // audit failure must never break the request
  }
}
