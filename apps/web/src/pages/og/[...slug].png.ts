import type { APIRoute, GetStaticPaths } from "astro";
import type { CollectionEntry } from "astro:content";
import { orderedProjects, publishedWriteups } from "../../lib/content";
import { socialImage } from "../../lib/socialImage";

export const getStaticPaths: GetStaticPaths = async () => [
  ...(await publishedWriteups()).map(entry => ({ params: { slug: entry.id }, props: { entry } })),
  ...(await orderedProjects()).map(entry => ({ params: { slug: `projects/${entry.id}` }, props: { entry } })),
];

export const GET: APIRoute = ({ props }) => {
  return socialImage(props.entry as CollectionEntry<"writeups"> | CollectionEntry<"projects">);
};
