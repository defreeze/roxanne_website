"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { tinaField } from "tinacms/dist/react";
import { useLang, useSite } from "./site-context";
import { Container, Heading, Photo, Reveal } from "./ui";

function InstagramIcon({ className = "w-5 h-5" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.3" className={className} aria-hidden>
      <rect x="3.5" y="3.5" width="17" height="17" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.2" cy="6.8" r="0.9" fill="currentColor" stroke="none" />
    </svg>
  );
}

type Post = { image: string; url: string };

/** Posts from a Behold feed (behold.so). Handles both its current and its older JSON shape. */
type BeholdPost = {
  permalink?: string;
  mediaType?: string;
  mediaUrl?: string;
  thumbnailUrl?: string;
  sizes?: { medium?: { mediaUrl?: string } };
};
function fromBehold(json: unknown): Post[] {
  const list = (Array.isArray(json) ? json : (json as { posts?: unknown })?.posts) as BeholdPost[] | undefined;
  if (!Array.isArray(list)) return [];
  return list
    .map((p) => ({
      image: p.sizes?.medium?.mediaUrl || (p.mediaType === "VIDEO" ? p.thumbnailUrl : p.mediaUrl) || p.thumbnailUrl || "",
      url: p.permalink || "",
    }))
    .filter((p) => p.image);
}

/**
 * "Follow me on Instagram": a slowly rotating carousel of posts, at the bottom of the home and about pages.
 * With a feed link in Site settings it shows the account's latest posts, fetched in the visitor's browser,
 * so it stays current without a rebuild. Without one, or if the feed fails, it shows the posts listed in Site settings.
 */
export function InstagramFeed() {
  const s = useSite();
  const { t } = useLang();
  const handle = s.instagram?.replace(/^@/, "").trim();
  const profile = handle ? `https://www.instagram.com/${handle}/` : "";
  const manual: Post[] = (s.instagramPosts ?? [])
    .filter((p) => p?.image)
    .map((p) => ({ image: p!.image!, url: p!.url?.trim() || "" }));
  const feedUrl = s.instagramFeedUrl?.trim();
  const [live, setLive] = useState<Post[] | null>(null);

  useEffect(() => {
    if (!feedUrl) return setLive(null);
    let cancelled = false;
    fetch(feedUrl)
      .then((r) => (r.ok ? r.json() : Promise.reject(r.status)))
      .then((json) => !cancelled && setLive(fromBehold(json).slice(0, 8)))
      .catch(() => !cancelled && setLive(null));
    return () => {
      cancelled = true;
    };
  }, [feedUrl]);

  const posts = live && live.length > 0 ? live : manual;

  const track = useRef<HTMLDivElement>(null);
  const [paused, setPaused] = useState(false);

  // Scroll one post along; past the last one, go back to the start.
  const step = useCallback((dir: 1 | -1) => {
    const el = track.current;
    if (!el) return;
    const item = el.querySelector<HTMLElement>("[data-post]");
    const width = item ? item.offsetWidth + parseFloat(getComputedStyle(el).columnGap || "0") : el.clientWidth;
    const atEnd = el.scrollLeft + el.clientWidth >= el.scrollWidth - 4;
    const atStart = el.scrollLeft <= 4;
    if (dir === 1 && atEnd) el.scrollTo({ left: 0, behavior: "smooth" });
    else if (dir === -1 && atStart) el.scrollTo({ left: el.scrollWidth, behavior: "smooth" });
    else el.scrollBy({ left: dir * width, behavior: "smooth" });
  }, []);

  useEffect(() => {
    if (paused || posts.length < 2) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = window.setInterval(() => step(1), 4000);
    return () => window.clearInterval(id);
  }, [paused, posts.length, step]);

  if (!handle || posts.length === 0) return null;

  return (
    <section className="mt-24 md:mt-36" aria-label="Instagram">
      <Container>
        <Reveal className="flex flex-col items-center text-center">
          <Heading field={tinaField(s, "instagramTitle")}>
            {s.instagramTitle || t.followInstagram}
          </Heading>
          <a
            href={profile}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-5 inline-flex items-center gap-2 text-sage-dark hover:text-forest transition-colors"
            data-tina-field={tinaField(s, "instagram")}
          >
            <InstagramIcon />
            <span className="border-b border-sage-dark/40 pb-0.5">@{handle}</span>
          </a>
        </Reveal>

        <div
          className="relative mt-12"
          onMouseEnter={() => setPaused(true)}
          onMouseLeave={() => setPaused(false)}
          onFocus={() => setPaused(true)}
          onBlur={() => setPaused(false)}
          onTouchStart={() => setPaused(true)}
        >
          <div
            ref={track}
            className="flex gap-4 md:gap-6 overflow-x-auto snap-x snap-mandatory scroll-smooth [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
            data-tina-field={tinaField(s, "instagramPosts")}
          >
            {posts.map((p, i) => (
              <a
                key={i}
                data-post
                href={p.url || profile}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={t.instagramPost(i + 1, handle)}
                className="group relative shrink-0 snap-start basis-[78%] sm:basis-[calc((100%-1rem)/2)] md:basis-[calc((100%-3rem)/3)] lg:basis-[calc((100%-4.5rem)/4)] overflow-hidden rounded-[1.25rem]"
              >
                <Photo src={p.image} alt="" className="w-full aspect-square transition-transform duration-700 group-hover:scale-[1.04]" />
                <span className="absolute inset-0 flex items-center justify-center bg-forest/0 text-cream opacity-0 transition-all duration-300 group-hover:bg-forest/35 group-hover:opacity-100 group-focus-visible:bg-forest/35 group-focus-visible:opacity-100">
                  <InstagramIcon className="w-8 h-8" />
                </span>
              </a>
            ))}
          </div>

          {posts.length > 1 && (
            <div className="mt-6 flex justify-center gap-3">
              {([-1, 1] as const).map((dir) => (
                <button
                  key={dir}
                  type="button"
                  onClick={() => step(dir)}
                  aria-label={dir === 1 ? t.nextPost : t.prevPost}
                  className="grid place-items-center w-11 h-11 rounded-full border border-foreground/20 text-foreground/70 hover:border-foreground/50 hover:text-foreground transition-colors"
                >
                  <span aria-hidden>{dir === 1 ? "→" : "←"}</span>
                </button>
              ))}
            </div>
          )}
        </div>
      </Container>
    </section>
  );
}
