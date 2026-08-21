import { cpSync, existsSync, mkdirSync } from "node:fs";
import { spawn } from "node:child_process";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const standalone = join(root, ".next", "standalone");

if (!existsSync(join(standalone, "server.js"))) {
  console.error(".next/standalone/server.js not found — run `npm run build` first");
  process.exit(1);
}

const staticDir = join(standalone, ".next", "static");
mkdirSync(dirname(staticDir), { recursive: true });
if (!existsSync(staticDir)) cpSync(join(root, ".next", "static"), staticDir, { recursive: true });
if (!existsSync(join(standalone, "public"))) cpSync(join(root, "public"), join(standalone, "public"), { recursive: true });
if (!existsSync(join(standalone, "data"))) cpSync(join(root, "data"), join(standalone, "data"), { recursive: true });

const server = spawn(process.execPath, [join(standalone, "server.js")], {
  cwd: standalone,
  env: { ...process.env, NODE_ENV: "production", HOSTNAME: process.env.HOSTNAME ?? "0.0.0.0" },
  stdio: "inherit",
});

server.on("exit", (code) => process.exit(code ?? 1));