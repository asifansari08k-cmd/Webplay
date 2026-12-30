import { rewrite } from "@vercel/functions";

const GH_REPO = process.env.GH_REPO || "asifansari08k-cmd/Webplay";
const GH_BRANCH = process.env.GH_BRANCH || "main";
const GH_TOKEN = process.env.GH_TOKEN || "";

let cachedUrl = "";
let cachedAt = 0;
const CACHE_TTL_MS = 5000;

async function getLiveTunnelUrl() {
  const now = Date.now();
  if (cachedUrl && now - cachedAt < CACHE_TTL_MS) {
    return cachedUrl;
  }

  const rawUrl = `https://raw.githubusercontent.com/${GH_REPO}/${GH_BRANCH}/tunnel.json?t=${Math.floor(now / 5000)}`;
  const headers = { "Cache-Control": "no-cache" };
  if (GH_TOKEN) {
    headers["Authorization"] = `Bearer ${GH_TOKEN}`;
  }

  try {
    const res = await fetch(rawUrl, { headers, cache: "no-store" });
    if (res.ok) {
      const data = await res.json();
      if (data && typeof data.url === "string" && data.url.startsWith("https://")) {
        cachedUrl = data.url.replace(/\/+$/, "");
        cachedAt = now;
        return cachedUrl;
      }
    }
  } catch (err) {
    console.error("[PROXY] Failed to fetch tunnel.json:", err);
  }
  return cachedUrl;
}

export default async function proxy(request) {
  const backend = await getLiveTunnelUrl();

  if (!backend) {
    return new Response(
      `<!doctype html><html><head><meta charset="utf-8"><meta http-equiv="refresh" content="5"><title>Starting...</title></head><body style="background:#0d0d12;color:#fff;font-family:sans-serif;display:grid;place-items:center;height:100vh;margin:0"><div style="text-align:center"><h2>Zubi Server Starting...</h2><p>Auto-retrying in 5 seconds.</p></div></body></html>`,
      {
        status: 503,
        headers: {
          "Content-Type": "text/html; charset=utf-8",
          "Cache-Control": "no-store",
        },
      }
    );
  }

  const incoming = new URL(request.url);
  const target = new URL(`${incoming.pathname}${incoming.search}`, backend);
  return rewrite(target);
}
