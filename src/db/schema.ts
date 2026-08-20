import {
  index,
  integer,
  pgTable,
  text,
  timestamp,
  uniqueIndex,
} from "drizzle-orm/pg-core";
import { randomUUID } from "node:crypto";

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
