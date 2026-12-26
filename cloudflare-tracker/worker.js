/**
 * StreamBox Sponsor Impression / Complete / Click Tracker (Cloudflare Worker + KV)
 *
 * Endpoints:
 *   GET  /health  -> { "ok": true }
 *   POST /event   -> { "event": "impression"|"complete"|"click", "campaignId": "...", "platform": "mobile"|"tv" }
 *   GET  /stats   -> Authorization: Bearer <ADMIN_TOKEN>  (returns per-day, per-campaign totals)
 *
 * Deploy:
 *   1. npx wrangler kv namespace create AD_STATS   (paste id into wrangler.jsonc)
 *   2. npx wrangler secret put ADMIN_TOKEN         (choose a strong secret token)
 *   3. npx wrangler deploy
 */

const ALLOWED_EVENTS = new Set(["impression", "complete", "click"]);
const ALLOWED_PLATFORMS = new Set(["mobile", "tv"]);
const MAX_BODY_BYTES = 2048;

async function safeEqual(a, b) {
  if (typeof a !== "string" || typeof b !== "string") return false;
  const enc = new TextEncoder();
  const [ha, hb] = await Promise.all([
    crypto.subtle.digest("SHA-256", enc.encode(a)),
    crypto.subtle.digest("SHA-256", enc.encode(b)),
  ]);
  return crypto.subtle.timingSafeEqual(ha, hb);
}

function jsonResponse(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store",
    },
  });
}

function sanitizeId(raw) {
  if (typeof raw !== "string") return "";
  return raw.replace(/[^a-zA-Z0-9_-]/g, "").slice(0, 64);
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (request.method === "GET" && url.pathname === "/health") {
      return jsonResponse({ ok: true });
    }

    if (request.method === "POST" && url.pathname === "/event") {
      const contentLen = Number(request.headers.get("content-length") || "0");
      if (contentLen > MAX_BODY_BYTES) {
        return jsonResponse({ error: "Payload too large" }, 413);
      }

      const rawText = await request.text();
      if (rawText.length > MAX_BODY_BYTES) {
        return jsonResponse({ error: "Payload too large" }, 413);
      }

      let body;
      try {
        body = JSON.parse(rawText);
      } catch {
        return jsonResponse({ error: "Invalid JSON" }, 400);
      }

      const event = typeof body.event === "string" ? body.event : "";
      const campaignId = sanitizeId(body.campaignId);
      const platform = ALLOWED_PLATFORMS.has(body.platform) ? body.platform : "mobile";

      if (!ALLOWED_EVENTS.has(event) || !campaignId) {
        return jsonResponse({ error: "Invalid event or campaignId" }, 400);
      }

      const day = new Date().toISOString().slice(0, 10); // YYYY-MM-DD (UTC)
      const key = `stats:${day}:${campaignId}`;

      try {
        const current = (await env.AD_STATS.get(key, { type: "json" })) || {
          day,
          campaignId,
          impression: 0,
          complete: 0,
          click: 0,
          mobile: 0,
          tv: 0,
        };
        current[event] = (current[event] || 0) + 1;
        if (event === "impression") {
          current[platform] = (current[platform] || 0) + 1;
        }
        await env.AD_STATS.put(key, JSON.stringify(current));
        console.log(JSON.stringify({ level: "info", msg: "ad_event", event, campaignId, platform, day }));
        return new Response(null, { status: 204 });
      } catch (err) {
        console.error(JSON.stringify({ level: "error", msg: "kv_write_failed", error: String(err) }));
        return jsonResponse({ error: "Storage error" }, 500);
      }
    }

    if (request.method === "GET" && url.pathname === "/stats") {
      if (!env.ADMIN_TOKEN) {
        return jsonResponse({ error: "ADMIN_TOKEN secret not configured" }, 503);
      }
      const auth = request.headers.get("authorization") || "";
      const supplied = auth.startsWith("Bearer ") ? auth.slice(7).trim() : "";
      const ok = await safeEqual(supplied, env.ADMIN_TOKEN);
      if (!ok) {
        return jsonResponse({ error: "Unauthorized" }, 401);
      }

      try {
        const prefix = url.searchParams.get("day") ? `stats:${sanitizeId(url.searchParams.get("day"))}:` : "stats:";
        const listed = await env.AD_STATS.list({ prefix, limit: 200 });
        const rows = [];
        for (const k of listed.keys) {
          const val = await env.AD_STATS.get(k.name, { type: "json" });
          if (val) rows.push(val);
        }
        return jsonResponse({ count: rows.length, rows });
      } catch (err) {
        console.error(JSON.stringify({ level: "error", msg: "kv_read_failed", error: String(err) }));
        return jsonResponse({ error: "Storage error" }, 500);
      }
    }

    return jsonResponse({ error: "Not found" }, 404);
  },
};
