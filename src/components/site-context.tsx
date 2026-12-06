"use client";

import { createContext, useContext } from "react";
import type { SettingsQuery } from "../../tina/__generated__/types";
import { DICTS, localize, type Dict, type Lang } from "@/lib/i18n";

export type Settings = SettingsQuery["settings"];

export const SiteContext = createContext<Settings | null>(null);
export const LangContext = createContext<Lang>("nl");

/** Live (editor-aware) site settings, available to every page view. */
export function useSite(): Settings {
  const s = useContext(SiteContext);
  if (!s) throw new Error("useSite must be used inside SiteShell");
  return s;
}

/** The page's language, its fixed labels, and a helper for links within the site. */
export function useLang(): { lang: Lang; t: Dict; href: (path: string) => string } {
  const lang = useContext(LangContext);
  return { lang, t: DICTS[lang], href: (path: string) => localize(path, lang) };
}

/** Where "Book" buttons go: the external booking tool if set, otherwise the contact page. */
export function bookingHref(s: Settings, lang: Lang = "nl") {
  return s.bookingUrl?.trim() || localize("/contact", lang);
}

export function whatsappHref(number: string) {
  return `https://wa.me/${number.replace(/[^\d]/g, "")}`;
}

/** Fields the English settings file may set; anything it leaves empty comes from the Dutch settings. */
const TRANSLATED = ["businessName", "tagline", "description", "bookingLabel", "instagramTitle", "location"] as const;

export function mergeSettings(base: Settings, local: Settings | null | undefined): Settings {
  if (!local) return base;
  const out = { ...base } as Settings;
  for (const key of TRANSLATED) {
    const v = local[key];
    if (typeof v === "string" && v.trim()) (out as Record<string, unknown>)[key] = v;
  }
  if (local.nav) {
    // Start from the English nav, so it keeps its own editor link, and fill empty labels from the Dutch one.
    const nav = { ...local.nav } as Record<string, unknown>;
    for (const [k, v] of Object.entries(base.nav ?? {}))
      if (typeof v === "string" && !(typeof nav[k] === "string" && (nav[k] as string).trim())) nav[k] = v;
    (out as Record<string, unknown>).nav = nav;
  }
  return out;
}
