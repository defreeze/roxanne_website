import type { Metadata } from "next";
import { Cormorant_Garamond, Jost } from "next/font/google";
import { SiteShell } from "@/components/SiteShell";
import { getServices, getSettings, sortServices } from "@/lib/tina";
import "./globals.css";

const jost = Jost({
  subsets: ["latin"],
  variable: "--font-jost",
  weight: ["300", "400", "500"],
});

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  variable: "--font-cormorant",
  weight: ["300", "400", "500"],
  style: ["normal", "italic"],
});

export async function generateMetadata(): Promise<Metadata> {
  const { data } = await getSettings();
  const { businessName, tagline, description } = data.settings;
  const name = tagline ? `${businessName} · ${tagline}` : businessName;
  return {
    title: { default: name, template: `%s | ${businessName}` },
    description: description ?? undefined,
  };
}

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const [settings, services] = await Promise.all([getSettings(), getServices()]);
  const menuServices = sortServices(services.data.serviceConnection.edges).map((s) => ({
    slug: s._sys.filename,
    title: s.title,
  }));

  return (
    <html lang="nl" suppressHydrationWarning>
      <head>
        {/* Marks that JS runs, so scroll animations never hide content without it. */}
        <script dangerouslySetInnerHTML={{ __html: "document.documentElement.classList.add('js')" }} />
      </head>
      <body className={`${jost.variable} ${cormorant.variable}`}>
        <SiteShell settings={settings} services={menuServices}>
          {children}
        </SiteShell>
      </body>
    </html>
  );
}
