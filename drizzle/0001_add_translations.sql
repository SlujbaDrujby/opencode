CREATE TABLE "translations" (
	"id" text PRIMARY KEY NOT NULL,
	"document_id" text NOT NULL,
	"lang" text NOT NULL,
	"title" text NOT NULL,
	"content_md" text NOT NULL,
	"status" text DEFAULT 'ai_draft' NOT NULL,
	"ai_model" text,
	"ai_prompt_version" text,
	"reviewed_by" text,
	"reviewed_at" timestamp,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "translations" ADD CONSTRAINT "translations_document_id_documents_id_fk" FOREIGN KEY ("document_id") REFERENCES "public"."documents"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "translations_doc_lang_idx" ON "translations" USING btree ("document_id","lang");--> statement-breakpoint
CREATE INDEX "translations_status_idx" ON "translations" USING btree ("status");
