import { getCollection } from "astro:content";

export async function publishedWriteups() {
  const entries = await getCollection("writeups", ({ data }) => data.published);
  return entries.sort((a, b) => b.data.date.getTime() - a.data.date.getTime());
}

export async function orderedProjects() {
  const entries = await getCollection("projects");
  return entries.sort(
    (a, b) => Number(b.data.active) - Number(a.data.active) || a.data.order - b.data.order,
  );
}

export async function projectGroups() {
  const projects = await orderedProjects();
  return {
    featured: projects.filter(({ data }) => data.active),
    other: projects.filter(({ data }) => !data.active),
  };
}

export function formatDate(date: Date) {
  return date.toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  });
}

export const two = (n: number) => String(n).padStart(2, "0");
