import type { MetadataRoute } from "next";
import { LANGS, localize } from "@/lib/i18n";
import { absoluteUrl } from "@/lib/site";
import { getServices, sortServices } from "@/lib/tina";

export const dynamic = "force-static";

/** Every page in both languages, each pointing to its version in the other language. */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const { data } = await getServices();
  const edges = data.serviceConnection.edges;
  const nlSessions = new Set(sortServices(edges, "nl").map((s) => s._sys.filename));
  const enSessions = new Set(sortServices(edges, "en").map((s) => s._sys.filename));

  const pages: { path: string; langs: typeof LANGS; priority: number }[] = [
    { path: "/", langs: LANGS, priority: 1 },
    { path: "/services", langs: LANGS, priority: 0.9 },
    { path: "/about", langs: LANGS, priority: 0.7 },
    { path: "/contact", langs: LANGS, priority: 0.6 },
    ...Array.from(nlSessions).map((slug) => ({
      path: `/services/${slug}`,
      langs: LANGS.filter((l) => (l === "en" ? enSessions.has(slug) : true)),
      priority: 0.8,
    })),
  ];

  return pages.flatMap(({ path, langs, priority }) =>
    langs.map((lang) => ({
      url: absoluteUrl(localize(path, lang)),
      changeFrequency: "monthly" as const,
      priority: lang === "nl" ? priority : Math.round(priority * 0.9 * 10) / 10,
      alternates: { languages: Object.fromEntries(langs.map((l) => [l, absoluteUrl(localize(path, l))])) },
    })),
  );
}
