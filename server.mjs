// SignBridge Clinic — live server proxy (zero dependencies, Node 18+).
//
// The Sign-Speak secret key lives ONLY in this process's environment
// (SIGN_SPEAK_API_KEY). It is never sent to the browser, never logged,
// and never committed to the repo. Without the key the server still
// serves the page in demo mode.
//
// Run:  SIGN_SPEAK_API_KEY=... node server.mjs   (PORT optional, default 8787)
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";

const KEY = process.env.SIGN_SPEAK_API_KEY || "";
const API = "https://api.sign-speak.com";
const PORT = Number(process.env.PORT || 8787);
const MAX_CLIP_BYTES = 25 * 1024 * 1024;
const MAX_TEXT_CHARS = 500;

async function signSpeak(path, body, method = "POST") {
  const res = await fetch(API + path, {
    method,
    headers: { Authorization: `Bearer ${KEY}`, "Content-Type": "application/json" },
    body: method === "POST" ? JSON.stringify(body) : undefined,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok && res.status !== 202) {
    // Deliberately drop upstream detail: it must never reach the browser.
    throw Object.assign(new Error("sign-speak request failed"), { status: res.status });
  }
  return data;
}

// Translation/generation are background jobs: POST returns 202, then poll
// GET <path>/<id> until a terminal state (verified live 20–22 Dec 2026).
async function runJob(path, body) {
  let data = await signSpeak(path, body);
  const jobPath = data.id ? `${path}/${data.id}` : null;
  for (let i = 0; jobPath && i < 40; i++) {
    const state = String(data.status || "").toLowerCase();
    if (["completed", "complete", "done", "succeeded", "success"].includes(state)) break;
    if (["failed", "error", "cancelled"].includes(state)) {
      throw Object.assign(new Error("sign-speak job failed"), { status: 502 });
    }
    if (data.output?.url || data.output?.text || data.text) break;
    await new Promise(r => setTimeout(r, 3000));
    data = await signSpeak(jobPath, null, "GET");
  }
  return data;
}

const server = createServer(async (req, res) => {
  const send = (code, obj, type = "application/json") => {
    res.writeHead(code, {
      "Content-Type": type,
      "X-Content-Type-Options": "nosniff",
      "Referrer-Policy": "no-referrer",
      "Cache-Control": "no-store",
    });
    res.end(type === "application/json" ? JSON.stringify(obj) : obj);
  };
  try {
    const url = new URL(req.url, "http://localhost");
    if (url.pathname === "/" || url.pathname === "/index.html") {
      return send(200, await readFile(new URL("./index.html", import.meta.url), "utf8"),
        "text/html; charset=utf-8");
    }
    if (url.pathname === "/api/health") {
      return send(200, { ok: true, liveKey: Boolean(KEY), mode: KEY ? "live" : "demo" });
    }
    if (!KEY) return send(503, { error: "live API not configured; demo mode only" });

    const chunks = []; let size = 0;
    for await (const c of req) {
      size += c.length;
      if (size > MAX_CLIP_BYTES) return send(413, { error: "clip too large" });
      chunks.push(c);
    }
    const raw = Buffer.concat(chunks);

    if (url.pathname === "/api/recognize" && req.method === "POST") {
      if (!raw.length) return send(400, { error: "empty clip" });
      const mime = String(req.headers["x-mime-type"] || "video/webm").slice(0, 80);
      const data = await runJob("/v1/sign/translations", {
        model: "iris.5.view",
        input: { data: raw.toString("base64"), mime_type: mime },
      });
      const seg = (data.segments || data.output?.segments || [])[0] || {};
      return send(200, {
        text: data.text ?? data.output?.text ?? seg.text ?? seg.translation ?? "",
        confidence: data.confidence ?? seg.confidence ?? null,
        status: data.status ?? null,
      });
    }
    if (url.pathname === "/api/produce" && req.method === "POST") {
      const { text } = JSON.parse(raw.toString() || "{}");
      if (!text || typeof text !== "string") return send(400, { error: "text required" });
      const data = await runJob("/v1/sign/generations", {
        model: "slg.3.md",
        input: { text: text.slice(0, MAX_TEXT_CHARS) },
      });
      return send(200, {
        videoUrl: data.output?.url ?? null,
        durationSec: data.output?.duration_sec ?? null,
        status: data.status ?? null,
      });
    }
    return send(404, { error: "not found" });
  } catch (e) {
    return send(e.status || 502, { error: "live request failed" });
  }
});
server.listen(PORT, () =>
  console.log(`SignBridge Clinic on http://localhost:${PORT} (${KEY ? "live key set" : "demo only, no key"})`));
