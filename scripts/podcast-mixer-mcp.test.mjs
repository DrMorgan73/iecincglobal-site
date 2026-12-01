// MCP server test for the Podcast Mixer (scripts/podcast-mixer-mcp.mjs).
// Spawns the stdio MCP server in synthetic-device mode, performs the
// JSON-RPC handshake, lists tools, and drives the real mixer page
// through tools/call. All media is synthetic (oscillator mics, canvas
// cameras) — no real hardware.
// Run: node --test scripts/podcast-mixer-mcp.test.mjs
import { test } from "node:test";
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

function startServer() {
  const proc = spawn("node", [path.join(ROOT, "scripts", "podcast-mixer-mcp.mjs")], {
    cwd: ROOT,
    env: { ...process.env, MIXER_SYNTHETIC: "1" },
    stdio: ["pipe", "pipe", "pipe"],
  });
  let buffer = "";
  const waiters = new Map();
  proc.stdout.setEncoding("utf8");
  proc.stdout.on("data", (chunk) => {
    buffer += chunk;
    let idx;
    while ((idx = buffer.indexOf("\n")) >= 0) {
      const line = buffer.slice(0, idx).trim();
      buffer = buffer.slice(idx + 1);
      if (!line) continue;
      const msg = JSON.parse(line);
      if (msg.id !== undefined && waiters.has(msg.id)) {
        waiters.get(msg.id)(msg);
        waiters.delete(msg.id);
      }
    }
  });
  let nextId = 1;
  const rpc = (method, params) => new Promise((resolve, reject) => {
    const id = nextId++;
    const to = setTimeout(() => reject(new Error("timeout waiting for " + method)), 60000);
    waiters.set(id, (msg) => { clearTimeout(to); resolve(msg); });
    proc.stdin.write(JSON.stringify({ jsonrpc: "2.0", id, method, params }) + "\n");
  });
  const notify = (method, params) => proc.stdin.write(JSON.stringify({ jsonrpc: "2.0", method, params }) + "\n");
  return { proc, rpc, notify };
}

test("podcast-mixer MCP server: handshake, tools/list, tools/call drive the real mixer", async () => {
  const { proc, rpc, notify } = startServer();
  try {
    const init = await rpc("initialize", { protocolVersion: "2024-11-05", capabilities: {}, clientInfo: { name: "test", version: "0" } });
    assert.equal(init.result.serverInfo.name, "podcast-mixer");
    notify("notifications/initialized", {});

    const ping = await rpc("ping", {});
    assert.deepEqual(ping.result, {});

    const list = await rpc("tools/list", {});
    const tools = list.result.tools;
    assert.ok(tools.length >= 20, "expected 20+ tools, got " + tools.length);
    for (const t of tools) {
      assert.ok(t.name && t.description && t.inputSchema && t.inputSchema.type === "object", "tool shape: " + t.name);
    }
    const names = tools.map((t) => t.name);
    for (const must of ["get_state", "run_command", "magic_setup", "set_ducking", "export_take"]) {
      assert.ok(names.includes(must), "missing tool " + must);
    }

    const call = async (name, args) => {
      const res = await rpc("tools/call", { name, arguments: args });
      assert.ok(res.result && Array.isArray(res.result.content), "tools/call result shape for " + name);
      return JSON.parse(res.result.content[0].text);
    };

    const state0 = await call("get_state", {});
    assert.equal(state0.ok, true);
    assert.equal(state0.state.channels.length, 3);

    const muted = await call("run_command", { command: "mute host" });
    assert.equal(muted.ok, true);

    const state1 = await call("get_state", {});
    assert.equal(state1.state.channels[0].muted, true, "host muted via MCP run_command");

    const fader = await call("set_fader", { channel: "guest", db: -4 });
    assert.equal(fader.ok, true);
    const state2 = await call("get_state", {});
    assert.equal(state2.state.channels[1].faderDb, -4);

    const bad = await rpc("tools/call", { name: "no_such_tool", arguments: {} });
    assert.equal(bad.result.isError, true, "unknown tool reported as error");

    const unknown = await rpc("bogus/method", {});
    assert.equal(unknown.error.code, -32601);
  } finally {
    proc.stdin.end();
    proc.kill();
  }
});
