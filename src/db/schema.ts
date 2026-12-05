import {
  pgTable,
  text,
  serial,
  integer,
  boolean,
  timestamp,
  jsonb,
  uniqueIndex,
  index,
} from "drizzle-orm/pg-core";
import { sql } from "drizzle-orm";

/* ---------- Operators (tenants) ---------- */
export const operatorsTable = pgTable("operators", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull(), // login
  phone: text("phone"),
  address: text("address"),
  gst: text("gst"),
  passwordHash: text("password_hash").notNull(),
  passwordEnc: text("password_enc"),
  mustChangePassword: boolean("must_change_password").notNull().default(true),
  isActive: boolean("is_active").notNull().default(true),
  failedAttempts: integer("failed_attempts").notNull().default(0),
  lockUntil: timestamp("lock_until", { withTimezone: true }),
  lastLoginAt: timestamp("last_login_at", { withTimezone: true }),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().default(sql`now()`),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().default(sql`now()`),
}, (t) => ({
  emailUnique: uniqueIndex("operators_email_unique").on(t.email),
}));

/* ---------- Super admins ---------- */
export const adminsTable = pgTable("admins", {
  id: text("id").primaryKey(),
  email: text("email").notNull(),
  passwordHash: text("password_hash").notNull(),
  mustChangePassword: boolean("must_change_password").notNull().default(true),
  lastLoginAt: timestamp("last_login_at", { withTimezone: true }),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().default(sql`now()`),
}, (t) => ({
  emailUnique: uniqueIndex("admins_email_unique").on(t.email),
}));

/* ---------- Form catalog ---------- */
export const formsTable = pgTable("forms", {
  id: text("id").primaryKey(),
  code: text("code").notNull(),           // e.g. "8-b"
  title: text("title").notNull(),
  titleHi: text("title_hi").notNull(),
  category: text("category").notNull(),
  categoryHi: text("category_hi").notNull(),
  published: boolean("published").notNull().default(false),  // visible as Fill online
  templateExists: boolean("template_exists").notNull().default(true),
  templatePdfBase64: text("template_pdf_base64"),
  pageCount: integer("page_count").notNull().default(1),
  fieldMap: jsonb("field_map").$type<any>(),
  sort: integer("sort").notNull().default(0),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().default(sql`now()`),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().default(sql`now()`),
}, (t) => ({
  codeUnique: uniqueIndex("forms_code_unique").on(t.code),
  categoryIdx: index("forms_category_idx").on(t.category),
}));

/* ---------- Submissions (saved forms) ---------- */
export const submissionsTable = pgTable("submissions", {
  id: text("id").primaryKey(),
  operatorId: text("operator_id").notNull(),
  formCode: text("form_code").notNull(),
  source: text("source").notNull().default("operator"), // 'operator' | 'customer'
  customerName: text("customer_name").notNull().default(""), // plain for list view
  mobileLast4: text("mobile_last4"),
  shareId: text("share_id"),
  clientPhone: text("client_phone"),
  clientMessage: text("client_message"),
  workStatus: text("work_status").notNull().default("pending"), // 'pending' | 'in_progress' | 'completed'
  paymentStatus: text("payment_status").notNull().default("unpaid"), // 'unpaid' | 'paid'
  paymentAmount: integer("payment_amount").notNull().default(0),
  paymentRef: text("payment_ref"),
  dataEnc: text("data_enc").notNull(),
  printedAt: timestamp("printed_at", { withTimezone: true }),
  submittedAt: timestamp("submitted_at", { withTimezone: true }).notNull().default(sql`now()`),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().default(sql`now()`),
}, (t) => ({
  operatorIdx: index("submissions_operator_idx").on(t.operatorId),
  shareIdx: index("submissions_share_idx").on(t.shareId),
}));

/* ---------- WhatsApp share links ---------- */
export const sharesTable = pgTable("shares", {
  id: text("id").primaryKey(),
  operatorId: text("operator_id").notNull(),
  formCode: text("form_code").notNull(),
  tokenHash: text("token_hash").notNull(),
  tokenEnc: text("token_enc"),
  customerName: text("customer_name"),
  customerPhoneEnc: text("customer_phone_enc"),
  price: integer("price").notNull().default(50),
  multiUse: boolean("multi_use").notNull().default(true),
  note: text("note"),
  expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
  usedAt: timestamp("used_at", { withTimezone: true }),
  usedSubmissionId: text("used_submission_id"),
  revokedAt: timestamp("revoked_at", { withTimezone: true }),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().default(sql`now()`),
}, (t) => ({
  tokenUnique: uniqueIndex("shares_token_unique").on(t.tokenHash),
  operatorIdx: index("shares_operator_idx").on(t.operatorId),
}));

/* ---------- Support tickets ---------- */
export const ticketsTable = pgTable("tickets", {
  id: text("id").primaryKey(),
  operatorId: text("operator_id").notNull(),
  subject: text("subject").notNull(),
  message: text("message").notNull(),
  status: text("status").notNull().default("open"), // open | answered | closed
  reply: text("reply"),
  replyAt: timestamp("reply_at", { withTimezone: true }),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().default(sql`now()`),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().default(sql`now()`),
}, (t) => ({
  operatorIdx: index("tickets_operator_idx").on(t.operatorId),
}));

/* ---------- Sessions ---------- */
export const sessionsTable = pgTable("sessions", {
  id: text("id").primaryKey(),
  tokenHash: text("token_hash").notNull(),
  actorType: text("actor_type").notNull(), // 'admin' | 'operator'
  actorId: text("actor_id").notNull(),
  ip: text("ip"),
  expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().default(sql`now()`),
}, (t) => ({
  tokenUnique: uniqueIndex("sessions_token_unique").on(t.tokenHash),
}));

/* ---------- Audit log ---------- */
export const auditTable = pgTable("audit_log", {
  id: serial("id").primaryKey(),
  actorType: text("actor_type").notNull().default("system"), // admin | operator | public | system
  actorId: text("actor_id"),
  action: text("action").notNull(),
  meta: jsonb("meta").$type<Record<string, any>>(),
  ip: text("ip"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().default(sql`now()`),
}, (t) => ({
  actionIdx: index("audit_action_idx").on(t.action),
  createdIdx: index("audit_created_idx").on(t.createdAt),
}));

export const allTables = {
  operatorsTable,
  adminsTable,
  formsTable,
  submissionsTable,
  sharesTable,
  ticketsTable,
  sessionsTable,
  auditTable,
};
