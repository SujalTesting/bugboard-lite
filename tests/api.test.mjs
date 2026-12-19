import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import test from "node:test";

const base = "http://127.0.0.1:3000";

/** @type {import("node:child_process").ChildProcess | undefined} */
let server;

async function waitForHealth() {
  const deadline = Date.now() + 10_000;
  while (Date.now() < deadline) {
    if (server?.exitCode != null) {
      throw new Error(`server exited early with code ${server.exitCode}`);
    }
    try {
      const response = await fetch(`${base}/health`);
      if (response.ok) return;
    } catch {
      // Server is still starting.
    }
    await new Promise((resolve) => setTimeout(resolve, 100));
  }
  throw new Error("timed out waiting for dist/server.js");
}

test.before(async () => {
  server = spawn(process.execPath, ["dist/server.js"], {
    env: { ...process.env, PORT: "3000" },
    stdio: "ignore",
  });
  await waitForHealth();
});

test.after(() => {
  server?.kill();
});

test("GET /health returns 200 JSON", async () => {
  const response = await fetch(`${base}/health`);
  assert.equal(response.status, 200);
  assert.match(response.headers.get("content-type") ?? "", /application\/json/);
  const body = await response.json();
  assert.equal(body.status, "ok");
  assert.equal(body.service, "bugboard-lite");
});

test("GET /tasks returns 200 JSON", async () => {
  const response = await fetch(`${base}/tasks`);
  assert.equal(response.status, 200);
  assert.match(response.headers.get("content-type") ?? "", /application\/json/);
  const body = await response.json();
  assert.ok(Array.isArray(body));
  assert.equal(body[0]?.title, "Write the first bug report");
});

test("unknown route returns 404", async () => {
  const response = await fetch(`${base}/does-not-exist`);
  assert.equal(response.status, 404);
  assert.match(response.headers.get("content-type") ?? "", /application\/json/);
  const body = await response.json();
  assert.equal(body.error, "not_found");
});
