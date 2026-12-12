import type { APIRoute, GetStaticPaths } from "astro";
import sharp from "sharp";
import { widths } from "../../lib/specimens";

export const getStaticPaths: GetStaticPaths = () =>
  Object.entries(widths).flatMap(([name, sizes]) =>
    sizes.map(width => ({ params: { size: `${name}-${width}` }, props: { name, width } })),
  );

export const GET: APIRoute = async ({ props: { name, width } }) => {
  const image = await sharp(`public/specimens/${name}.webp`).resize(width).toBuffer();
  return new Response(new Uint8Array(image), { headers: { "Content-Type": "image/webp" } });
};
