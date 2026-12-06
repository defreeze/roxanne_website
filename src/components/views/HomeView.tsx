"use client";

import Link from "next/link";
import { tinaField, useTina } from "tinacms/dist/react";
import type { HomeQuery, ServiceConnectionQuery } from "../../../tina/__generated__/types";
import { sortServices, type TinaProps } from "@/lib/tina";
import { useSite } from "@/components/site-context";
import { BookButton, ButtonLink, Container, Eyebrow, Heading, Icon, Ornament, Photo, Reveal } from "@/components/ui";
import { InstagramFeed } from "@/components/InstagramFeed";

export function HomeView(props: {
  home: TinaProps<HomeQuery>;
  services: TinaProps<ServiceConnectionQuery>;
}) {
  const home = useTina(props.home).data.home;
  const site = useSite();
  const services = sortServices(useTina(props.services).data.serviceConnection.edges).filter((s) => s.featured);
  const highlights = (home.highlights ?? []).filter((h) => h?.title);
  const testimonials = (home.testimonials ?? []).filter((t) => t?.quote);
  // Hipsy pages have a reviews section; link straight to it.
  const reviewsHref = site.bookingUrl
    ? /hipsy\./.test(site.bookingUrl)
      ? `${site.bookingUrl.split("#")[0]}#reviews`
      : site.bookingUrl
    : "/contact";

  return (
    <>
      {/* Hero */}
      {/* overflow-clip (not hidden) so the sticky headline still works. */}
      <section className="relative overflow-clip">
        <Container className="relative pt-10 md:pt-16 pb-20 md:pb-28 grid gap-12 md:grid-cols-[1.15fr_1fr] md:items-start">
          {/* The intro on the right is long: keep the headline at the top, next to the photo, and let it follow while scrolling. */}
          <Reveal className="md:sticky md:top-32 md:pt-16">
            <Eyebrow field={tinaField(home, "heroEyebrow")}>{home.heroEyebrow}</Eyebrow>
            <Heading as="h1" className="mt-6" field={tinaField(home, "heroTitle")}>
              {home.heroTitle}
            </Heading>
            {home.heroText && (
              <p className="mt-7 max-w-xl text-lg md:text-xl leading-relaxed text-muted text-pretty" data-tina-field={tinaField(home, "heroText")}>
                {home.heroText}
              </p>
            )}
            <div className="mt-10 flex flex-wrap gap-3">
              <BookButton />
              <ButtonLink href="/services" variant="secondary">
                Bekijk het aanbod
              </ButtonLink>
            </div>
          </Reveal>
          <Reveal delay={150} className="relative mx-auto w-full max-w-md text-center">
            <div
              aria-hidden
              className="absolute left-1/2 top-0 -translate-x-1/2 -translate-y-16 w-[36rem] h-[36rem] max-w-[150%] rounded-full bg-[radial-gradient(circle,#ecd3c4_0%,transparent_65%)] opacity-80"
            />
            <div className="relative mx-auto max-w-[20rem]">
              <div aria-hidden className="absolute -inset-2.5 rounded-[1.5rem] border border-clay-soft/50" />
              <Photo
                src={home.heroImage}
                alt=""
                eager
                className="relative w-full aspect-square rounded-[1.25rem]"
                field={tinaField(home, "heroImage")}
              />
            </div>
            {home.heroIntro && (
              <div
                className="relative mt-9 space-y-4 font-serif text-[1.2rem] leading-relaxed text-foreground/85 text-pretty"
                data-tina-field={tinaField(home, "heroIntro")}
              >
                {/* A blank line in the editor starts a new paragraph; single line breaks are kept. */}
                {home.heroIntro.split(/\n\s*\n/).map((para, i) => (
                  <p key={i} className="whitespace-pre-line">
                    {para.trim()}
                  </p>
                ))}
              </div>
            )}
            <Link
              href="/about"
              className="relative mt-7 inline-flex items-center gap-2 text-[13px] uppercase tracking-[0.16em] text-sage-dark border-b border-sage-dark/40 pb-1 hover:border-sage-dark"
            >
              Meer over mij <span aria-hidden>→</span>
            </Link>
          </Reveal>
        </Container>
      </section>

      {/* Pillars */}
      {highlights.length > 0 && (
        <section className="bg-sand">
          <Container className="py-16 md:py-20 grid gap-12 sm:grid-cols-3">
            {highlights.map((h, i) => (
              <Reveal key={i} delay={i * 120} className="text-center" data-tina-field={tinaField(h!)}>
                <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-full border border-sage/40 text-sage-dark">
                  <Icon name={h!.icon} className="w-7 h-7" />
                </div>
                <h3 className="font-serif text-3xl">{h!.title}</h3>
                {h!.text && <p className="mt-3 text-muted leading-relaxed max-w-xs mx-auto">{h!.text}</p>}
              </Reveal>
            ))}
          </Container>
        </section>
      )}

      {/* Offerings */}
      {services.length > 0 && (
        <section className="mt-24 md:mt-36">
          <Container>
            <Reveal className="text-center max-w-2xl mx-auto">
              <Eyebrow field={tinaField(home, "servicesEyebrow")}>{home.servicesEyebrow}</Eyebrow>
              <Heading className="mt-5" field={tinaField(home, "servicesTitle")}>
                {home.servicesTitle}
              </Heading>
              {home.servicesText && (
                <p className="mt-5 text-lg text-muted leading-relaxed" data-tina-field={tinaField(home, "servicesText")}>
                  {home.servicesText}
                </p>
              )}
            </Reveal>
            <div className={`mt-14 grid gap-10 sm:grid-cols-2 ${services.length === 4 ? "lg:grid-cols-4 lg:gap-7" : "lg:grid-cols-3"}`}>
              {services.map((s, i) => (
                <Reveal as="article" key={s.id} delay={i * 120}>
                  <Link href={`/services/${s._sys.filename}`} className="group block">
                    <div className="overflow-hidden arch">
                      <Photo
                        src={s.image}
                        alt={s.title}
                        className="w-full aspect-[4/5] arch transition-transform duration-700 group-hover:scale-[1.04]"
                        field={tinaField(s, "image")}
                      />
                    </div>
                    <div className="mt-6 text-center px-2">
                      <h3 className="font-serif text-3xl group-hover:text-sage-dark transition-colors" data-tina-field={tinaField(s, "title")}>
                        {s.title}
                      </h3>
                      {s.summary && (
                        <p className="mt-3 text-muted leading-relaxed" data-tina-field={tinaField(s, "summary")}>
                          {s.summary}
                        </p>
                      )}
                      {/* Prices are on the session pages, not on the home page. */}
                      {s.duration && (
                        <p className="mt-4 text-[12px] uppercase tracking-[0.16em] text-clay" data-tina-field={tinaField(s, "duration")}>
                          {s.duration}
                        </p>
                      )}
                    </div>
                  </Link>
                </Reveal>
              ))}
            </div>
            <div className="mt-14 text-center">
              <ButtonLink href="/services" variant="secondary">
                Bekijk alle sessies
              </ButtonLink>
            </div>
          </Container>
        </section>
      )}

      {/* Testimonials */}
      {(testimonials.length > 0 || home.reviewsNote) && (
        <section className="mt-24 md:mt-36 bg-sage-dark text-cream">
          <Container className="py-20 md:py-28">
            <Reveal className="text-center">
              <Icon name="spiral" className="w-9 h-9 mx-auto text-clay-soft" />
              {home.testimonialsTitle && (
                <h2 className="mt-5 font-serif font-light text-4xl md:text-5xl" data-tina-field={tinaField(home, "testimonialsTitle")}>
                  {home.testimonialsTitle}
                </h2>
              )}
            </Reveal>
            {testimonials.length > 0 && (
            <div className={`mt-14 grid gap-12 ${testimonials.length > 1 ? "md:grid-cols-3" : "max-w-2xl mx-auto"}`}>
              {testimonials.map((t, i) => (
                <Reveal as="figure" key={i} delay={i * 120} className="text-center" data-tina-field={tinaField(t!)}>
                  <blockquote className="font-serif italic text-2xl leading-snug text-cream/95">“{t!.quote}”</blockquote>
                  {t!.name && (
                    <figcaption className="mt-5 text-[12px] uppercase tracking-[0.24em] text-cream/60">{t!.name}</figcaption>
                  )}
                </Reveal>
              ))}
            </div>
            )}
            {home.reviewsNote && (
              <Reveal className="mt-10 text-center">
                <a
                  href={reviewsHref}
                  target={site.bookingUrl ? "_blank" : undefined}
                  rel={site.bookingUrl ? "noopener noreferrer" : undefined}
                  className="inline-flex flex-col items-center gap-3 group"
                >
                  {home.reviewsImage ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={home.reviewsImage}
                      alt=""
                      className="w-36 md:w-44 h-auto mb-3 drop-shadow-[0_10px_24px_rgba(0,0,0,0.25)] transition-transform duration-500 group-hover:-rotate-3 group-hover:scale-105"
                      data-tina-field={tinaField(home, "reviewsImage")}
                    />
                  ) : null}
                  <span className="flex gap-2 text-clay-soft" aria-label="5 van de 5">
                    {[0, 1, 2, 3, 4].map((i) => (
                      <svg key={i} viewBox="0 0 24 24" className="w-6 h-6 md:w-7 md:h-7" fill="currentColor" aria-hidden="true">
                        <path d="M12 20s-7.5-4.6-7.5-10.2A4.1 4.1 0 0 1 12 7.4a4.1 4.1 0 0 1 7.5 2.4C19.5 15.4 12 20 12 20z" />
                      </svg>
                    ))}
                  </span>
                  <span className="font-serif italic text-2xl md:text-3xl text-cream/95" data-tina-field={tinaField(home, "reviewsNote")}>
                    {home.reviewsNote}
                  </span>
                  <span className="text-[12px] uppercase tracking-[0.2em] text-cream/60 group-hover:text-cream transition-colors">
                    Lees de ervaringen →
                  </span>
                </a>
              </Reveal>
            )}
          </Container>
        </section>
      )}

      {/* Closing */}
      <Container className="mt-24 md:mt-36">
        <Reveal className="relative overflow-hidden rounded-[2rem] bg-sand px-6 py-16 md:py-24 text-center">
          <div
            aria-hidden
            className="absolute left-1/2 -bottom-48 -translate-x-1/2 w-[36rem] h-[36rem] rounded-full bg-[radial-gradient(circle,#ecd3c4_0%,transparent_65%)]"
          />
          <div className="relative">
            <Ornament />
            {home.closingTitle && (
              <Heading className="mt-8" field={tinaField(home, "closingTitle")}>
                {home.closingTitle}
              </Heading>
            )}
            {home.closingText && (
              <p className="mt-5 max-w-xl mx-auto text-lg text-muted leading-relaxed" data-tina-field={tinaField(home, "closingText")}>
                {home.closingText}
              </p>
            )}
            <div className="mt-10 flex flex-wrap justify-center gap-3">
              <BookButton />
              <ButtonLink href="/contact" variant="secondary">
                Stel een vraag
              </ButtonLink>
            </div>
          </div>
        </Reveal>
      </Container>

      <InstagramFeed />
    </>
  );
}
