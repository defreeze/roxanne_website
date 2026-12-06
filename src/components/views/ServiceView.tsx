"use client";

import Link from "next/link";
import { tinaField, useTina } from "tinacms/dist/react";
import { TinaMarkdown } from "tinacms/dist/rich-text";
import type { ServiceConnectionQuery, ServiceQuery } from "../../../tina/__generated__/types";
import { sortServices, type TinaProps } from "@/lib/tina";
import { useLang } from "@/components/site-context";
import { BookButton, ButtonLink, Container, Eyebrow, Heading, Icon, Ornament, Photo, Reveal } from "@/components/ui";

/** Links in the text: other websites open in a new tab, so visitors keep this site open. */
function RichLink(props?: { url?: string; children?: React.ReactNode }) {
  const url = props?.url ?? "";
  const external = /^https?:\/\//.test(url);
  return (
    <a href={url} target={external ? "_blank" : undefined} rel={external ? "noopener noreferrer" : undefined}>
      {props?.children}
    </a>
  );
}

/** A page for one session, reached from the "Aanbod" menu. */
export function ServiceView(props: { service: TinaProps<ServiceQuery>; services: TinaProps<ServiceConnectionQuery> }) {
  const s = useTina(props.service).data.service;
  const { lang, t, href } = useLang();
  const others = sortServices(useTina(props.services).data.serviceConnection.edges, lang).filter((o) => o._sys.filename !== s._sys.filename);
  // The session's own button replaces "Boek een sessie", e.g. for coaching, which isn't booked on Hipsy.
  const ctaUrl = s.ctaUrl?.trim();
  const cta =
    ctaUrl && s.ctaLabel ? (
      <ButtonLink href={ctaUrl} data-tina-field={tinaField(s, "ctaLabel")}>
        {s.ctaLabel} <span aria-hidden>→</span>
      </ButtonLink>
    ) : null;

  return (
    <>
      <section className="relative overflow-hidden">
        <div
          aria-hidden
          className="absolute left-1/2 -top-64 -translate-x-1/2 w-[44rem] h-[44rem] rounded-full bg-[radial-gradient(circle,#ecd3c4_0%,transparent_62%)] opacity-60"
        />
        <Container className="relative pt-10 md:pt-16">
          <Link
            href={href("/services")}
            className="inline-flex items-center gap-2 text-[13px] uppercase tracking-[0.16em] text-muted hover:text-foreground transition-colors"
          >
            <span aria-hidden>←</span> {t.allSessions}
          </Link>
        </Container>
        <Container className="relative pt-10 pb-8 grid gap-12 md:gap-16 md:grid-cols-[1fr_1.1fr] md:items-start">
          <Reveal className="mx-auto w-full max-w-md md:sticky md:top-28">
            <Photo src={s.image} alt={s.title} eager className="w-full aspect-[4/5] arch" field={tinaField(s, "image")} />
          </Reveal>
          <Reveal delay={100}>
            <div className="flex items-center gap-3 text-sage">
              <Icon name={s.icon} className="w-7 h-7" />
              <span className="h-px w-10 bg-sage/40" />
            </div>
            <Heading as="h1" className="mt-5" field={tinaField(s, "title")}>
              {s.title}
            </Heading>
            {s.summary && (
              <p className="mt-6 text-lg md:text-xl leading-relaxed text-muted text-pretty" data-tina-field={tinaField(s, "summary")}>
                {s.summary}
              </p>
            )}
            {(s.price || s.duration) && (
              <div className="mt-6 flex flex-wrap gap-2">
                {s.duration && (
                  <span className="rounded-full bg-sand px-4 py-1.5 text-sm" data-tina-field={tinaField(s, "duration")}>
                    {s.duration}
                  </span>
                )}
                {s.price && (
                  <span className="rounded-full bg-sand px-4 py-1.5 text-sm font-normal" data-tina-field={tinaField(s, "price")}>
                    {s.price}
                  </span>
                )}
              </div>
            )}
            {/* A session's own button (e.g. a webinar) sits right next to the start of the text as well as at the end. */}
            {cta && <div className="mt-7">{cta}</div>}
            <div className="rich-text mt-8 text-foreground/85" data-tina-field={tinaField(s, "body")}>
              <TinaMarkdown content={s.body} components={{ a: RichLink }} />
            </div>
            <div className="mt-10 flex flex-wrap gap-3">
              {cta ?? <BookButton />}
              <ButtonLink href={href("/contact")} variant="secondary">
                {t.askQuestion}
              </ButtonLink>
            </div>
          </Reveal>
        </Container>
      </section>

      {others.length > 0 && (
        <Container className="mt-24 md:mt-32">
          <Reveal className="text-center">
            <Ornament />
            <Eyebrow className="mt-8">{t.alsoOffered}</Eyebrow>
          </Reveal>
          <div className={`mt-10 grid gap-6 mx-auto ${others.length >= 3 ? "md:grid-cols-3 max-w-6xl" : "sm:grid-cols-2 max-w-4xl"}`}>
            {others.map((o, i) => (
              <Reveal key={o.id} delay={i * 100}>
                <Link
                  href={href(`/services/${o._sys.filename}`)}
                  className="group flex items-center gap-5 rounded-[1.25rem] bg-sand p-4 pr-6 hover:bg-surface transition-colors"
                >
                  <Photo src={o.image} alt="" className="w-20 h-20 shrink-0 rounded-[0.9rem]" />
                  <span className="min-w-0">
                    <span className="block font-serif text-2xl leading-tight group-hover:text-sage-dark transition-colors">{o.title}</span>
                    {o.duration && <span className="mt-1 block text-sm text-muted">{o.duration}</span>}
                  </span>
                  <span aria-hidden className="ml-auto text-sage-dark transition-transform group-hover:translate-x-1">
                    →
                  </span>
                </Link>
              </Reveal>
            ))}
          </div>
        </Container>
      )}
    </>
  );
}
