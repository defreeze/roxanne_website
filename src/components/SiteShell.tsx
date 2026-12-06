"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { tinaField, useTina } from "tinacms/dist/react";
import type { SettingsQuery } from "../../tina/__generated__/types";
import type { TinaProps } from "@/lib/tina";
import { DICTS, LANGS, localize, switchPath, type Lang } from "@/lib/i18n";
import { LangContext, SiteContext, bookingHref, mergeSettings, whatsappHref } from "./site-context";
import { Icon } from "./ui";

export type MenuService = { slug: string; title: string };

/** "NL | EN": the same page in the other language. */
function LangSwitch({ lang, pathname, className = "" }: { lang: Lang; pathname: string | null; className?: string }) {
  return (
    <div className={`flex items-center gap-1.5 text-[12px] uppercase tracking-[0.16em] ${className}`} aria-label={DICTS[lang].language}>
      {LANGS.map((l, i) => (
        <span key={l} className="flex items-center gap-1.5">
          {i > 0 && <span aria-hidden className="text-line">|</span>}
          {l === lang ? (
            <span aria-current="true" className="text-foreground">
              {l}
            </span>
          ) : (
            <a
              href={switchPath(pathname, l)}
              hrefLang={l}
              lang={l}
              title={DICTS[lang].switchTo}
              className="text-muted hover:text-foreground transition-colors"
            >
              {l}
            </a>
          )}
        </span>
      ))}
    </div>
  );
}

export function SiteShell({
  lang = "nl",
  settings,
  localSettings,
  services = [],
  children,
}: {
  lang?: Lang;
  /** The Dutch settings: contact details, links and Instagram posts for every language. */
  settings: TinaProps<SettingsQuery>;
  /** This language's own settings (texts such as the tagline and menu labels), if not Dutch. */
  localSettings?: TinaProps<SettingsQuery> | null;
  /** Sessions listed under "Aanbod" in the menu, each with its own page. */
  services?: MenuService[];
  children: React.ReactNode;
}) {
  const base = useTina(settings).data.settings;
  // Hooks can't be skipped, so without own settings this simply reads the Dutch ones twice.
  const local = useTina(localSettings ?? settings).data.settings;
  const s = localSettings ? mergeSettings(base, local) : base;
  const t = DICTS[lang];
  const href = (path: string) => localize(path, lang);
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => setOpen(false), [pathname]);
  // The static pages all share one <html lang="nl">; set the real language for this page.
  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const links = [
    { href: href("/"), label: s.nav?.home || t.navHome, field: "home" },
    { href: href("/services"), label: s.nav?.services || t.navServices, field: "services" },
    { href: href("/about"), label: s.nav?.about || t.navAbout, field: "about" },
    { href: href("/contact"), label: s.nav?.contact || t.navContact, field: "contact" },
  ] as const;
  const servicesHref = href("/services");

  const isActive = (h: string) => (h === href("/") ? pathname === h : pathname?.startsWith(h));
  const book = bookingHref(s, lang);
  const bookExternal = /^https?:/.test(book);
  const instagram = s.instagram?.replace(/^@/, "");

  return (
    <LangContext.Provider value={lang}>
    <SiteContext.Provider value={s}>
      <div className="min-h-screen flex flex-col" lang={lang}>
        <header
          className={`sticky top-0 z-40 transition-[background-color,box-shadow] duration-300 ${
            scrolled || open ? "bg-background/95 backdrop-blur shadow-[0_1px_0_var(--color-line)]" : "bg-background"
          }`}
        >
          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 h-[80px] flex items-center justify-between gap-6">
            <Link href={href("/")} className="group flex items-center gap-3 min-w-0">
              <span className="text-sage shrink-0">
                <Icon name="spiral" className="w-8 h-8" />
              </span>
              <span className="min-w-0">
                <span className="block font-serif text-[1.65rem] leading-none tracking-wide" data-tina-field={tinaField(s, "businessName")}>
                  {s.businessName}
                </span>
                {s.tagline && (
                  <span
                    className="block mt-1 text-[10px] sm:text-[11px] uppercase tracking-[0.28em] text-muted truncate"
                    data-tina-field={tinaField(s, "tagline")}
                  >
                    {s.tagline}
                  </span>
                )}
              </span>
            </Link>

            <nav className="hidden md:flex items-center gap-8">
              {links.map((l) => {
                const link = (
                  <Link
                    key={l.href}
                    href={l.href}
                    data-tina-field={s.nav ? tinaField(s.nav, l.field) : undefined}
                    aria-current={pathname === l.href ? "page" : undefined}
                    className={`relative inline-flex items-center gap-1.5 text-[13px] uppercase tracking-[0.16em] transition-colors after:absolute after:left-0 after:-bottom-1.5 after:h-px after:bg-clay after:transition-all ${
                      isActive(l.href) ? "text-foreground after:w-full" : "text-muted hover:text-foreground after:w-0 hover:after:w-full"
                    }`}
                  >
                    {l.label}
                    {l.href === servicesHref && services.length > 0 && (
                      <svg viewBox="0 0 12 12" className="w-2.5 h-2.5 transition-transform group-hover:rotate-180" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden>
                        <path d="M2.5 4.5L6 8l3.5-3.5" />
                      </svg>
                    )}
                  </Link>
                );
                if (l.href !== servicesHref || services.length === 0) return link;
                // "Aanbod" opens a small menu with a page per session, on hover and keyboard focus.
                return (
                  <div key={l.href} className="group relative">
                    {link}
                    <div className="invisible opacity-0 translate-y-1 group-hover:visible group-hover:opacity-100 group-hover:translate-y-0 group-focus-within:visible group-focus-within:opacity-100 group-focus-within:translate-y-0 transition-all duration-200 absolute left-1/2 -translate-x-1/2 top-full pt-5">
                      <ul className="min-w-60 rounded-[1.25rem] border border-line bg-background p-2 shadow-[0_18px_40px_-20px_rgba(46,44,40,0.35)]">
                        {services.map((sv) => {
                          const svHref = href(`/services/${sv.slug}`);
                          return (
                            <li key={sv.slug}>
                              <Link
                                href={svHref}
                                aria-current={pathname === svHref ? "page" : undefined}
                                className={`block rounded-xl px-4 py-2.5 font-serif text-xl transition-colors hover:bg-sand ${
                                  pathname === svHref ? "text-sage-dark" : "text-foreground"
                                }`}
                              >
                                {sv.title}
                              </Link>
                            </li>
                          );
                        })}
                      </ul>
                    </div>
                  </div>
                );
              })}
              {/* The booking button, with the language switch right under it. */}
              <div className="relative">
                <Link
                  href={book}
                  target={bookExternal ? "_blank" : undefined}
                  rel={bookExternal ? "noopener noreferrer" : undefined}
                  className="rounded-full bg-forest px-5 py-2.5 text-[12px] uppercase tracking-[0.16em] text-cream hover:bg-sage-dark transition-colors"
                  data-tina-field={tinaField(s, "bookingLabel")}
                >
                  {s.bookingLabel || t.bookSession}
                </Link>
                <LangSwitch lang={lang} pathname={pathname} className="absolute right-3 top-full mt-2.5 text-[11px] leading-none" />
              </div>
            </nav>

            <button
              type="button"
              className="md:hidden -mr-2 p-2 text-foreground"
              aria-label={open ? t.closeMenu : t.openMenu}
              aria-expanded={open}
              onClick={() => setOpen((o) => !o)}
            >
              <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round">
                {open ? <path d="M6 6l12 12M18 6L6 18" /> : <path d="M4 8h16M4 16h16" />}
              </svg>
            </button>
          </div>

          {open && (
            <nav className="md:hidden border-t border-line px-4 pt-4 pb-8">
              {/* On small screens the language switch lives in the menu, so the header keeps room for the name. */}
              <LangSwitch lang={lang} pathname={pathname} className="mb-3 text-[13px]" />
              {links.map((l) => (
                <div key={l.href}>
                  <Link
                    href={l.href}
                    aria-current={pathname === l.href ? "page" : undefined}
                    className={`block py-3 font-serif text-3xl ${isActive(l.href) ? "text-foreground" : "text-muted"}`}
                  >
                    {l.label}
                  </Link>
                  {l.href === servicesHref && services.length > 0 && (
                    <ul className="mb-2 ml-1 border-l border-line pl-4">
                      {services.map((sv) => {
                        const svHref = href(`/services/${sv.slug}`);
                        return (
                          <li key={sv.slug}>
                            <Link
                              href={svHref}
                              aria-current={pathname === svHref ? "page" : undefined}
                              className={`block py-2 font-serif text-xl ${pathname === svHref ? "text-sage-dark" : "text-muted"}`}
                            >
                              {sv.title}
                            </Link>
                          </li>
                        );
                      })}
                    </ul>
                  )}
                </div>
              ))}
              <Link
                href={book}
                target={bookExternal ? "_blank" : undefined}
                rel={bookExternal ? "noopener noreferrer" : undefined}
                className="mt-6 inline-flex rounded-full bg-forest px-7 py-3.5 text-[13px] uppercase tracking-[0.16em] text-cream"
              >
                {s.bookingLabel || t.bookSession}
              </Link>
            </nav>
          )}
        </header>

        <main className="flex-1">{children}</main>

        <footer className="bg-forest text-cream/80 mt-28 md:mt-36">
          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 pt-16 pb-10 grid gap-12 md:grid-cols-[1.4fr_1fr_1fr]">
            <div>
              <div className="flex items-center gap-3 text-cream">
                <Icon name="spiral" className="w-8 h-8 text-clay-soft" />
                <span className="font-serif text-3xl">{s.businessName}</span>
              </div>
              {s.tagline && <p className="mt-3 text-[11px] uppercase tracking-[0.28em] text-cream/60">{s.tagline}</p>}
              {s.description && <p className="mt-6 max-w-sm leading-relaxed">{s.description}</p>}
            </div>

            <div>
              <p className="text-[11px] uppercase tracking-[0.28em] text-cream/50 mb-4">{t.menu}</p>
              <ul className="space-y-2">
                {links.map((l) => (
                  <li key={l.href}>
                    <Link href={l.href} className="hover:text-cream transition-colors">
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <p className="text-[11px] uppercase tracking-[0.28em] text-cream/50 mb-4">{t.contact}</p>
              <ul className="space-y-2 break-words">
                {s.email && (
                  <li>
                    <a className="hover:text-cream transition-colors" href={`mailto:${s.email}`} data-tina-field={tinaField(s, "email")}>
                      {s.email}
                    </a>
                  </li>
                )}
                {s.phone && (
                  <li>
                    <a className="hover:text-cream transition-colors" href={`tel:${s.phone.replace(/[^\d+]/g, "")}`} data-tina-field={tinaField(s, "phone")}>
                      {s.phone}
                    </a>
                  </li>
                )}
                {s.whatsapp && (
                  <li>
                    <a className="hover:text-cream transition-colors" href={whatsappHref(s.whatsapp)} target="_blank" rel="noopener noreferrer">
                      WhatsApp
                    </a>
                  </li>
                )}
                {s.bookingUrl && /^https?:/.test(s.bookingUrl) && (
                  <li>
                    <a className="hover:text-cream transition-colors" href={s.bookingUrl} target="_blank" rel="noopener noreferrer">
                      {/hipsy\./.test(s.bookingUrl) ? t.bookViaHipsy : t.bookOnline}
                    </a>
                  </li>
                )}
                {instagram && (
                  <li>
                    <a className="hover:text-cream transition-colors" href={`https://instagram.com/${instagram}`} target="_blank" rel="noopener noreferrer">
                      @{instagram}
                    </a>
                  </li>
                )}
                {s.location && <li className="text-cream/60">{s.location}</li>}
              </ul>
            </div>
          </div>
          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-6 border-t border-cream/10 flex flex-wrap justify-between gap-2 text-xs text-cream/50">
            <span>
              © {new Date().getFullYear()} {s.businessName}
            </span>
            <a href="https://www.alexdevri.es" target="_blank" rel="noopener noreferrer" className="hover:text-cream/80">
              {t.madeBy}
            </a>
          </div>
        </footer>
      </div>
    </SiteContext.Provider>
    </LangContext.Provider>
  );
}
