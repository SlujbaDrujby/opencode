CREATE TABLE "translation_segments" (
	"id" text PRIMARY KEY NOT NULL DEFAULT gen_random_uuid(),
	"document_id" text NOT NULL,
	"seq" integer NOT NULL,
	"lang" text NOT NULL,
	"kind" text NOT NULL,
	"fr_text" text NOT NULL,
	"fr_hash" text NOT NULL,
	"text" text,
	"status" text DEFAULT 'missing' NOT NULL,
	"ai_model" text,
	"qa_issues" text,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "translation_segments" ADD CONSTRAINT "translation_segments_document_id_documents_id_fk" FOREIGN KEY ("document_id") REFERENCES "public"."documents"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "translation_segments_doc_seq_lang_idx" ON "translation_segments" USING btree ("document_id","seq","lang");--> statement-breakpoint
CREATE INDEX "translation_segments_status_idx" ON "translation_segments" USING btree ("status");