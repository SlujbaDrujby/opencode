import { execSync, spawn } from "node:child_process";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");

try {
  if (process.platform === "win32") {
    const stdout = execSync("netstat -ano | findstr :3000", { encoding: "utf8" });
    const lines = stdout.trim().split("\n");
    const pids = new Set();
    for (const line of lines) {
      const parts = line.trim().split(/\s+/);
      const pid = parts[parts.length - 1];
      if (pid && !isNaN(pid) && pid !== "0" && Number(pid) !== process.pid) {
        pids.add(pid);
      }
    }
    for (const pid of pids) {
      try {
        execSync(`taskkill /F /PID ${pid}`);
        console.log(`Killed previous process on port 3000 (PID: ${pid})`);
      } catch {}
    }
  } else {
    try {
      execSync("fuser -k 3000/tcp");
    } catch {}
  }
} catch {
  // nothing on port 3000
}

const nextBin = join(root, "node_modules", "next", "dist", "bin", "next");
const child = spawn(process.execPath, [nextBin, "dev"], {
  cwd: root,
  stdio: "inherit",
});

child.on("close", (code) => {
  process.exit(code ?? 0);
});
