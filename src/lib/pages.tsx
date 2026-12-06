/**
 * The site's pages, built for one language. The Dutch routes (app/(nl)) and the
 * English ones (app/en) both render these, so the two versions never drift apart.
 */
import type { Metadata } from "next";
import { SiteShell } from "@/components/SiteShell";
import { AboutView } from "@/components/views/AboutView";
import { ContactView } from "@/components/views/ContactView";
import { HomeView } from "@/components/views/HomeView";
import { ServicesView } from "@/components/views/ServicesView";
import { ServiceView } from "@/components/views/ServiceView";
import { LANGS, localize, type Lang } from "./i18n";
import { SHARE_IMAGE, absoluteUrl } from "./site";
import { getAbout, getContact, getHome, getService, getServices, getServicesPage, getSettings, sortServices } from "./tina";

/** Both language versions of a page, for search engines. */
function alternates(path: string, lang: Lang): Metadata["alternates"] {
  return {
    canonical: localize(path, lang),
    languages: Object.fromEntries(LANGS.map((l) => [l, localize(path, l)])),
  };
}

/**
 * How a page looks when shared (WhatsApp, Instagram, Facebook): its own title, text and address.
 * Next replaces the layout's openGraph as a whole, so each page repeats the shared parts.
 */
async function share(lang: Lang, path: string, title?: string | null, description?: string | null, image?: string | null): Promise<Metadata> {
  const s = await siteSettings(lang);
  const pageTitle = title || (s.tagline ? `${s.businessName} · ${s.tagline}` : s.businessName);
  const text = description || s.description || undefined;
  const img = { url: absoluteUrl(image || SHARE_IMAGE), ...(image ? {} : { width: 1200, height: 630 }), alt: s.businessName };
  return {
    openGraph: {
      type: "website",
      siteName: s.businessName,
      locale: lang === "en" ? "en_GB" : "nl_NL",
      alternateLocale: lang === "en" ? ["nl_NL"] : ["en_GB"],
      url: absoluteUrl(localize(path, lang)),
      title: pageTitle,
      description: text,
      images: [img],
    },
    twitter: { card: "summary_large_image", title: pageTitle, description: text, images: [img.url] },
  };
}

/** The settings for a language: the Dutch ones, with the language's own texts on top. */
async function siteSettings(lang: Lang) {
  const [base, local] = await Promise.all([getSettings("nl"), lang === "nl" ? null : getSettings(lang)]);
  return {
    ...base.data.settings,
    ...Object.fromEntries(Object.entries(local?.data.settings ?? {}).filter(([, v]) => typeof v === "string" && v.trim())),
  } as typeof base.data.settings;
}

/** The business as Google reads it (schema.org), for search results and the map. */
async function BusinessData({ lang }: { lang: Lang }) {
  const s = await siteSettings(lang);
  const instagram = s.instagram?.replace(/^@/, "").trim();
  const sameAs = [instagram && `https://www.instagram.com/${instagram}/`, s.bookingUrl?.trim()].filter(Boolean);
  const data = {
    "@context": "https://schema.org",
    "@type": "HealthAndBeautyBusiness",
    "@id": absoluteUrl("/#business"),
    name: s.businessName,
    description: s.description || undefined,
    url: absoluteUrl(localize("/", lang)),
    image: absoluteUrl(SHARE_IMAGE),
    logo: absoluteUrl("/apple-icon.png"),
    email: s.email || undefined,
    telephone: s.phone || undefined,
    address: s.location ? { "@type": "PostalAddress", addressLocality: s.location, addressCountry: "NL" } : undefined,
    areaServed: s.location || undefined,
    founder: { "@type": "Person", name: "Roxanne Mireya" },
    sameAs: sameAs.length ? sameAs : undefined,
  };
  return (
    <script
      type="application/ld+json"
      // JSON in a script tag: escape "<" so text from the editor can never close the tag.
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\" + "u003c") }}
    />
  );
}

// ---- Layout ----

export async function layoutMetadata(lang: Lang): Promise<Metadata> {
  const s = await siteSettings(lang);
  const name = s.tagline ? `${s.businessName} · ${s.tagline}` : s.businessName;
  return {
    title: { default: name, template: `%s | ${s.businessName}` },
    description: s.description ?? undefined,
    ...(await share(lang, "/")),
  };
}

export async function LangLayout({ lang, children }: { lang: Lang; children: React.ReactNode }) {
  const [settings, localSettings, services] = await Promise.all([
    getSettings("nl"),
    lang === "nl" ? null : getSettings(lang),
    getServices(),
  ]);
  const menuServices = sortServices(services.data.serviceConnection.edges, lang).map((s) => ({
    slug: s._sys.filename,
    title: s.title,
  }));
  return (
    <>
      <BusinessData lang={lang} />
      <SiteShell lang={lang} settings={settings} localSettings={localSettings} services={menuServices}>
        {children}
      </SiteShell>
    </>
  );
}

// ---- Pages ----

export async function homePage(lang: Lang) {
  const [home, services] = await Promise.all([getHome(lang), getServices()]);
  return <HomeView home={home} services={services} />;
}
export async function homeMetadata(lang: Lang): Promise<Metadata> {
  return { alternates: alternates("/", lang), ...(await share(lang, "/")) };
}

export async function servicesPage(lang: Lang) {
  const [page, services] = await Promise.all([getServicesPage(lang), getServices()]);
  return <ServicesView page={page} services={services} />;
}
export async function servicesMetadata(lang: Lang): Promise<Metadata> {
  const { data } = await getServicesPage(lang);
  return {
    title: data.servicesPage.title,
    description: data.servicesPage.intro ?? undefined,
    alternates: alternates("/services", lang),
    ...(await share(lang, "/services", data.servicesPage.title, data.servicesPage.intro)),
  };
}

export async function serviceParams(lang: Lang) {
  const { data } = await getServices();
  return sortServices(data.serviceConnection.edges, lang).map((s) => ({ slug: s._sys.filename }));
}
export async function servicePage(lang: Lang, slug: string) {
  const [service, services] = await Promise.all([getService(slug, lang), getServices()]);
  return <ServiceView service={service} services={services} />;
}
export async function serviceMetadata(lang: Lang, slug: string): Promise<Metadata> {
  const { data } = await getService(slug, lang);
  return {
    title: data.service.title,
    description: data.service.summary ?? undefined,
    alternates: alternates(`/services/${slug}`, lang),
    // A session is shared with its own photo.
    ...(await share(lang, `/services/${slug}`, data.service.title, data.service.summary, data.service.image)),
  };
}

export async function aboutPage(lang: Lang) {
  return <AboutView page={await getAbout(lang)} />;
}
export async function aboutMetadata(lang: Lang): Promise<Metadata> {
  const { data } = await getAbout(lang);
  return { title: data.about.title, alternates: alternates("/about", lang), ...(await share(lang, "/about", data.about.title)) };
}

export async function contactPage(lang: Lang) {
  return <ContactView page={await getContact(lang)} />;
}
export async function contactMetadata(lang: Lang): Promise<Metadata> {
  const { data } = await getContact(lang);
  return {
    title: data.contact.title,
    description: data.contact.intro ?? undefined,
    alternates: alternates("/contact", lang),
    ...(await share(lang, "/contact", data.contact.title, data.contact.intro)),
  };
}
