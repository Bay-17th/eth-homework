import { spawn } from "node:child_process";
import os from "node:os";
import process from "node:process";
import { setTimeout as delay } from "node:timers/promises";

const host = "127.0.0.1";
const port = process.env.HOME_MVP_TEST_PORT ?? "3100";
const baseUrl = `http://${host}:${port}`;
const startupTimeoutMs = 120_000;

function formatLogs(stdout, stderr) {
  const pieces = [];

  if (stdout.length > 0) {
    pieces.push(`stdout:\n${stdout.join("")}`);
  }

  if (stderr.length > 0) {
    pieces.push(`stderr:\n${stderr.join("")}`);
  }

  return pieces.join("\n---\n");
}

function collectStream(stream, bucket) {
  stream.on("data", (chunk) => {
    bucket.push(chunk.toString());
    const combined = bucket.join("");

    if (combined.length > 8000) {
      bucket.splice(0, bucket.length, combined.slice(-8000));
    }
  });
}

async function waitForServer(url, getExitCode) {
  const startedAt = Date.now();

  while (Date.now() - startedAt < startupTimeoutMs) {
    if (getExitCode() !== null) {
      throw new Error(`Next server exited early with code ${getExitCode()}.`);
    }

    try {
      const response = await fetch(url);
      if (response.ok) {
        return response;
      }
    } catch {
      // Server not ready yet.
    }

    await delay(1000);
  }

  throw new Error(`Timed out waiting for Next server at ${url}`);
}

function getAnchorHrefMatches(html) {
  return {
    arena: /<a[^>]+href="\/arena"/i.test(html),
    leaderboard: /<a[^>]+href="\/leaderboard"/i.test(html),
    matches: /<a[^>]+href="\/matches"/i.test(html),
    replay: /<a[^>]+href="\/match\//i.test(html),
  };
}

async function main() {
  const stdout = [];
  const stderr = [];
  const shell = process.env.SHELL ?? (os.platform() === "win32" ? "cmd.exe" : "/bin/zsh");
  const shellArgs = shell.endsWith("cmd.exe")
    ? ["/d", "/s", "/c", `set NEXT_TELEMETRY_DISABLED=1 && npm run dev -- --webpack --hostname ${host} --port ${port}`]
    : ["-lc", `NEXT_TELEMETRY_DISABLED=1 npm run dev -- --webpack --hostname ${host} --port ${port}`];

  const server = spawn(shell, shellArgs, {
    cwd: process.cwd(),
    env: process.env,
    stdio: ["ignore", "pipe", "pipe"],
  });

  collectStream(server.stdout, stdout);
  collectStream(server.stderr, stderr);

  let exitCode = null;
  server.on("exit", (code) => {
    exitCode = code;
  });

  try {
    const homeResponse = await waitForServer(baseUrl, () => exitCode);
    const homeHtml = await homeResponse.text();
    const anchorMatches = getAnchorHrefMatches(homeHtml);
    const checks = [
      {
        name: "home renders duel setup form controls",
        pass:
          /<form[\s>]/i.test(homeHtml) &&
          (homeHtml.match(/<select[\s>]/gi)?.length ?? 0) >= 3 &&
          (homeHtml.match(/<textarea[\s>]/gi)?.length ?? 0) >= 2,
      },
      {
        name: "home keeps visible skill preset list",
        pass: ["Fast Fix", "Test First", "Safe Patch"].every((label) => homeHtml.includes(label)),
      },
      {
        name: "home preserves the bilingual toggle",
        pass: homeHtml.includes("ENG") && homeHtml.includes("한글"),
      },
      {
        name: "home makes the duel builder the only primary CTA surface",
        pass: !anchorMatches.arena && !anchorMatches.replay,
      },
      {
        name: "home keeps only trimmed supporting navigation",
        pass: anchorMatches.matches && anchorMatches.leaderboard,
      },
      {
        name: "home removes the old marketing-heavy sections",
        pass: ["Featured duel", "Winner reveal", "Match flow", "Onchain boundary"].every((label) => !homeHtml.includes(label)),
      },
    ];

    const failedChecks = checks.filter((check) => !check.pass);

    for (const check of checks) {
      console.log(`${check.pass ? "PASS" : "FAIL"}: ${check.name}`);
    }

    if (failedChecks.length > 0) {
      throw new Error(`Home MVP assertions failed (${failedChecks.length} failing checks).`);
    }
  } catch (error) {
    const logTail = formatLogs(stdout, stderr);
    const extra = logTail ? `\n${logTail}` : "";
    throw new Error(`${error.message}${extra}`);
  } finally {
    if (exitCode === null) {
      server.kill("SIGTERM");
      await delay(1500);
    }

    if (exitCode === null) {
      server.kill("SIGKILL");
    }
  }
}

main().catch((error) => {
  console.error(error.message);
  process.exitCode = 1;
});
