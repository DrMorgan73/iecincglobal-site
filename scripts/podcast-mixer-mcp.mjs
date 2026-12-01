#!/usr/bin/env node
/* Podcast Mixer — MCP server (stdio, JSON-RPC 2.0, newline-delimited).
 *
 * Exposes the Podcast Mixer's agent API (window.MixerAPI in
 * desk/podcast-mixer.html) as MCP tools so an external agent can drive
 * the mixer. Hand-rolled: no SDK dependency, $0.
 *
 * Usage:
 *   node scripts/podcast-mixer-mcp.mjs
 * Environment:
 *   MIXER_URL          Page to load (default: local file server on :8932)
 *   MIXER_SYNTHETIC=1  Inject synthetic mics/cameras (test mode, no hardware)
 *   MIXER_HEADLESS=0   Show the browser window (default headless)
 *
 * Protocol: initialize, notifications/initialized, ping, tools/list,
 * tools/call. One JSON-RPC message per line on stdin/stdout; all
 * diagnostics go to stderr.
 */
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { fileURLToPath } from "node:url";
import puppeteer from "puppeteer";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const log = (...a) => console.error("[mixer-mcp]", ...a);

/* ---- local static server (unless MIXER_URL is given) ---- */
let server = null;
async function startServer() {
  const file = path.join(ROOT, "desk", "podcast-mixer.html");
  server = http.createServer((req, res) => {
    if (req.url === "/" || req.url.startsWith("/desk/podcast-mixer.html")) {
      res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
      res.end(fs.readFileSync(file));
    } else {
      res.writeHead(404); res.end("not found");
    }
  });
  await new Promise((resolve, reject) => {
    server.once("error", (e) => reject(new Error("cannot listen on 127.0.0.1:8932 (" + e.message + ") — set MIXER_URL to an already-served mixer page instead")));
    server.listen(8932, "127.0.0.1", resolve);
  });
  return "http://127.0.0.1:8932/desk/podcast-mixer.html";
}

/* ---- synthetic devices (test mode) — same approach as the synthetic
   check: oscillator mics + canvas cameras, zero real hardware. ---- */
const SYNTHETIC_SCRIPT = `
(() => {
  const devices = [
    { deviceId: "synth-cam-a", kind: "videoinput", label: "Synthetic Cam A (red)", groupId: "g1" },
    { deviceId: "synth-cam-b", kind: "videoinput", label: "Synthetic Cam B (green)", groupId: "g2" },
    { deviceId: "synth-mic-1", kind: "audioinput", label: "Synthetic Mic 1 (300Hz)", groupId: "g3" },
    { deviceId: "synth-mic-2", kind: "audioinput", label: "Synthetic Mic 2 (520Hz)", groupId: "g4" },
  ];
  const md = navigator.mediaDevices;
  md.enumerateDevices = async () => devices;
  md.getUserMedia = async (c) => {
    if (c.video) {
      const cv = document.createElement("canvas"); cv.width = 1280; cv.height = 720;
      const x = cv.getContext("2d");
      const color = c.video.deviceId && c.video.deviceId.exact === "synth-cam-b" ? "#2a7" : "#c44";
      x.fillStyle = color; x.fillRect(0, 0, 1280, 720);
      return cv.captureStream(30);
    }
    const ac = new AudioContext();
    const dest = ac.createMediaStreamDestination();
    const osc = ac.createOscillator();
    osc.frequency.value = c.audio && c.audio.deviceId && c.audio.deviceId.exact === "synth-mic-2" ? 520 : 300;
    const g = ac.createGain(); g.gain.value = 0.2;
    osc.connect(g); g.connect(dest); osc.start();
    return dest.stream;
  };
})();
`;

/* ---- browser + page ---- */
let browser = null, page = null, pageReady = null;
async function ensurePage() {
  if (pageReady) return pageReady;
  pageReady = (async () => {
    const url = process.env.MIXER_URL || (await startServer());
    browser = await puppeteer.launch({
      headless: process.env.MIXER_HEADLESS !== "0",
      args: ["--no-sandbox", "--autoplay-policy=no-user-gesture-required"],
    });
    page = await browser.newPage();
    page.on("console", (m) => { if (m.type() === "error") log("page error:", m.text()); });
    if (process.env.MIXER_SYNTHETIC === "1") await page.evaluateOnNewDocument(SYNTHETIC_SCRIPT);
    await page.goto(url, { waitUntil: "networkidle2", timeout: 60000 });
    await page.waitForFunction(() => !!window.MixerAPI, { timeout: 30000 });
    log("mixer page ready:", url);
    return page;
  })();
  return pageReady;
}

async function listTools() {
  const p = await ensurePage();
  return p.evaluate(() => window.MixerAPI.listTools());
}
async function callTool(name, args) {
  const p = await ensurePage();
  return p.evaluate((n, a) => window.MixerAPI.callTool(n, a || {}), name, args || {});
}

/* ---- JSON-RPC over stdio ---- */
function send(obj) { process.stdout.write(JSON.stringify(obj) + "\n"); }
function result(id, r) { send({ jsonrpc: "2.0", id, result: r }); }
function error(id, code, message) { send({ jsonrpc: "2.0", id, error: { code, message } }); }

let buffer = "";
process.stdin.setEncoding("utf8");
process.stdin.on("data", (chunk) => {
  buffer += chunk;
  let idx;
  while ((idx = buffer.indexOf("\n")) >= 0) {
    const line = buffer.slice(0, idx).trim();
    buffer = buffer.slice(idx + 1);
    if (line) handle(line).catch((e) => log("handler error:", e && e.message));
  }
});
process.stdin.on("end", async () => {
  try { if (browser) await browser.close(); } catch {}
  try { if (server) server.close(); } catch {}
  process.exit(0);
});

async function handle(line) {
  let msg;
  try { msg = JSON.parse(line); } catch { return; }
  const { id, method, params } = msg;
  if (method === "initialize") {
    result(id, {
      protocolVersion: (params && params.protocolVersion) || "2024-11-05",
      capabilities: { tools: {} },
      serverInfo: { name: "podcast-mixer", version: "1.0.0" },
    });
  } else if (method === "notifications/initialized" || (method || "").startsWith("notifications/")) {
    /* notifications need no reply */
  } else if (method === "ping") {
    result(id, {});
  } else if (method === "tools/list") {
    try {
      const tools = await listTools();
      result(id, { tools });
    } catch (e) { error(id, -32000, "tools/list failed: " + (e && e.message)); }
  } else if (method === "tools/call") {
    const name = params && params.name;
    const args = (params && params.arguments) || {};
    try {
      const out = await callTool(name, args);
      result(id, {
        content: [{ type: "text", text: JSON.stringify(out, null, 2) }],
        isError: !!(out && out.ok === false),
      });
    } catch (e) {
      result(id, {
        content: [{ type: "text", text: "tool call failed: " + (e && e.message) }],
        isError: true,
      });
    }
  } else if (id !== undefined && id !== null) {
    error(id, -32601, "method not found: " + method);
  }
}

log("podcast-mixer MCP server ready (stdio). MIXER_SYNTHETIC=" + (process.env.MIXER_SYNTHETIC || "0"));
