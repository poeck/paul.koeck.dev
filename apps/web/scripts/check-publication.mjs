import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join, relative } from "node:path";
import { gunzipSync } from "node:zlib";
import { collection } from "./collection.mjs";

// Use source frontmatter as the allowlist, independently of Astro's route generation.
// Never read the private draft directory or include draft content in build logs.
const reports = collection("writeups");
const published = new Set(reports.filter(r => r.data.published === true).map(r => r.id));
const privateMarkers = reports.filter(r => !published.has(r.id))
  .flatMap(({ data, body }) => [data.title, data.summary,
    ...body.split(/\r?\n/).filter(line => line.length >= 64 && !line.startsWith("import ")),
  ]).filter(Boolean);
const client = "dist/client/";
const assets = new Set();
const indexed = new Set();

function guard(ok, message) {
  if (!ok) throw new Error("Publication check failed. " + message);
}

for (const id of published) {
  const html = readFileSync(client + "writeups/" + id + "/index.html", "utf8");
  guard(existsSync(client + "og/" + id + ".png"), "Missing report share image.");
  for (const [, path] of html.matchAll(/(?:src|href)="\/writeups\/([^"?#]+\.[a-z0-9]+)"/gi)) {
    assets.add(path);
  }
}

for (const file of readdirSync(client, { recursive: true, withFileTypes: true })) {
  if (file.isDirectory()) continue;
  const path = join(file.parentPath, file.name);
  const route = relative(client, path).replaceAll("\\", "/");
  guard(!/(^|\/)drafts?\/|\.mdx?$/i.test(route), "Raw content found in public files.");
  if (route.startsWith("writeups/") && route !== "writeups/index.html") {
    const item = route.slice("writeups/".length);
    const report = item.match(/^(.+)\/index\.html$/);
    guard(assets.has(item) || (report && published.has(report[1])),
      "Unexpected report page or unreferenced report asset.");
  }
  if (route.startsWith("og/") && !route.startsWith("og/projects/")) {
    guard(route.endsWith(".png") && published.has(route.slice(3, -4)), "Unexpected report share image.");
  }

  if (!/\.(?:html|xml|json|js|css|map|txt|pf_fragment)$/.test(route)) continue;
  const data = readFileSync(path);
  const fragment = route.endsWith(".pf_fragment");
  const text = fragment ? gunzipSync(data).toString() : data.toString();
  guard(!privateMarkers.some(marker => text.includes(marker)), "Unpublished report metadata in output.");
  if (fragment) {
    const report = text.match(/"url"\s*:\s*"\/writeups\/([^"]+?)\/?"/);
    if (report) indexed.add(report[1]);
  }
  // Check local and canonical links. Other sites can have their own /writeups/ paths.
  for (const [, target] of text.matchAll(/(?:^|["'`=\s>(]|&quot;|https:\/\/paul\.koeck\.dev)\/writeups\/([\w./-]+)/g)) {
    const id = target.replace(/\/$/, "");
    guard(published.has(id) || assets.has(id), "Unapproved write-up reference in public output.");
  }
}
const rss = readFileSync(client + "rss.xml", "utf8");
const feed = new Set(Array.from(rss.matchAll(/<link>[^<]+\/writeups\/([\w./-]+)<\/link>/g), m => m[1].replace(/\/$/, "")));
for (const id of [...indexed, ...feed]) {
  guard(published.has(id), "Unpublished report in search or RSS.");
}
for (const id of published) {
  guard(indexed.has(id) && feed.has(id), "A published report is missing from search or RSS.");
}
console.log("Publication checks passed for " + published.size + " public report(s).");
