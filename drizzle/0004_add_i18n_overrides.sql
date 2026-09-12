CREATE TABLE "i18n_overrides" (
	"id" text PRIMARY KEY NOT NULL,
	"locale" text NOT NULL,
	"key" text NOT NULL,
	"value" text NOT NULL,
	"updated_by" text,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX "i18n_override_locale_key_idx" ON "i18n_overrides" USING btree ("locale","key");