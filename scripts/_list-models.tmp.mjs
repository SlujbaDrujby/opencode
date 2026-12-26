import { readFileSync } from "node:fs";
const env = {};
for (const line of readFileSync(".env", "utf8").split("\n")) {
  const m = line.trim().match(/^([A-Z0-9_]+)=(.*)$/);
  if (m) env[m[1]] = m[2].replace(/^"|"$/g, "");
}
const key = env.GEMINI_API_KEY;
const res = await fetch(
  `https://generativelanguage.googleapis.com/v1beta/models?key=${key}`,
  { signal: AbortSignal.timeout(30000) },
);
const data = await res.json();
if (!data.models) {
  console.log("ERR", res.status, JSON.stringify(data).slice(0, 300));
  process.exit(1);
}
for (const m of data.models) {
  const methods = m.supportedGenerationMethods ?? [];
  if (!methods.includes("generateContent")) continue;
  console.log(`${m.name}\t${(m.displayName ?? "").trim()}`);
}
process.exit(0);