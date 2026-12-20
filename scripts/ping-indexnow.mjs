#!/usr/bin/env node
/**
 * Notify IndexNow (Bing, Yandex, and the shared IndexNow API) that public
 * Gearhead RC Hub URLs changed. Run after a production deploy:
 *   node scripts/ping-indexnow.mjs
 *   node scripts/ping-indexnow.mjs https://www.gearheadrc.store/store
 */
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const HOST = "www.gearheadrc.store";
const ORIGIN = `https://${HOST}`;
const KEY = readFileSync(join(ROOT, "public", "gearheadrc-indexnow-7f3a9c2e1b84d056.txt"), "utf8").trim();
const KEY_LOCATION = `${ORIGIN}/${KEY}.txt`;
const ENDPOINTS = [
  "https://api.indexnow.org/indexnow",
  "https://www.bing.com/indexnow",
  "https://yandex.com/indexnow",
];

const DEFAULT_PATHS = [
  "/",
  "/store",
  "/indoor-track",
  "/service",
  "/collection/performance",
  "/collection/crawlers",
  "/collection/drift",
  "/collection/parts",
  "/collection/batteries",
  "/sitemap.xml",
  "/llms.txt",
  "/llms-full.txt",
];

function urlsFromArgs(argv) {
  const extra = argv.filter((value) => value.startsWith("https://") || value.startsWith("/"));
  const paths = extra.length ? extra : DEFAULT_PATHS;
  return [...new Set(paths.map((value) => (value.startsWith("https://") ? value : `${ORIGIN}${value}`)))];
}

async function ping(endpoint, urlList) {
  const response = await fetch(endpoint, {
    method: "POST",
    headers: { "Content-Type": "application/json; charset=utf-8" },
    body: JSON.stringify({
      host: HOST,
      key: KEY,
      keyLocation: KEY_LOCATION,
      urlList,
    }),
  });
  const body = await response.text();
  return { endpoint, status: response.status, body: body.slice(0, 300) };
}

const urlList = urlsFromArgs(process.argv.slice(2));
if (!KEY || KEY.length < 8) {
  console.error("IndexNow key file is missing or too short.");
  process.exit(1);
}

const results = [];
for (const endpoint of ENDPOINTS) {
  try {
    results.push(await ping(endpoint, urlList));
  } catch (error) {
    results.push({
      endpoint,
      status: 0,
      body: error instanceof Error ? error.message : String(error),
    });
  }
}

for (const result of results) {
  console.log(`${result.status} ${result.endpoint}${result.body ? ` ${result.body}` : ""}`);
}

const failed = results.filter((result) => result.status < 200 || result.status >= 300);
if (failed.length === results.length) process.exit(1);
