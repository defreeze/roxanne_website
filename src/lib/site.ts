/**
 * The site's public address, for the sitemap, share previews and Google's business details.
 * When the site moves to its own domain, set NEXT_PUBLIC_SITE_URL (or change the fallback here).
 */
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "https://roxanne-healing.web.app").replace(/\/$/, "");

export const absoluteUrl = (path: string) => (/^https?:\/\//.test(path) ? path : `${SITE_URL}${path.startsWith("/") ? "" : "/"}${path}`);

/** The image shown when a page is shared on WhatsApp, Instagram, Facebook and the like (1200×630). */
export const SHARE_IMAGE = "/og-image.jpg";
