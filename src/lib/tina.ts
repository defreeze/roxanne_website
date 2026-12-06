import client from "../../tina/__generated__/client";
import { contentPrefix, type Lang } from "./i18n";

/** What a page passes to a client component so `useTina` can make it live-editable. */
export type TinaProps<T> = {
  query: string;
  variables: Record<string, unknown>;
  data: T;
};

// Next caches fetch() responses. In development that hides content edits until the
// cache is cleared, so always ask the local Tina server there. Builds stay static.
const opts = process.env.NODE_ENV === "development" ? { fetchOptions: { cache: "no-store" as const } } : undefined;

function pick<T>(res: { query: string; variables: Record<string, unknown>; data: T }): TinaProps<T> {
  return { query: res.query, variables: res.variables, data: res.data };
}

// Each language's files: Dutch in a collection's folder, English in its "en" subfolder.
const file = (name: string, lang: Lang) => `${contentPrefix(lang)}${name}`;

export async function getSettings(lang: Lang = "nl") {
  return pick(await client.queries.settings({ relativePath: file("settings.json", lang) }, opts));
}

export async function getHome(lang: Lang = "nl") {
  return pick(await client.queries.home({ relativePath: file("home.md", lang) }, opts));
}

export async function getServicesPage(lang: Lang = "nl") {
  return pick(await client.queries.servicesPage({ relativePath: file("services.md", lang) }, opts));
}

export async function getServices() {
  return pick(await client.queries.serviceConnection({ first: 100 }, opts));
}

export async function getService(slug: string, lang: Lang = "nl") {
  return pick(await client.queries.service({ relativePath: file(`${slug}.md`, lang) }, opts));
}

export async function getAbout(lang: Lang = "nl") {
  return pick(await client.queries.about({ relativePath: file("about.md", lang) }, opts));
}

export async function getContact(lang: Lang = "nl") {
  return pick(await client.queries.contact({ relativePath: file("contact.md", lang) }, opts));
}

/**
 * One language's services in display order, from a serviceConnection query result.
 * The query returns every language; English sessions are the files in the "en" folder.
 */
export function sortServices<
  T extends { order?: number | null; title?: string | null; _sys: { relativePath: string } },
>(edges: ({ node?: T | null } | null)[] | null | undefined, lang: Lang = "nl"): T[] {
  const prefix = contentPrefix(lang);
  return (edges ?? [])
    .map((e) => e?.node)
    .filter((n): n is T => !!n)
    .filter((n) => (prefix ? n._sys.relativePath.startsWith(prefix) : !n._sys.relativePath.includes("/")))
    .sort((a, b) => (a.order ?? 999) - (b.order ?? 999) || (a.title ?? "").localeCompare(b.title ?? ""));
}
