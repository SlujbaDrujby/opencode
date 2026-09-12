import { spawnSync } from "node:child_process";
import { cpSync, existsSync, rmSync, mkdtempSync, statSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const server = "oci-a1";
const remoteDir = "/home/ubuntu/ef-site-app";
const keepBackups = 3;

const noBuild = process.argv.includes("--no-build");

function run(cmd, args, opts = {}) {
  const r = spawnSync(cmd, args, { stdio: "inherit", cwd: root, ...opts });
  if (r.status !== 0) {
    console.error(`\nFAILED: ${cmd} ${args.join(" ")}`);
    process.exit(r.status ?? 1);
  }
}

function ssh(script) {
  run("ssh", ["-o", "BatchMode=yes", server, script]);
}

if (!noBuild) {
  console.log("==> build");
  run("node", [join("node_modules", "next", "dist", "bin", "next"), "build"]);
}

const standalone = join(root, ".next", "standalone");
if (!existsSync(join(standalone, "server.js"))) {
  console.error(".next/standalone/server.js not found — build first");
  process.exit(1);
}

console.log("==> staging");
const stage = mkdtempSync(join(tmpdir(), "ef-deploy-"));
cpSync(standalone, stage, { recursive: true });
cpSync(join(root, ".next", "static"), join(stage, ".next", "static"), { recursive: true });
cpSync(join(root, "public"), join(stage, "public"), { recursive: true });
if (existsSync(join(root, "data", "translations"))) {
  cpSync(join(root, "data", "translations"), join(stage, "data", "translations"), { recursive: true });
}

for (const f of ["server.js", join(".next", "static"), "public", join("data", "documents")]) {
  if (!existsSync(join(stage, f))) {
    console.error(`staging incomplete: missing ${f}`);
    process.exit(1);
  }
}

const stamp = new Date().toISOString().replace(/[-:T]/g, "").slice(0, 15);
const archive = join(tmpdir(), `ef-deploy-${stamp}.tar.gz`);

console.log("==> packing");
run("tar", ["-czf", archive, "-C", stage, "."]);
rmSync(stage, { recursive: true, force: true });
console.log(`    ${(statSync(archive).size / 1048576).toFixed(1)} MB`);

console.log("==> upload");
run("scp", ["-o", "BatchMode=yes", archive, `${server}:/tmp/ef-deploy.tar.gz`]);

console.log("==> remote install");
ssh(
  [
    `sudo mkdir -p /home/ubuntu/ef-site/data/translations /home/ubuntu/ef-site/data/documents`,
    `sudo cp -r ${remoteDir} ${remoteDir}.bak-${stamp}`,
    `sudo find ${remoteDir} -mindepth 1 -delete`,
    `sudo tar -xzf /tmp/ef-deploy.tar.gz -C ${remoteDir}`,
    "rm /tmp/ef-deploy.tar.gz",
    // Переводы и канонический FR живут на диске и монтируются volume'ами
    // из /home/ubuntu/ef-site/data/{translations,documents}.
    // Сеем их только при первом деплое (пустые каталоги): дальше админка правит
    // файлы прямо на сервере, и последующие заливки не должны затирать живые правки.
    // Фидатки с сервера обратно в репо — ручная операция (rsync/копипаст).
    `if [ -z "$(sudo ls -A /home/ubuntu/ef-site/data/translations)" ]; then sudo cp -r ${remoteDir}/data/translations/. /home/ubuntu/ef-site/data/translations/ 2>/dev/null || true; echo "seeded translations"; fi`,
    `if [ -z "$(sudo ls -A /home/ubuntu/ef-site/data/documents)" ]; then sudo cp -r ${remoteDir}/data/documents/. /home/ubuntu/ef-site/data/documents/ 2>/dev/null || true; echo "seeded documents"; fi`,
    `ls -1dt ${remoteDir}.bak-* | tail -n +${keepBackups + 1} | xargs -r sudo rm -rf`,
    "cd /home/ubuntu/ef-site && sudo docker compose restart app",
  ].join(" && "),
);

console.log("==> health check");
ssh(
  "sleep 6; curl -sf -o /dev/null http://localhost:80/ && echo DEPLOY OK || { echo HEALTH CHECK FAILED; exit 1; }",
);

console.log(`\nDeployed. Backup on server: ${remoteDir}.bak-${stamp}`);
