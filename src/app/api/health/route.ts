import { db } from "@/db";
import { sql } from "drizzle-orm";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    await db.execute(sql`select 1`);
    return Response.json({ ok: true, env: { dburl: !!process.env.DATABASE_URL, sess: !!process.env.SESSION_SECRET, datakey: !!process.env.DATA_ENCRYPTION_KEY } });
  } catch {
    return Response.json({ ok: false }, { status: 500 });
  }
}
