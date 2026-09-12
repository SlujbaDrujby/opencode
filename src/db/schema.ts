import {
  boolean,
  index,
  integer,
  pgTable,
  text,
  timestamp,
  uniqueIndex,
} from "drizzle-orm/pg-core";
import { randomUUID } from "node:crypto";

export const user = pgTable(
  "user",
  {
    id: text("id")
      .primaryKey()
      .$defaultFn(() => randomUUID()),
    name: text("name").notNull(),
    email: text("email").notNull(),
    emailVerified: boolean("email_verified").notNull().default(false),
    image: text("image"),
    role: text("role").notNull().default("user"),
    createdAt: timestamp("created_at").notNull().defaultNow(),
    updatedAt: timestamp("updated_at").notNull().defaultNow(),
  },
  (t) => [uniqueIndex("user_email_idx").on(t.email)],
);

export const session = pgTable(
  "session",
  {
    id: text("id")
      .primaryKey()
      .$defaultFn(() => randomUUID()),
    expiresAt: timestamp("expires_at").notNull(),
    token: text("token").notNull(),
    ipAddress: text("ip_address"),
    userAgent: text("user_agent"),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    createdAt: timestamp("created_at").notNull().defaultNow(),
    updatedAt: timestamp("updated_at").notNull().defaultNow(),
  },
  (t) => [
    uniqueIndex("session_token_idx").on(t.token),
    index("session_user_idx").on(t.userId),
  ],
);

export const account = pgTable(
  "account",
  {
    id: text("id")
      .primaryKey()
      .$defaultFn(() => randomUUID()),
    accountId: text("account_id").notNull(),
    providerId: text("provider_id").notNull(),
    issuer: text("issuer").notNull(),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    accessToken: text("access_token"),
    refreshToken: text("refresh_token"),
    idToken: text("id_token"),
    accessTokenExpiresAt: timestamp("access_token_expires_at"),
    refreshTokenExpiresAt: timestamp("refresh_token_expires_at"),
    scope: text("scope"),
    password: text("password"),
    createdAt: timestamp("created_at").notNull().defaultNow(),
    updatedAt: timestamp("updated_at").notNull().defaultNow(),
  },
  (t) => [index("account_user_idx").on(t.userId)],
);

export const verification = pgTable(
  "verification",
  {
    id: text("id")
      .primaryKey()
      .$defaultFn(() => randomUUID()),
    identifier: text("identifier").notNull(),
    value: text("value").notNull(),
    expiresAt: timestamp("expires_at").notNull(),
    createdAt: timestamp("created_at").notNull().defaultNow(),
    updatedAt: timestamp("updated_at").notNull().defaultNow(),
  },
  (t) => [index("verification_identifier_idx").on(t.identifier)],
);

export const documents = pgTable(
  "documents",
  {
    id: text("id")
      .primaryKey()
      .$defaultFn(() => randomUUID()),
    slug: text("slug").notNull(),
    title: text("title").notNull(),
    type: text("type").notNull(),
    jurisdiction: text("jurisdiction").notNull(),
    region: text("region"),
    authority: text("authority").notNull(),
    effective_date: timestamp("effective_date"),
    status: text("status").notNull().default("published"),
    content_md: text("content_md").notNull(),
    official_url: text("official_url"),
    official_hash: text("official_hash"),
    last_verified_at: timestamp("last_verified_at"),
    created_at: timestamp("created_at").notNull().defaultNow(),
    updated_at: timestamp("updated_at").notNull().defaultNow(),
  },
  (t) => [
    uniqueIndex("documents_slug_idx").on(t.slug),
    index("documents_type_idx").on(t.type),
    index("documents_status_idx").on(t.status),
  ],
);

export const translations = pgTable(
  "translations",
  {
    id: text("id")
      .primaryKey()
      .$defaultFn(() => randomUUID()),
    document_id: text("document_id")
      .notNull()
      .references(() => documents.id, { onDelete: "cascade" }),
    lang: text("lang").notNull(),
    title: text("title").notNull(),
    content_md: text("content_md").notNull(),
    status: text("status").notNull().default("ai_draft"),
    ai_model: text("ai_model"),
    ai_prompt_version: text("ai_prompt_version"),
    reviewed_by: text("reviewed_by"),
    reviewed_at: timestamp("reviewed_at"),
    created_at: timestamp("created_at").notNull().defaultNow(),
    updated_at: timestamp("updated_at").notNull().defaultNow(),
  },
  (t) => [
    uniqueIndex("translations_doc_lang_idx").on(t.document_id, t.lang),
    index("translations_status_idx").on(t.status),
  ],
);

export const documentVersions = pgTable(
  "document_versions",
  {
    id: text("id")
      .primaryKey()
      .$defaultFn(() => randomUUID()),
    document_id: text("document_id")
      .notNull()
      .references(() => documents.id, { onDelete: "cascade" }),
    version: integer("version").notNull(),
    content_md: text("content_md").notNull(),
    created_at: timestamp("created_at").notNull().defaultNow(),
  },
  (t) => [uniqueIndex("doc_versions_idx").on(t.document_id, t.version)],
);

export const changelog = pgTable(
  "changelog",
  {
    id: text("id")
      .primaryKey()
      .$defaultFn(() => randomUUID()),
    document_id: text("document_id")
      .notNull()
      .references(() => documents.id, { onDelete: "cascade" }),
    event: text("event").notNull(),
    locale: text("locale").notNull().default("fr"),
    created_at: timestamp("created_at").notNull().defaultNow(),
  },
  (t) => [index("changelog_created_idx").on(t.created_at)],
);

export const files = pgTable(
  "files",
  {
    id: text("id")
      .primaryKey()
      .$defaultFn(() => randomUUID()),
    document_id: text("document_id")
      .notNull()
      .references(() => documents.id, { onDelete: "cascade" }),
    bucket: text("bucket").notNull(),
    key: text("key").notNull(),
    size: integer("size").notNull(),
    mime: text("mime").notNull(),
    sha256: text("sha256").notNull(),
    created_at: timestamp("created_at").notNull().defaultNow(),
  },
  (t) => [uniqueIndex("files_key_idx").on(t.bucket, t.key)],
);

export const forumCategories = pgTable(
  "forum_categories",
  {
    id: text("id")
      .primaryKey()
      .$defaultFn(() => randomUUID()),
    slug: text("slug").notNull(),
    position: integer("position").notNull().default(0),
    created_at: timestamp("created_at").notNull().defaultNow(),
  },
  (t) => [uniqueIndex("forum_categories_slug_idx").on(t.slug)],
);

export const forumThreads = pgTable(
  "forum_threads",
  {
    id: text("id")
      .primaryKey()
      .$defaultFn(() => randomUUID()),
    category_id: text("category_id")
      .notNull()
      .references(() => forumCategories.id, { onDelete: "cascade" }),
    author_id: text("author_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    title: text("title").notNull(),
    lang: text("lang").notNull().default("fr"),
    pinned: boolean("pinned").notNull().default(false),
    locked: boolean("locked").notNull().default(false),
    post_count: integer("post_count").notNull().default(0),
    last_post_at: timestamp("last_post_at"),
    created_at: timestamp("created_at").notNull().defaultNow(),
    updated_at: timestamp("updated_at").notNull().defaultNow(),
  },
  (t) => [
    index("forum_threads_category_idx").on(t.category_id),
    index("forum_threads_author_idx").on(t.author_id),
  ],
);

export const forumPosts = pgTable(
  "forum_posts",
  {
    id: text("id")
      .primaryKey()
      .$defaultFn(() => randomUUID()),
    thread_id: text("thread_id")
      .notNull()
      .references(() => forumThreads.id, { onDelete: "cascade" }),
    author_id: text("author_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    body_md: text("body_md").notNull(),
    lang: text("lang").notNull().default("fr"),
    status: text("status").notNull().default("published"),
    created_at: timestamp("created_at").notNull().defaultNow(),
    updated_at: timestamp("updated_at").notNull().defaultNow(),
  },
  (t) => [
    index("forum_posts_thread_idx").on(t.thread_id, t.created_at),
    index("forum_posts_author_idx").on(t.author_id),
  ],
);

export const forumTranslations = pgTable(
  "forum_translations",
  {
    id: text("id")
      .primaryKey()
      .$defaultFn(() => randomUUID()),
    entity_type: text("entity_type").notNull(),
    entity_id: text("entity_id").notNull(),
    lang: text("lang").notNull(),
    content: text("content").notNull(),
    ai_model: text("ai_model"),
    created_at: timestamp("created_at").notNull().defaultNow(),
  },
  (t) => [
    uniqueIndex("forum_translations_target_idx").on(
      t.entity_type,
      t.entity_id,
      t.lang,
    ),
  ],
);

export const i18nOverrides = pgTable(
  "i18n_overrides",
  {
    id: text("id")
      .primaryKey()
      .$defaultFn(() => randomUUID()),
    locale: text("locale").notNull(),
    key: text("key").notNull(),
    value: text("value").notNull(),
    updatedBy: text("updated_by"),
    updatedAt: timestamp("updated_at").notNull().defaultNow(),
  },
  (t) => [uniqueIndex("i18n_override_locale_key_idx").on(t.locale, t.key)],
);

export const translationSegments = pgTable(
  "translation_segments",
  {
    id: text("id")
      .primaryKey()
      .$defaultFn(() => randomUUID()),
    document_id: text("document_id")
      .notNull()
      .references(() => documents.id, { onDelete: "cascade" }),
    seq: integer("seq").notNull(),
    lang: text("lang").notNull(),
    kind: text("kind").notNull(),
    fr_text: text("fr_text").notNull(),
    fr_hash: text("fr_hash").notNull(),
    text: text("text"),
    status: text("status").notNull().default("missing"),
    ai_model: text("ai_model"),
    qa_issues: text("qa_issues"),
    updated_at: timestamp("updated_at").notNull().defaultNow(),
  },
  (t) => [
    uniqueIndex("translation_segments_doc_seq_lang_idx").on(
      t.document_id,
      t.seq,
      t.lang,
    ),
    index("translation_segments_status_idx").on(t.status),
  ],
);
