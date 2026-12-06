"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import { bookingHref, useSite } from "./site-context";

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
  return (
    <ButtonLink href={bookingHref(s)} variant={variant}>
      {label || s.bookingLabel || "Boek een sessie"}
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
  // A spiral of light curling inward, after the spiral in Roxanne's home photo.
  spiral: (
    <>
      <path d="M7.65 14.85C7.62 14.80 7.54 14.65 7.51 14.54C7.47 14.43 7.45 14.31 7.44 14.19C7.43 14.07 7.44 13.94 7.46 13.81C7.49 13.69 7.52 13.56 7.58 13.43C7.63 13.31 7.71 13.18 7.79 13.07C7.88 12.96 7.99 12.84 8.11 12.75C8.23 12.66 8.36 12.57 8.51 12.50C8.66 12.43 8.82 12.38 8.98 12.35C9.15 12.31 9.33 12.30 9.51 12.31C9.69 12.32 9.88 12.34 10.06 12.40C10.25 12.45 10.43 12.53 10.61 12.63C10.78 12.73 10.96 12.86 11.11 13.01C11.26 13.16 11.41 13.33 11.53 13.52C11.65 13.71 11.76 13.93 11.83 14.16C11.91 14.38 11.96 14.63 11.98 14.88C12.00 15.13 12.00 15.40 11.96 15.67C11.91 15.93 11.84 16.21 11.73 16.47C11.62 16.73 11.48 16.99 11.30 17.23C11.12 17.47 10.90 17.71 10.66 17.91C10.42 18.11 10.14 18.30 9.84 18.45C9.53 18.59 9.20 18.71 8.85 18.79C8.51 18.86 8.13 18.90 7.76 18.89C7.38 18.88 6.99 18.83 6.60 18.73C6.22 18.62 5.83 18.47 5.46 18.27C5.09 18.06 4.73 17.81 4.40 17.50C4.08 17.20 3.76 16.85 3.51 16.45C3.25 16.06 3.02 15.62 2.85 15.15C2.68 14.68 2.55 14.17 2.50 13.65C2.45 13.12 2.45 12.56 2.52 12.01C2.60 11.46 2.74 10.88 2.95 10.34C3.17 9.79 3.46 9.23 3.82 8.73C4.18 8.22 4.62 7.72 5.12 7.29C5.61 6.85 6.19 6.45 6.81 6.13C7.43 5.82 8.12 5.55 8.84 5.37C9.56 5.20 10.33 5.10 11.11 5.11C11.90 5.11 12.72 5.20 13.52 5.40C14.32 5.60 15.15 5.90 15.92 6.31C16.70 6.72 17.47 7.23 18.16 7.85C18.85 8.46 19.52 9.19 20.07 9.99C20.63 10.80 21.26 12.23 21.50 12.68" />
      <circle cx="20.6" cy="3.4" r="0.7" fill="currentColor" stroke="none" />
      <circle cx="3.2" cy="20.6" r="0.55" fill="currentColor" stroke="none" />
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
