import { Client } from "minio";

const endpoint = process.env.MINIO_ENDPOINT ?? "127.0.0.1";
const port = Number(process.env.MINIO_PORT ?? "9000");

export const minio = new Client({
  endPoint: endpoint,
  port,
  useSSL: process.env.MINIO_USE_SSL === "true",
  accessKey: process.env.MINIO_ROOT_USER ?? "",
  secretKey: process.env.MINIO_ROOT_PASSWORD ?? "",
});

export async function streamObject(
  bucket: string,
  key: string,
): Promise<{ stream: NodeJS.ReadableStream; stat: { size: number; contentType?: string } } | null> {
  try {
    const stat = await minio.statObject(bucket, key);
    const stream = await minio.getObject(bucket, key);
    return {
      stream,
      stat: { size: stat.size, contentType: stat.metaData?.["content-type"] },
    };
  } catch {
    return null;
  }
}
