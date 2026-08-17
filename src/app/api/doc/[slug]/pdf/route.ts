import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { documents, files } from "@/db/schema";
import { streamObject } from "@/lib/minio";

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ slug: string }> },
) {
  const { slug } = await params;

  const doc = await db
    .select({ id: documents.id })
    .from(documents)
    .where(eq(documents.slug, slug))
    .limit(1);

  if (doc.length === 0) {
    return NextResponse.json({ error: "not_found" }, { status: 404 });
  }

  const file = await db
    .select({ bucket: files.bucket, key: files.key })
    .from(files)
    .where(eq(files.document_id, doc[0].id))
    .limit(1);

  if (file.length === 0) {
    return NextResponse.json({ error: "no_file" }, { status: 404 });
  }

  const obj = await streamObject(file[0].bucket, file[0].key);
  if (!obj) {
    return NextResponse.json({ error: "not_found" }, { status: 404 });
  }

  return new NextResponse(obj.stream as unknown as ReadableStream, {
    headers: {
      "Content-Type": obj.stat.contentType ?? "application/pdf",
      "Content-Length": String(obj.stat.size),
      "Content-Disposition": `inline; filename="${slug}.pdf"`,
    },
  });
}
