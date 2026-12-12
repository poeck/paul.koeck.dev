import { person } from "./identity";

export interface ArticleMeta {
  title: string;
  publishedTime: string;
  modifiedTime?: string;
  tags: string[];
}

interface Page {
  url: URL;
  title: string;
  description: string;
  image: string;
  article?: ArticleMeta;
  project?: string;
}

export function structuredData({ url, title, description, image, article, project }: Page) {
  const author = person(url);
  const base = new URL("/", url).href;
  const site = {
    "@type": "WebSite",
    "@id": base + "#website",
    url: base,
    name: author.name,
    alternateName: "Paul Köck",
  };
  const page = {
    url: url.href,
    description,
    inLanguage: "en",
    isPartOf: { "@id": site["@id"] },
  };
  const context = { "@context": "https://schema.org" };

  if (url.pathname === "/") {
    return { ...context, ...site, description, author };
  }
  if (url.pathname === "/about") {
    return { ...context, ...page, "@type": "ProfilePage", name: title, mainEntity: author };
  }
  if (!article && !project) {
    return { ...context, ...page, "@type": "CollectionPage", name: title, author };
  }

  const section = article ? "Writeups" : "Projects";
  const name = article?.title ?? project;
  const entity = article ? {
    "@type": "Article",
    headline: name,
    datePublished: article.publishedTime,
    dateModified: article.modifiedTime,
    keywords: article.tags,
    mainEntityOfPage: url.href,
    publisher: { "@id": author["@id"] },
  } : {
    // Paul wrote the project page. The product itself may have other contributors.
    "@type": "WebPage",
    name,
  };
  return {
    ...context,
    "@graph": [
      { ...page, ...entity, image, author },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: base },
          { "@type": "ListItem", position: 2, name: section, item: base + section.toLowerCase() },
          { "@type": "ListItem", position: 3, name, item: url.href },
        ],
      },
    ],
  };
}
