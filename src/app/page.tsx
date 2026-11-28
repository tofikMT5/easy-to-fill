import { redirect } from "next/navigation";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const { cookies } = await import("next/headers");
  const jar = await cookies();
  const raw = jar.get("et_session")?.value;

  if (raw) {
    const { sha256Hex } = await import("@/server/crypto");
    const { gt, and, eq } = await import("drizzle-orm");
    const { db } = await import("@/db");
    const { sessionsTable } = await import("@/db/schema");
    const rows = await db
      .select()
      .from(sessionsTable)
      .where(and(eq(sessionsTable.tokenHash, sha256Hex(raw)), gt(sessionsTable.expiresAt, new Date())))
      .limit(1);
    const s = rows[0];
    if (s) {
      if (s.actorType === "admin") redirect("/admin");
      redirect("/operator");
    }
  }
  redirect("/login");
}
