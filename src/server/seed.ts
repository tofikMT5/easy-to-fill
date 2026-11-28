import fs from "node:fs";
import path from "node:path";
import { createHash } from "node:crypto";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { formsTable, adminsTable, auditTable, operatorsTable } from "@/db/schema";
import { FORM_DEFS, buildPlacements } from "./catalog";
import { generateTemplatePdf } from "./template-gen";
import { DATA_DIR, TEMPLATES_DIR, defaultAdminEmail, ROOT } from "./config";
import { hashPassword, generateOneTimePassword, newToken } from "./crypto";
import type { Placement } from "./forms";
import { validateFieldMap } from "./forms";

async function ensureDataDir() {
  for (const d of [DATA_DIR, TEMPLATES_DIR]) {
    if (!fs.existsSync(d)) fs.mkdirSync(d, { recursive: true });
  }
}

async function seedForms() {
  let count = 0;
  for (const def of FORM_DEFS) {
    const placements: Placement[] = buildPlacements(def.fields, 40, 118);
    const validation = validateFieldMap({ version: 1, placements });
    if (!validation.ok || !validation.parsed) {
      console.warn(`[seed] ${def.code}: invalid generated map (${validation.errors.join("; ")}) — template will be generated but map left empty`);
    }
    const pdfBytes = await generateTemplatePdf(def, placements);
    const pdfPath = path.join(TEMPLATES_DIR, `${def.code}.pdf`);
    fs.writeFileSync(pdfPath, pdfBytes);

    const pageCount = 1;
    const values = {
      code: def.code,
      title: def.title,
      titleHi: def.titleHi,
      category: def.category,
      categoryHi: def.categoryHi,
      fillable: def.fillable,
      published: def.fillable && validation.ok,
      templateExists: true,
      pageCount,
      fieldMap: def.fillable && validation.parsed ? validation.parsed : null,
      sort: (def.categorySort ?? 99) * 100 + def.sort,
    };

    // upsert by code
    const existing = await db.select().from(formsTable).where(eq(formsTable.code, def.code)).limit(1);
    if (existing[0]) {
      await db.update(formsTable).set({ ...values, updatedAt: new Date() }).where(eq(formsTable.code, def.code));
    } else {
      await db.insert(formsTable).values({ id: createHash("sha256").update(def.code).digest("hex").slice(0, 24), ...values });
    }
    count++;
  }
  return count;
}

async function seedAdmin() {
  const email = defaultAdminEmail();
  const password = process.env.ADMIN_PASSWORD || "admin12345";
  const passwordHash = await hashPassword(password);
  const existing = await db.select().from(adminsTable).where(eq(adminsTable.email, email)).limit(1);
  if (existing[0]) {
    await db.update(adminsTable).set({ passwordHash, mustChangePassword: false }).where(eq(adminsTable.email, email));
    return { created: false, email, password };
  }
  await db.insert(adminsTable).values({
    id: `admin-${email}`,
    email,
    passwordHash,
    mustChangePassword: false,
  });

  const credPath = path.join(DATA_DIR, "ADMIN_CREDENTIALS.txt");
  const content = [
    "Easy to Fill — Super Admin credentials",
    "==========================================",
    `URL: ${process.env.APP_URL ?? "http://localhost:3000"}/login`,
    `Email: ${email}`,
    `Password: ${password}`,
    "",
    "Demo Operator credentials",
    "==========================================",
    "Email: sharma@kiosk.in",
    "Password: kiosk12345",
  ].join("\n");
  fs.writeFileSync(credPath, content, { mode: 0o600 });
  return { created: true, email, password, credPath };
}

async function seedOperator() {
  const email = "sharma@kiosk.in";
  const existing = await db.select().from(operatorsTable).where(eq(operatorsTable.email, email)).limit(1);
  const password = "kiosk12345";
  const passwordHash = await hashPassword(password);
  if (existing[0]) {
    await db.update(operatorsTable).set({ passwordHash, mustChangePassword: false, isActive: true }).where(eq(operatorsTable.email, email));
    return { created: false, email };
  }
  await db.insert(operatorsTable).values({
    id: "op-sharma-kiosk",
    name: "Sharma e-Mitra Kiosk",
    email,
    phone: "9876543210",
    address: "Shop 12, Collectorate Circle, Jaipur, Rajasthan",
    passwordHash,
    mustChangePassword: false,
    isActive: true,
  });
  return { created: true, email, password };
}

async function main() {
  console.log("[seed] starting...");
  await ensureDataDir();
  const formCount = await seedForms();
  console.log(`[seed] ${formCount} forms seeded (templates generated)`);

  const admin = await seedAdmin();
  if (admin.created) {
    console.log(`[seed] super admin created: ${admin.email}`);
    console.log(`[seed] credentials written to ${admin.credPath}`);
  } else {
    console.log(`[seed] super admin updated/verified: ${admin.email}`);
  }

  const op = await seedOperator();
  if (op.created) {
    console.log(`[seed] demo operator created: ${op.email}`);
  } else {
    console.log(`[seed] demo operator updated/verified: ${op.email}`);
  }

  await db.insert(auditTable).values({
    actorType: "system",
    actorId: null,
    action: "seed.completed",
    meta: { forms: formCount, templates: formCount },
  }).catch((e) => console.warn("[seed] audit insert failed:", e.message));

  console.log("[seed] done.");
  process.exit(0);
}

main().catch((err) => {
  console.error("[seed] FAILED:", err);
  process.exit(1);
});
