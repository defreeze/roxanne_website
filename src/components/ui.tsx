"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import { bookingHref, useLang, useSite } from "./site-context";

export function Container({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return <div className={`mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 ${className}`}>{children}</div>;
}

/** Fades its content up into view when scrolled to. */
export function Reveal({
  children,
  className = "",
  delay = 0,
  as: Tag = "div",
  ...rest
}: {
  children: React.ReactNode;
  className?: string;
  delay?: number;
  as?: "div" | "section" | "article" | "li" | "figure" | "blockquote";
} & React.HTMLAttributes<HTMLElement>) {
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          el.setAttribute("data-shown", "");
          io.disconnect();
        }
      },
      { rootMargin: "0px 0px -8% 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);
  const Comp = Tag as React.ElementType;
  return (
    <Comp ref={ref} data-reveal="" className={className} style={{ transitionDelay: `${delay}ms` }} {...rest}>
      {children}
    </Comp>
  );
}

export function Eyebrow({ children, field, className = "" }: { children?: React.ReactNode; field?: string; className?: string }) {
  if (!children) return null;
  return (
    <p className={`text-xs sm:text-[13px] font-normal uppercase tracking-[0.28em] text-clay ${className}`} data-tina-field={field}>
      {children}
    </p>
  );
}

export function Heading({
  children,
  as: Tag = "h2",
  className = "",
  field,
}: {
  children: React.ReactNode;
  as?: "h1" | "h2" | "h3";
  className?: string;
  field?: string;
}) {
  const size =
    Tag === "h1"
      ? "text-[2.75rem] leading-[1.05] sm:text-6xl lg:text-7xl"
      : Tag === "h2"
        ? "text-4xl leading-[1.1] md:text-5xl"
        : "text-2xl md:text-3xl leading-tight";
  return (
    <Tag className={`font-serif font-light tracking-tight text-balance ${size} ${className}`} data-tina-field={field}>
      {children}
    </Tag>
  );
}

const isExternal = (href: string) => /^https?:\/\//.test(href);

export function ButtonLink({
  href,
  children,
  variant = "primary",
  className = "",
  ...rest
}: {
  href: string;
  children: React.ReactNode;
  variant?: "primary" | "secondary" | "light";
} & React.AnchorHTMLAttributes<HTMLAnchorElement>) {
  const styles = {
    primary: "bg-forest text-cream hover:bg-sage-dark",
    secondary: "border border-foreground/25 text-foreground hover:border-foreground/60 hover:bg-foreground/[0.03]",
    light: "bg-cream text-forest hover:bg-sand",
  }[variant];
  return (
    <Link
      href={href}
      target={isExternal(href) ? "_blank" : undefined}
      rel={isExternal(href) ? "noopener noreferrer" : undefined}
      className={`inline-flex items-center justify-center gap-2 rounded-full px-7 py-3.5 text-[13px] font-normal uppercase tracking-[0.16em] transition-colors duration-300 ${styles} ${className}`}
      {...rest}
    >
      {children}
    </Link>
  );
}

/** "Book" button: goes to the booking tool when set, otherwise to the contact page. */
export function BookButton({ variant = "primary", label }: { variant?: "primary" | "secondary" | "light"; label?: string }) {
  const s = useSite();
  const { lang, t } = useLang();
  return (
    <ButtonLink href={bookingHref(s, lang)} variant={variant}>
      {label || s.bookingLabel || t.bookSession}
    </ButtonLink>
  );
}

/** Image from the editor's media library. Falls back to a soft block when empty. */
export function Photo({
  src,
  alt,
  className = "",
  field,
  eager = false,
}: {
  src?: string | null;
  alt: string;
  className?: string;
  field?: string;
  eager?: boolean;
}) {
  if (!src) return <div className={`bg-surface ${className}`} data-tina-field={field} />;
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt={alt}
      className={`object-cover bg-surface ${className}`}
      loading={eager ? "eager" : "lazy"}
      data-tina-field={field}
    />
  );
}

/** A small hand-drawn style divider: line · spiral · line. */
export function Ornament({ className = "" }: { className?: string }) {
  return (
    <div className={`flex items-center justify-center gap-4 text-sage ${className}`} aria-hidden>
      <span className="h-px w-12 bg-current opacity-40" />
      <Icon name="spiral" className="w-6 h-6" />
      <span className="h-px w-12 bg-current opacity-40" />
    </div>
  );
}

const ICON_PATHS: Record<string, React.ReactNode> = {
  // A spiral of about two and a half turns, opening out to the lower right.
  spiral: (
    <>
      <path d="M11.42 12.11L11.51 12.15L11.59 12.19L11.68 12.24L11.76 12.31L11.83 12.38L11.91 12.46L11.97 12.55L12.03 12.65L12.09 12.76L12.13 12.87L12.17 13.00L12.19 13.13L12.21 13.26L12.21 13.40L12.20 13.54L12.18 13.69L12.14 13.83L12.09 13.98L12.03 14.12L11.95 14.27L11.86 14.40L11.76 14.54L11.64 14.67L11.51 14.79L11.36 14.90L11.21 15.00L11.04 15.09L10.86 15.16L10.67 15.23L10.47 15.28L10.27 15.31L10.06 15.32L9.84 15.32L9.63 15.30L9.41 15.26L9.18 15.21L8.97 15.13L8.75 15.03L8.54 14.92L8.33 14.78L8.14 14.63L7.95 14.46L7.77 14.27L7.61 14.06L7.47 13.84L7.34 13.60L7.22 13.35L7.13 13.08L7.06 12.81L7.01 12.52L6.98 12.23L6.97 11.93L6.99 11.63L7.04 11.33L7.11 11.02L7.20 10.72L7.32 10.42L7.47 10.13L7.64 9.85L7.84 9.58L8.06 9.32L8.30 9.08L8.56 8.85L8.85 8.65L9.16 8.46L9.48 8.30L9.82 8.16L10.17 8.05L10.54 7.97L10.92 7.91L11.30 7.89L11.69 7.89L12.08 7.93L12.48 8.00L12.87 8.10L13.25 8.24L13.63 8.40L14.00 8.60L14.36 8.83L14.70 9.09L15.02 9.37L15.32 9.69L15.60 10.03L15.85 10.40L16.08 10.79L16.28 11.21L16.44 11.64L16.57 12.08L16.67 12.55L16.73 13.02L16.75 13.50L16.74 13.98L16.68 14.47L16.59 14.96L16.46 15.44L16.28 15.91L16.07 16.38L15.82 16.83L15.53 17.26L15.21 17.67L14.85 18.06L14.46 18.43L14.04 18.76L13.59 19.06L13.11 19.33L12.60 19.57L12.08 19.76L11.54 19.91L10.98 20.02L10.41 20.09L9.83 20.11L9.25 20.09L8.66 20.02L8.08 19.90L7.50 19.74L6.94 19.53L6.39 19.27L5.85 18.97L5.34 18.62L4.85 18.23L4.39 17.80L3.96 17.34L3.57 16.83L3.21 16.30L2.90 15.73L2.63 15.13L2.40 14.51L2.22 13.87L2.10 13.21L2.02 12.54L2.00 11.86L2.03 11.18L2.12 10.49L2.26 9.81L2.45 9.14L2.70 8.48L3.00 7.84L3.35 7.22L3.76 6.62L4.21 6.05L4.71 5.52L5.26 5.02L5.84 4.57L6.47 4.16L7.12 3.79L7.81 3.48L8.53 3.22L9.27 3.02L10.03 2.88L10.80 2.79L11.59 2.77L12.37 2.80L13.16 2.90L13.94 3.06L14.71 3.29L15.47 3.57L16.21 3.92L16.92 4.32L17.60 4.79L18.25 5.31L18.86 5.88L19.43 6.50L19.95 7.17L20.41 7.88L20.83 8.63L21.18 9.41L21.48 10.23L21.71 11.07L21.87 11.93L21.97 12.81L22.00 13.69L21.96 14.59L21.85 15.48L21.67 16.36L21.41 17.24L21.09 18.09L20.70 18.93L20.25 19.73L19.72 20.50L19.14 21.23" strokeWidth="1.3" />
    </>
  ),
  sun: (
    <>
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2.5v2.2M12 19.3v2.2M2.5 12h2.2M19.3 12h2.2M5.3 5.3l1.5 1.5M17.2 17.2l1.5 1.5M5.3 18.7l1.5-1.5M17.2 6.8l1.5-1.5" />
    </>
  ),
  moon: <path d="M19.5 14.5A7.8 7.8 0 0 1 9.5 4.5a7.8 7.8 0 1 0 10 10z" />,
  leaf: (
    <>
      <path d="M5 19c0-8 5-14 14-14c0 9-6 14-14 14z" />
      <path d="M5 19l8.5-8.5" />
    </>
  ),
  wave: <path d="M3 9.5c3-3 6 3 9 0s6 3 9 0M3 14.5c3-3 6 3 9 0s6 3 9 0" />,
  heart: <path d="M12 20s-7.5-4.6-7.5-10.2A4.1 4.1 0 0 1 12 7.4a4.1 4.1 0 0 1 7.5 2.4C19.5 15.4 12 20 12 20z" />,
  sparkle: (
    <>
      <path d="M12 3.5l1.7 5.8l5.8 1.7l-5.8 1.7L12 18.5l-1.7-5.8L4.5 11l5.8-1.7z" />
      <path d="M18.5 16.5l.6 1.9l1.9.6l-1.9.6l-.6 1.9l-.6-1.9l-1.9-.6l1.9-.6z" />
    </>
  ),
};

export function Icon({ name, className = "w-6 h-6" }: { name?: string | null; className?: string }) {
  const path = ICON_PATHS[name || "spiral"] ?? ICON_PATHS.spiral;
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.1" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden>
      {path}
    </svg>
  );
}
