import { city } from "./location";

// Keep public profile links and the identity used in search results in sync.
export const profiles = [
  ["GitHub", "github", "https://github.com/poeck"],
  ["HackerOne", "hackerone", "https://hackerone.com/poeck?type=user"],
  ["Bugcrowd", "bugcrowd", "https://bugcrowd.com/h/poeck"],
  ["Google Bug Hunters", "google", "https://bughunters.google.com/profile/f9f0566d-7a1a-4d9e-b230-4b96fb02737d"],
] as const;

export const social = [
  ["LinkedIn", "https://www.linkedin.com/in/paul-koeck/"],
  ["X", "https://x.com/pauxels"],
  ["Matrix", "https://matrix.to/#/@paul:koeck.dev"],
] as const;

export function person(site: URL) {
  const url = new URL("/about", site).href;
  return {
    "@type": "Person",
    "@id": url + "#paul",
    url,
    name: "Paul Koeck",
    alternateName: ["Paul Köck", "poeck"],
    givenName: "Paul",
    familyName: "Köck",
    jobTitle: "Security researcher and full-stack developer",
    homeLocation: { "@type": "City", name: city, containedInPlace: { "@type": "Country", name: "Austria" } },
    sameAs: [...profiles.map(([, , href]) => href), ...social.map(([, href]) => href)],
  };
}
