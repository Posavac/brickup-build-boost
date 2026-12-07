// Verdia Studio: mali server bez ovisnosti (Node 20+). Pokretanje: node --env-file=.env server.mjs
import http from "node:http";
import { readFile } from "node:fs/promises";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { SYSTEM_PROMPT } from "./rules.mjs";

const DIR = dirname(fileURLToPath(import.meta.url));
const env = process.env;
const CLAUDE_MODEL = env.CLAUDE_MODEL || "claude-sonnet-5-5";
const IMG_MODEL = env.GEMINI_IMAGE_MODEL || "gemini-2.5-flash-image";
const VEO_MODEL = env.VEO_MODEL || "veo-3.1-generate-preview";
const GEM = "https://generativelanguage.googleapis.com/v1beta";

const need = (k) => {
  if (!env[k]) throw new Error(`Nedostaje ${k} u studio/.env`);
  return env[k];
};

async function api(url, opts) {
  const r = await fetch(url, opts);
  const t = await r.text();
  if (!r.ok) throw new Error(`${r.status}: ${t.slice(0, 400)}`);
  return t ? JSON.parse(t) : {};
}

const gemHeaders = () => ({ "x-goog-api-key": need("GEMINI_API_KEY"), "content-type": "application/json" });

// 1) Claude: prompt + opis + hashtagovi
async function writeCopy({ service, format, topic }) {
  const fmt = format === "short" ? "short/story 9:16 (video)" : "post 4:5 (slika)";
  const data = await api("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: {
      "x-api-key": need("ANTHROPIC_API_KEY"),
      "anthropic-version": "2023-06-01",
      "content-type": "application/json",
    },
    body: JSON.stringify({
      model: CLAUDE_MODEL,
      max_tokens: 4000,
      system: SYSTEM_PROMPT,
      messages: [{ role: "user", content: `Usluga: ${service}\nFormat: ${fmt}\nTema: ${topic || "izaberi sam razumnu temu"}` }],
    }),
  });
  const text = data.content.map((c) => c.text || "").join("");
  const json = text.slice(text.indexOf("{"), text.lastIndexOf("}") + 1);
  return JSON.parse(json);
}

// 2a) Gemini slika (bez teksta)
async function makeImage({ prompt, aspect }) {
  const data = await api(`${GEM}/models/${IMG_MODEL}:generateContent`, {
    method: "POST",
    headers: gemHeaders(),
    body: JSON.stringify({
      contents: [{ role: "user", parts: [{ text: prompt }] }],
      generationConfig: { responseModalities: ["IMAGE"], imageConfig: { aspectRatio: aspect || "4:5" } },
    }),
  });
  return pickImage(data);
}

// 2b) Drugi korak: tekst na istu sliku (bez dijakritika)
async function addText({ image, mime, text }) {
  const ascii = text.normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/đ/g, "d").replace(/Đ/g, "D");
  const prompt = `Add the headline "${ascii}" spelled exactly as given, bold white sans-serif with a dark charcoal (#1D1F24) band and an orange (#F77F00) accent line, placed in the upper third but not in the top edge. Keep the photo, people, room and colors exactly the same. Change nothing else.`;
  const data = await api(`${GEM}/models/${IMG_MODEL}:generateContent`, {
    method: "POST",
    headers: gemHeaders(),
    body: JSON.stringify({
      contents: [{ role: "user", parts: [{ inlineData: { mimeType: mime, data: image } }, { text: prompt }] }],
      generationConfig: { responseModalities: ["IMAGE"] },
    }),
  });
  return pickImage(data);
}

function pickImage(data) {
  const parts = data.candidates?.[0]?.content?.parts || [];
  const img = parts.find((p) => p.inlineData);
  if (!img) throw new Error("Gemini nije vratio sliku: " + JSON.stringify(data).slice(0, 300));
  return { image: img.inlineData.data, mime: img.inlineData.mimeType || "image/png" };
}

// 3) Veo video (dugotrajna operacija)
async function startVideo({ prompt }) {
  const op = await api(`${GEM}/models/${VEO_MODEL}:predictLongRunning`, {
    method: "POST",
    headers: gemHeaders(),
    body: JSON.stringify({ instances: [{ prompt }], parameters: { aspectRatio: "9:16" } }),
  });
  return { op: op.name };
}

async function videoStatus(op) {
  if (!/^models\/[\w.-]+\/operations\/[\w-]+$/.test(op)) throw new Error("Neispravna operacija");
  const s = await api(`${GEM}/${op}`, { headers: gemHeaders() });
  if (s.error) throw new Error(s.error.message);
  if (!s.done) return { done: false };
  const uri = s.response?.generateVideoResponse?.generatedSamples?.[0]?.video?.uri;
  if (!uri) throw new Error("Veo nije vratio video (možda filtriran): " + JSON.stringify(s.response).slice(0, 300));
  return { done: true, url: "/api/video/file?u=" + encodeURIComponent(uri) };
}

async function proxyVideo(uri, res) {
  if (!uri.startsWith(GEM + "/files/") && !uri.startsWith("https://generativelanguage.googleapis.com/download/")) throw new Error("Neispravan URL");
  const r = await fetch(uri, { headers: { "x-goog-api-key": need("GEMINI_API_KEY") }, redirect: "follow" });
  if (!r.ok) throw new Error("Preuzimanje videa: " + r.status);
  res.writeHead(200, { "content-type": "video/mp4", "content-disposition": 'inline; filename="verdia-short.mp4"' });
  res.end(Buffer.from(await r.arrayBuffer()));
}

const body = (req) =>
  new Promise((ok, no) => {
    let b = "";
    req.on("data", (c) => (b += c));
    req.on("end", () => { try { ok(b ? JSON.parse(b) : {}); } catch (e) { no(e); } });
  });

const send = (res, code, obj) => {
  res.writeHead(code, { "content-type": "application/json" });
  res.end(JSON.stringify(obj));
};

const routes = {
  "POST /api/copy": (b) => writeCopy(b),
  "POST /api/image": (b) => makeImage(b),
  "POST /api/image/text": (b) => addText(b),
  "POST /api/video": (b) => startVideo(b),
  "POST /api/video/status": (b) => videoStatus(b.op),
};

http
  .createServer(async (req, res) => {
    const url = new URL(req.url, "http://x");
    try {
      if (req.method === "GET" && url.pathname === "/api/video/file") return await proxyVideo(url.searchParams.get("u") || "", res);
      const fn = routes[`${req.method} ${url.pathname}`];
      if (fn) return send(res, 200, await fn(await body(req)));
      if (req.method === "GET" && (url.pathname === "/" || url.pathname === "/index.html")) {
        res.writeHead(200, { "content-type": "text/html; charset=utf-8" });
        return res.end(await readFile(join(DIR, "public/index.html")));
      }
      send(res, 404, { error: "Nema" });
    } catch (e) {
      send(res, 500, { error: e.message });
    }
  })
  .listen(env.PORT || 5177, "127.0.0.1", () => console.log(`Verdia Studio: http://localhost:${env.PORT || 5177}`));
