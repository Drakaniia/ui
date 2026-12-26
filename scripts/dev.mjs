import { spawn } from "node:child_process";

const url = "http://localhost:3000/ui";
const isWin = process.platform === "win32";

const children = [
  spawn("bun", ["--filter", "web", "dev"], { stdio: "inherit", shell: isWin }),
  spawn("bun", ["--filter", "docs", "dev"], { stdio: "inherit", shell: isWin }),
];

let closed = false;
function stopAll() {
  if (closed) return;
  closed = true;
  for (const child of children) {
    if (!child.pid) continue;
    if (isWin) {
      spawn("taskkill", ["/pid", String(child.pid), "/t", "/f"], { stdio: "ignore" });
    } else {
      child.kill("SIGTERM");
    }
  }
}

process.on("SIGINT", () => {
  stopAll();
  process.exit(0);
});
process.on("SIGTERM", () => {
  stopAll();
  process.exit(0);
});

for (const child of children) {
  child.on("exit", (code) => {
    if (!closed) {
      stopAll();
      process.exit(code ?? 0);
    }
  });
}

function openBrowser(target) {
  if (isWin) {
    spawn("cmd", ["/c", "start", "", target], { stdio: "ignore", detached: true });
  } else if (process.platform === "darwin") {
    spawn("open", [target], { stdio: "ignore", detached: true });
  } else {
    spawn("xdg-open", [target], { stdio: "ignore", detached: true });
  }
}

const deadline = Date.now() + 60_000;
while (!closed && Date.now() < deadline) {
  try {
    const res = await fetch(url, { signal: AbortSignal.timeout(1000) });
    if (res.ok) {
      openBrowser(url);
      break;
    }
  } catch {
    // Servers still starting.
  }
  await new Promise((r) => setTimeout(r, 500));
}
