import { readFileSync, readdirSync } from "node:fs";
import { parse } from "yaml";

export function collection(name) {
  const dir = "src/content/" + name;
  return readdirSync(dir, { recursive: true })
    .filter(file => /\.mdx?$/.test(file))
    .map(file => {
      const source = readFileSync(dir + "/" + file, "utf8");
      const match = /^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/.exec(source);
      if (!match) throw new Error("Missing frontmatter in " + name);
      return {
        id: file.replace(/\.mdx?$/, "").replaceAll("\\", "/"),
        data: parse(match[1]),
        body: source.slice(match[0].length),
      };
    });
}
