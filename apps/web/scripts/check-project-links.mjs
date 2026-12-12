import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { collection } from "./collection.mjs";

const run = promisify(execFile);
const links = new Map();
for (const { data, body } of collection("projects")) {
  for (const [, href] of body.matchAll(/\]\((https:\/\/[^\s)]+)\)/g)) {
    if (!links.has(href)) links.set(href, null);
  }
  if (data.url) links.set(data.url, data.name);
}

const domain = url => new URL(url).hostname.replace(/^www\./, "");
const compact = name => name.normalize("NFKD").toLowerCase().replace(/[^a-z0-9]/g, "");

// A successful response alone won't catch a former site that now serves unrelated pages.
async function check(url, name) {
  const { stdout } = await run("curl", [
    "--location", "--proto", "=https", "--proto-redir", "=https", "--max-redirs", "5",
    "--fail", "--silent", "--show-error", "--compressed", "--connect-timeout", "6",
    "--max-time", "20", "--retry", "1", "--max-filesize", "5000000",
    "--write-out", "\n%{url_effective}", "--", url,
  ], { maxBuffer: 6_000_000 });
  const finalURL = stdout.slice(stdout.lastIndexOf("\n") + 1);
  if (domain(url) !== domain(finalURL)) throw new Error("Redirects to another domain");
  const title = stdout.match(/<title\b[^>]*>([^<]*)<\/title>/i)?.[1]?.trim();
  if (/domain (?:is )?for sale|domain expired|buy this domain|parked domain|coming soon/i.test(title)) {
    throw new Error("Possible holding page");
  }
  if (name && title && !compact(title).includes(compact(name.split(" ")[0]))) {
    throw new Error("Page title no longer matches " + name);
  }
}

const queue = [...links];
async function worker() {
  while (queue.length) {
    const [url, name] = queue.shift();
    try {
      await check(url, name);
    } catch (error) {
      console.error("Review", url, error.stderr?.trim() || error.message);
      process.exitCode = 1;
    }
  }
}
await Promise.all(Array.from({ length: 4 }, worker));
console.log("Checked " + links.size + " project links.");
