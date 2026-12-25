import {
  pgTable,
  uuid,
  text,
  varchar,
  boolean,
  timestamp,
  jsonb,
  bigserial,
  integer,
  index,
  uniqueIndex,
  primaryKey,
} from "drizzle-orm/pg-core";

export const users = pgTable("users", {
  id: uuid("id").primaryKey().defaultRandom(),
  email: text("email").notNull().unique(),
  passwordHash: text("password_hash"),
  name: text("name").notNull(),
  googleId: text("google_id").unique(),
  plan: text("plan").notNull().default("free"),
  // "user" | "admin" — gates the /admin panel. ADMIN_EMAILS can also grant it.
  role: text("role").notNull().default("user"),
  // Null until the address is confirmed. Google sign-ups are verified on sight.
  emailVerifiedAt: timestamp("email_verified_at", { withTimezone: true }),
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});

// Single-use tokens for email verification and password reset.
//
// Only the SHA-256 hash is stored. A leaked backup then contains nothing that
// can be replayed against the app, the same reason passwords are hashed.
export const authTokens = pgTable(
  "auth_tokens",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    // "verify" | "reset"
    kind: text("kind").notNull(),
    tokenHash: text("token_hash").notNull(),
    expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
    usedAt: timestamp("used_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [
    uniqueIndex("auth_tokens_hash_idx").on(t.tokenHash),
    index("auth_tokens_user_kind_idx").on(t.userId, t.kind),
  ]
);

export const suites = pgTable(
  "suites",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    name: text("name").notNull(),
    kind: text("kind").notNull().default("restaurant"),
    settings: jsonb("settings").notNull().$type<Record<string, string>>(),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [index("suites_user_idx").on(t.userId)]
);

export const sessions = pgTable("sessions", {
  token: text("token").primaryKey(),
  userId: uuid("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});

export const qrCodes = pgTable(
  "qr_codes",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    code: varchar("code", { length: 16 }).notNull().unique(),
    name: text("name").notNull(),
    type: text("type").notNull(),
    payload: jsonb("payload").notNull().$type<Record<string, string>>(),
    // Resolved redirect target for dynamic types; empty string for static types
    // (wifi/vcard), whose payload is encoded directly into the QR image.
    destination: text("destination").notNull().default(""),
    isDynamic: boolean("is_dynamic").notNull().default(true),
    fgColor: text("fg_color").notNull().default("#111827"),
    bgColor: text("bg_color").notNull().default("#FFFFFF"),
    ecLevel: text("ec_level").notNull().default("M"),
    // Module style: square | rounded | dots | classy | classy-rounded | extra-rounded
    shape: text("shape").notNull().default("square"),
    logoUrl: text("logo_url"),
    // When set, the QR renders in halftone photo-blend mode.
    blendImageUrl: text("blend_image_url"),
    active: boolean("active").notNull().default(true),
    // Smart redirects: device targeting + day/time schedule (see lib/redirect-rules).
    redirectRules: jsonb("redirect_rules").$type<import("@/lib/redirect-rules").RedirectRules | null>(),
    suiteId: uuid("suite_id").references(() => suites.id, { onDelete: "set null" }),
    // Groups codes by client, branch or print job.
    label: text("label"),
    // Role within a suite: menu | table | feedback | review
    role: text("role"),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [
    index("qr_codes_user_idx").on(t.userId),
    index("qr_codes_user_label_idx").on(t.userId, t.label),
  ]
);

export const scans = pgTable(
  "scans",
  {
    id: bigserial("id", { mode: "number" }).primaryKey(),
    qrId: uuid("qr_id")
      .notNull()
      .references(() => qrCodes.id, { onDelete: "cascade" }),
    ts: timestamp("ts", { withTimezone: true }).notNull().defaultNow(),
    device: text("device"),
    os: text("os"),
    browser: text("browser"),
    country: text("country"),
    city: text("city"),
    referrer: text("referrer"),
    ipHash: text("ip_hash"),
  },
  (t) => [index("scans_qr_ts_idx").on(t.qrId, t.ts)]
);

export const feedback = pgTable(
  "feedback",
  {
    id: bigserial("id", { mode: "number" }).primaryKey(),
    qrId: uuid("qr_id")
      .notNull()
      .references(() => qrCodes.id, { onDelete: "cascade" }),
    rating: integer("rating").notNull(),
    comment: text("comment"),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    ipHash: text("ip_hash"),
  },
  (t) => [index("feedback_qr_idx").on(t.qrId, t.createdAt)]
);

// Provider plan/price objects, created lazily on first checkout and cached here
// so no manual dashboard setup is needed.
//
// `currency` is the scope the cached plan is priced in, and it is part of the
// primary key. Both current providers hold exactly one currency per plan object
// — Razorpay "INR", PayPal "USD" — so a second currency on either would mint its
// own row rather than modify an existing one.
export const billingPlans = pgTable(
  "billing_plans",
  {
    provider: text("provider").notNull(),
    tier: text("tier").notNull(),
    period: text("period").notNull(),
    currency: text("currency").notNull(),
    // Minor units. Part of the key: a provider plan holds one fixed price.
    amount: integer("amount").notNull().default(0),
    providerPlanId: text("provider_plan_id").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [
    primaryKey({
      name: "billing_plans_provider_tier_period_currency_amount_pk",
      columns: [t.provider, t.tier, t.period, t.currency, t.amount],
    }),
  ]
);

// Maps our users onto the provider's own customer records. Needed for hosted
// checkout (so repeat purchases reuse a customer) and for portal sessions.
export const billingCustomers = pgTable(
  "billing_customers",
  {
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    provider: text("provider").notNull(),
    providerCustomerId: text("provider_customer_id").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [
    primaryKey({ columns: [t.userId, t.provider] }),
    index("billing_customers_provider_idx").on(t.provider, t.providerCustomerId),
  ]
);

export const subscriptions = pgTable(
  "subscriptions",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    provider: text("provider").notNull().default("razorpay"),
    tier: text("tier").notNull(),
    period: text("period").notNull(),
    currency: text("currency").notNull().default("INR"),
    providerSubscriptionId: text("provider_subscription_id").notNull(),
    // What it charges each period, in minor units. Null on rows from before
    // this was recorded.
    amount: integer("amount"),
    // created → active → cancelling → cancelled | halted | past_due | paused
    status: text("status").notNull().default("created"),
    // Set when it begins later, once the old plan's paid time runs out.
    startsAt: timestamp("starts_at", { withTimezone: true }),
    currentPeriodEnd: timestamp("current_period_end", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [
    index("subscriptions_user_idx").on(t.userId),
    // Ids are only unique within a provider, not across them.
    uniqueIndex("subscriptions_provider_sub_idx").on(
      t.provider,
      t.providerSubscriptionId
    ),
  ]
);

// Bookkeeping for scripts/migrate.mjs — which SQL files this database has had
// applied. Declared here purely so `drizzle-kit push` recognises it as ours and
// doesn't offer to drop it as drift; the runner creates it on its own.
export const migrationsTable = pgTable("_migrations", {
  name: text("name").primaryKey(),
  appliedAt: timestamp("applied_at", { withTimezone: true }).notNull().defaultNow(),
});

// Providers retry webhooks, and a retry must not double-apply. Every delivery
// records its event id here first; a conflict means we've already handled it.
export const webhookEvents = pgTable(
  "webhook_events",
  {
    provider: text("provider").notNull(),
    eventId: text("event_id").notNull(),
    eventType: text("event_type").notNull(),
    receivedAt: timestamp("received_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [primaryKey({ columns: [t.provider, t.eventId] })]
);

export type User = typeof users.$inferSelect;
export type QrCode = typeof qrCodes.$inferSelect;
export type Scan = typeof scans.$inferSelect;
export type Suite = typeof suites.$inferSelect;
export type Feedback = typeof feedback.$inferSelect;
export type Subscription = typeof subscriptions.$inferSelect;
export type BillingCustomer = typeof billingCustomers.$inferSelect;
