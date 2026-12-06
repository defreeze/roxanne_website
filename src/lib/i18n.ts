/**
 * The site is in Dutch by default, with an English version under /en.
 * Page texts live in the CMS (English copies under content/<collection>/en/);
 * the fixed labels on buttons and links are here.
 */
export type Lang = "nl" | "en";

export const LANGS: Lang[] = ["nl", "en"];

const nl = {
  bookSession: "Boek een sessie",
  viewOfferings: "Bekijk het aanbod",
  moreAboutMe: "Meer over mij",
  viewAllSessions: "Bekijk alle sessies",
  readReviews: "Lees de ervaringen",
  askQuestion: "Stel een vraag",
  readMore: "Lees meer",
  allSessions: "Alle sessies",
  alsoOffered: "Ook in het aanbod",
  schedule: "Agenda",
  viewScheduleHipsy: "Bekijk de agenda op Hipsy",
  viewSchedule: "Bekijk de agenda",
  questions: "Vragen",
  background: "Achtergrond",
  inspiration: "Inspiratie",
  email: "E-mail",
  phone: "Telefoon",
  sendMessage: "Stuur een bericht",
  bookOnline: "Online boeken",
  viaHipsy: "Via Hipsy",
  bookingPage: "Boekingspagina",
  bookViaHipsy: "Boeken via Hipsy",
  place: "Plaats",
  availability: "Beschikbaarheid",
  menu: "Menu",
  contact: "Contact",
  openMenu: "Menu openen",
  closeMenu: "Menu sluiten",
  madeBy: "Website door de Vries",
  navHome: "Home",
  navServices: "Aanbod",
  navAbout: "Over mij",
  navContact: "Contact",
  followInstagram: "Follow me on Instagram",
  instagramPost: (i: number, handle: string) => `Instagram-post ${i} van @${handle}`,
  nextPost: "Volgende post",
  prevPost: "Vorige post",
  notFoundTitle: "Deze pagina bestaat niet",
  notFoundText: "Adem even in, en laten we de weg terug vinden.",
  backHome: "Terug naar home",
  language: "Taal",
  switchTo: "Bekijk deze pagina in het Engels",
};

export type Dict = typeof nl;

const en: Dict = {
  bookSession: "Book a session",
  viewOfferings: "View the offerings",
  moreAboutMe: "More about me",
  viewAllSessions: "View all sessions",
  readReviews: "Read the reviews",
  askQuestion: "Ask a question",
  readMore: "Read more",
  allSessions: "All sessions",
  alsoOffered: "Also on offer",
  schedule: "Calendar",
  viewScheduleHipsy: "View the calendar on Hipsy",
  viewSchedule: "View the calendar",
  questions: "Questions",
  background: "Background",
  inspiration: "Inspiration",
  email: "Email",
  phone: "Phone",
  sendMessage: "Send a message",
  bookOnline: "Book online",
  viaHipsy: "Via Hipsy",
  bookingPage: "Booking page",
  bookViaHipsy: "Book via Hipsy",
  place: "Location",
  availability: "Availability",
  menu: "Menu",
  contact: "Contact",
  openMenu: "Open menu",
  closeMenu: "Close menu",
  madeBy: "Website by de Vries",
  navHome: "Home",
  navServices: "Offerings",
  navAbout: "About me",
  navContact: "Contact",
  followInstagram: "Follow me on Instagram",
  instagramPost: (i: number, handle: string) => `Instagram post ${i} by @${handle}`,
  nextPost: "Next post",
  prevPost: "Previous post",
  notFoundTitle: "This page doesn't exist",
  notFoundText: "Take a breath, and let's find the way back.",
  backHome: "Back to home",
  language: "Language",
  switchTo: "View this page in Dutch",
};

export const DICTS: Record<Lang, Dict> = { nl, en };

/** A site path in the given language: "/services" stays as is in Dutch and becomes "/en/services" in English. */
export function localize(path: string, lang: Lang): string {
  if (lang === "nl" || !path.startsWith("/")) return path;
  return path === "/" ? "/en" : `/en${path}`;
}

/** The language of a path, and the same page in the other language. */
export function langOfPath(pathname: string | null | undefined): Lang {
  return pathname === "/en" || pathname?.startsWith("/en/") ? "en" : "nl";
}

export function switchPath(pathname: string | null | undefined, to: Lang): string {
  const p = pathname || "/";
  const base = langOfPath(p) === "en" ? p.replace(/^\/en/, "") || "/" : p;
  return localize(base, to);
}

/** Where a language's CMS files live, relative to each collection's folder. */
export const contentPrefix = (lang: Lang) => (lang === "en" ? "en/" : "");
