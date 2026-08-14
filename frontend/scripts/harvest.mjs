#!/usr/bin/env node
/**
 * Re-download HTML, theme CSS/JS, fonts, and media from ballenacabo.com.
 * Usage: node scripts/harvest.mjs
 */
import fs from "fs";
import path from "path";
import https from "https";
import http from "http";

const BASE = "https://ballenacabo.com";
const UA = "Mozilla/5.0 BallenaMirror/1.0";
const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..");

function get(url) {
  return new Promise((resolve, reject) => {
    const lib = url.startsWith("https") ? https : http;
    lib
      .get(url, { headers: { "User-Agent": UA } }, (res) => {
        if (res.statusCode >= 300 && res.statusCode < 400 && res.headers.location) {
          return get(res.headers.location).then(resolve, reject);
        }
        if (res.statusCode !== 200) {
          reject(new Error(`HTTP ${res.statusCode} ${url}`));
          return;
        }
        const chunks = [];
        res.on("data", (c) => chunks.push(c));
        res.on("end", () => resolve(Buffer.concat(chunks)));
      })
      .on("error", reject);
  });
}

async function download(url, dest) {
  fs.mkdirSync(path.dirname(dest), { recursive: true });
  if (fs.existsSync(dest) && fs.statSync(dest).size > 0) return { skipped: true };
  const buf = await get(url);
  fs.writeFileSync(dest, buf);
  return { size: buf.length };
}

const pages = ["", "menu", "gallery", "events", "about", "location"];

console.log("Harvesting pages…");
fs.mkdirSync(path.join(ROOT, "tmp/html"), { recursive: true });
for (const p of pages) {
  const url = p ? `${BASE}/${p}/` : `${BASE}/`;
  const name = p || "home";
  const buf = await get(url);
  fs.writeFileSync(path.join(ROOT, "tmp/html", `${name}.html`), buf);
  console.log(" ", name, buf.length);
}

// Media from HTML
const urls = new Set();
for (const f of fs.readdirSync(path.join(ROOT, "tmp/html"))) {
  const html = fs.readFileSync(path.join(ROOT, "tmp/html", f), "utf8");
  for (const m of html.matchAll(
    /https:\/\/ballenacabo\.com\/wp-content\/uploads\/[^"'?\s)]+/g,
  )) {
    urls.add(m[0].replace(/&amp;/g, "&").split("?")[0]);
  }
}

console.log("Downloading", urls.size, "media files…");
let ok = 0,
  fail = 0;
for (const url of urls) {
  const rel = url.split("/uploads/")[1];
  const dest = path.join(ROOT, "public/media", rel);
  try {
    await download(url, dest);
    ok++;
    process.stdout.write(".");
  } catch (e) {
    fail++;
    console.error("\nFAIL", url, e.message);
  }
}
console.log(`\nMedia done ok=${ok} fail=${fail}`);
console.log("Done. Re-extract content with your extract step if page HTML changed.");
