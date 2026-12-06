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
import { getAbout, getContact, getHome, getService, getServices, getServicesPage, getSettings, sortServices } from "./tina";

/** Both language versions of a page, for search engines. */
function alternates(path: string, lang: Lang): Metadata["alternates"] {
  return {
    canonical: localize(path, lang),
    languages: Object.fromEntries(LANGS.map((l) => [l, localize(path, l)])),
  };
}

// ---- Layout ----

export async function layoutMetadata(lang: Lang): Promise<Metadata> {
  const [base, local] = await Promise.all([getSettings("nl"), lang === "nl" ? null : getSettings(lang)]);
  const s = { ...base.data.settings, ...Object.fromEntries(Object.entries(local?.data.settings ?? {}).filter(([, v]) => v)) };
  const name = s.tagline ? `${s.businessName} · ${s.tagline}` : s.businessName;
  return {
    title: { default: name, template: `%s | ${s.businessName}` },
    description: s.description ?? undefined,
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
    <SiteShell lang={lang} settings={settings} localSettings={localSettings} services={menuServices}>
      {children}
    </SiteShell>
  );
}

// ---- Pages ----

export async function homePage(lang: Lang) {
  const [home, services] = await Promise.all([getHome(lang), getServices()]);
  return <HomeView home={home} services={services} />;
}
export const homeMetadata = (lang: Lang): Metadata => ({ alternates: alternates("/", lang) });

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
  };
}

export async function aboutPage(lang: Lang) {
  return <AboutView page={await getAbout(lang)} />;
}
export async function aboutMetadata(lang: Lang): Promise<Metadata> {
  const { data } = await getAbout(lang);
  return { title: data.about.title, alternates: alternates("/about", lang) };
}

export async function contactPage(lang: Lang) {
  return <ContactView page={await getContact(lang)} />;
}
export async function contactMetadata(lang: Lang): Promise<Metadata> {
  const { data } = await getContact(lang);
  return { title: data.contact.title, description: data.contact.intro ?? undefined, alternates: alternates("/contact", lang) };
}
