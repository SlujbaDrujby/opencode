import { readFileSync } from "node:fs";
const env = {};
for (const line of readFileSync(".env", "utf8").split("\n")) {
  const m = line.trim().match(/^([A-Z0-9_]+)=(.*)$/);
  if (m) env[m[1]] = m[2].replace(/^"|"$/g, "");
}
const key = env.GEMINI_API_KEY;
const models = [
  "gemini-3.6-flash",
  "gemini-3.7-flash",
  "gemini-3.8-flash",
  "gemini-3.5-flash",
  "gemini-2.5-flash-lite",
  "gemini-3.1-flash-lite",
  "gemini-3.5-flash-lite",
  "gemini-flash-lite-latest",
  "gemini-flash-latest",
];
for (const model of models) {
  const t0 = Date.now();
  try {
    const res = await fetch(
      "https://generativelanguage.googleapis.com/v1beta/openai/chat/completions",
      {
        method: "POST",
        headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
        body: JSON.stringify({
          model,
          temperature: 0,
          max_tokens: 8,
          messages: [{ role: "user", content: "Say OK" }],
        }),
        signal: AbortSignal.timeout(40000),
      },
    );
    const ms = Date.now() - t0;
    const body = await res.text().catch(() => "");
    const m = (body.match(/"message"\s*:\s*"[^"]*"/) ?? [])[0] ?? body.slice(0, 90);
    console.log(`${model}\tHTTP ${res.status}\t${ms}ms\t${m}`);
  } catch (e) {
    console.log(`${model}\tERR\t${String(e.message).slice(0, 80)}`);
  }
}
process.exit(0);