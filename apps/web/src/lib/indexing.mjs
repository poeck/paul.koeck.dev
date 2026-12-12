// Use one policy for the HTML robots tag and the XML sitemap.
const excluded = new Set(["/404", "/404.html", "/imprint", "/privacy"]);

export function isIndexable(pathname) {
  return !excluded.has(pathname.replace(/\/$/, ""));
}
