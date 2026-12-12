import { shortLocation } from "./location";
import { projectArt } from "./projectArt";
import type { CollectionEntry } from "astro:content";
import { readFile } from "node:fs/promises";
import { Resvg } from "@resvg/resvg-js";
import satori from "satori";
import sharp from "sharp";

// Only imported by the prerendered PNG routes.
const [display, text, beetle, ant, mark] = await Promise.all([
  readFile("node_modules/@fontsource/anton/files/anton-latin-400-normal.woff"),
  readFile("public/fonts/outfit-regular.ttf"),
  sharp("public/specimens/beetle.webp").resize(460).png().toBuffer(),
  sharp("public/specimens/ant.webp").resize(460).png().toBuffer(),
  sharp("public/favicon.svg").png().toBuffer(),
]);

const colors = {
  critical: "#cc002b",
  high: "#ff5228",
  medium: "#ffb321",
  low: "#133eff",
  info: "#8b8b83",
};
const blue = "#133eff";
const ink = "#141412";
const fontFamily = "Anton";

export async function socialImage(entry?: CollectionEntry<"writeups"> | CollectionEntry<"projects">) {
  const project = entry?.collection === "projects" ? entry.data : undefined;
  const report = entry?.collection === "writeups" ? entry.data : undefined;
  const art = project && entry && projectArt[entry.id];
  const image = art
    ? await sharp("public/projects/objects.webp").extract({ left: art.left, top: art.top, width: 768, height: 512 }).png().toBuffer()
    : project ? ant : beetle;
  const title = (project?.name ?? report?.title ?? "Paul Koeck").toUpperCase();
  const longestWord = Math.max(...title.split(" ").map(word => word.length));
  const size = project ? Math.min(title.includes(" ") ? 112 : 140, Math.floor(1270 / longestWord)) : report
    ? Math.min(108, Math.max(42, Math.floor(570 / Math.sqrt(title.length))))
    : 154;
  const svg = await satori(
    {
      type: "div",
      props: {
        style: {
          display: "flex",
          flexDirection: "column",
          background: "#f5f4ed",
          color: ink,
          fontFamily: "Outfit",
          width: "100%",
          height: "100%",
          padding: "50px 62px",
        },
        children: [
          {
            type: "div",
            props: {
              style: {
                display: "flex",
                alignItems: "center",
                fontSize: 28,
                gap: 18,
              },
              children: [
                {
                  type: "img",
                  props: {
                    src: "data:image/png;base64," + mark.toString("base64"),
                    width: 52,
                    height: 52,
                  },
                },
                {
                  type: "span",
                  props: {
                    children: project ? "Paul Koeck   /   Projects" : report
                      ? "Paul Koeck   /   Security research"
                      : "Security researcher & full-stack developer",
                  },
                },
              ],
            },
          },
          {
            type: "div",
            props: {
              style: {
                display: "flex",
                flexDirection: "column",
                justifyContent: "center",
                flex: 1,
                width: project ? 650 : 793,
                fontFamily,
                lineHeight: 1.1,
                letterSpacing: "-0.02em",
                fontSize: size,
                wordBreak: "break-word",
              },
              children: project ? [
                { type: "span", props: { children: title } },
                { type: "span", props: {
                  style: { fontFamily: "Outfit", fontSize: 32, letterSpacing: "-0.01em", lineHeight: 1.3, marginTop: 18 },
                  children: project.description,
                } },
              ] : title,
            },
          },
          {
            type: "img",
            props: {
              src: "data:image/png;base64," + image.toString("base64"),
              width: art ? 450 : 230,
              height: art ? 300 : 345,
              style: {
                position: "absolute",
                right: art ? 24 : 88,
                top: art ? 164 : 139,
                transform: art ? "rotate(0deg)" : project ? "rotate(-35deg)" : "rotate(24deg)",
              },
            },
          },
          {
            type: "div",
            props: {
              style: {
                display: "flex",
                alignItems: "center",
                borderTop: "3px solid #141412",
                paddingTop: 22,
                fontSize: 25,
                gap: 16,
              },
              children: [
                {
                  type: "span",
                  props: {
                    style: { color: blue, marginRight: "auto" },
                    children: "paul.koeck.dev",
                  },
                },
                ...(report
                  ? [
                      { type: "span", props: { children: report.platform } },
                      {
                        type: "div",
                        props: {
                          style: {
                            width: 16,
                            height: 16,
                            marginLeft: 26,
                            backgroundColor: colors[report.severity],
                          },
                        },
                      },
                    ]
                  : []),
                {
                  type: "span",
                  props: {
                    children: project ? String(project.year ?? shortLocation) : report
                      ? report.severity.toUpperCase()
                      : shortLocation,
                  },
                },
              ],
            },
          },
        ],
      },
    },
    {
      width: 1200,
      height: 630,
      fonts: [
        { name: fontFamily, data: display, weight: 400 },
        { name: "Outfit", data: text, weight: 400 },
      ],
    },
  );

  return new Response(new Uint8Array(new Resvg(svg).render().asPng()), {
    headers: { "Content-Type": "image/png" },
  });
}
