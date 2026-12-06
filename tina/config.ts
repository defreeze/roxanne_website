import { defineConfig } from "tinacms";

const branch =
  process.env.NEXT_PUBLIC_TINA_BRANCH ||
  process.env.GITHUB_BRANCH ||
  process.env.HEAD ||
  "main";

// English files live in an "en" folder next to the Dutch ones, and show on the /en pages.
const isEnglish = (doc: { _sys: { relativePath: string } }) => doc._sys.relativePath.startsWith("en/");
const routeFor = (doc: { _sys: { relativePath: string } }, route: string) =>
  isEnglish(doc) ? (route === "/" ? "/en" : `/en${route}`) : route;

// Each page is a single file per language, which the customer can edit but not delete or duplicate.
const singleton = (route: string) => ({
  allowedActions: { create: false, delete: false },
  router: ({ document }: { document: { _sys: { relativePath: string } } }) => routeFor(document, route),
});

const ICONS = [
  { value: "spiral", label: "Spiraal" },
  { value: "sun", label: "Zon" },
  { value: "moon", label: "Maan" },
  { value: "leaf", label: "Blad" },
  { value: "wave", label: "Golf" },
  { value: "heart", label: "Hart" },
  { value: "sparkle", label: "Sterretje" },
];

const eyebrow = (name = "eyebrow") => ({
  type: "string" as const,
  name,
  label: "Klein label boven de kop",
  description: "Kort, bijv. 'Welkom' of 'Aanbod'",
});

export default defineConfig({
  branch,
  clientId: process.env.NEXT_PUBLIC_TINA_CLIENT_ID,
  token: process.env.TINA_TOKEN,
  build: {
    outputFolder: "admin",
    publicFolder: "public",
  },
  media: {
    tina: {
      mediaRoot: "uploads",
      publicFolder: "public",
    },
  },
  schema: {
    collections: [
      {
        name: "settings",
        label: "Algemene instellingen",
        path: "content/settings",
        format: "json",
        match: { include: "{settings,en/settings}" },
        ui: singleton("/"),
        fields: [
          { type: "string", name: "businessName", label: "Naam praktijk", required: true },
          { type: "string", name: "tagline", label: "Ondertitel", description: "Staat onder de naam, bijv. 'Energiewerk · Roxanne Mireya'" },
          {
            type: "string",
            name: "description",
            label: "Korte omschrijving",
            description: "Wordt getoond in Google en als de site gedeeld wordt.",
            ui: { component: "textarea" },
          },
          {
            type: "string",
            name: "bookingUrl",
            label: "Boekingslink",
            description: "Link naar je boekingspagina (bijv. Hipsy). Leeg = 'Boek'-knoppen gaan naar de contactpagina.",
          },
          { type: "string", name: "bookingLabel", label: "Tekst boekingsknop", description: "bijv. 'Boek een sessie'" },
          { type: "string", name: "email", label: "E-mailadres", description: "Optioneel" },
          { type: "string", name: "phone", label: "Telefoonnummer", description: "bijv. +31 6 12345678" },
          {
            type: "string",
            name: "whatsapp",
            label: "WhatsApp-nummer",
            description: "Optioneel. Internationaal formaat, bijv. +31612345678",
          },
          { type: "string", name: "instagram", label: "Instagram-naam", description: "Optioneel, zonder @" },
          {
            type: "string",
            name: "instagramTitle",
            label: "Kop Instagram-sectie",
            description: "Staat onderaan de homepagina en Over mij, bijv. 'Follow me on Instagram'.",
          },
          {
            type: "string",
            name: "instagramFeedUrl",
            label: "Instagram-feed (automatisch)",
            description:
              "Link van je Behold-feed (behold.so), bijv. https://feeds.behold.so/... Dan toont de website automatisch je nieuwste posts. Leeg laten toont de posts hieronder.",
          },
          {
            type: "object",
            name: "instagramPosts",
            label: "Instagram-posts (handmatig)",
            description: "Je nieuwste posts, nieuwste bovenaan. Ze draaien rond in een carrousel. Drie tot zes werkt het best.",
            list: true,
            ui: { itemProps: (item) => ({ label: item?.url ? "Post" : "Post (linkt naar je profiel)" }) },
            fields: [
              { type: "image", name: "image", label: "Foto", required: true },
              {
                type: "string",
                name: "url",
                label: "Link naar de post",
                description: "Optioneel. Leeg laten linkt naar je Instagram-profiel.",
              },
            ],
          },
          { type: "string", name: "location", label: "Plaats", description: "bijv. Groningen" },
          {
            type: "object",
            name: "nav",
            label: "Menu",
            fields: [
              { type: "string", name: "home", label: "Home" },
              { type: "string", name: "services", label: "Aanbod" },
              { type: "string", name: "about", label: "Over mij" },
              { type: "string", name: "contact", label: "Contact" },
            ],
          },
        ],
      },
      {
        name: "home",
        label: "Homepagina",
        path: "content/home",
        format: "md",
        match: { include: "{home,en/home}" },
        ui: singleton("/"),
        fields: [
          eyebrow("heroEyebrow"),
          { type: "string", name: "heroTitle", label: "Hoofdkop", required: true },
          { type: "string", name: "heroText", label: "Tekst onder de hoofdkop", ui: { component: "textarea" } },
          { type: "image", name: "heroImage", label: "Hoofdfoto", description: "Wordt vierkant getoond." },
          {
            type: "string",
            name: "heroIntro",
            label: "Tekst onder de hoofdfoto",
            description: "Over wie je bent. Een witregel begint een nieuwe alinea.",
            ui: { component: "textarea" },
          },
          {
            type: "object",
            name: "highlights",
            label: "Drie pijlers",
            description: "Korte punten onder de hoofdfoto. Drie werkt het best.",
            list: true,
            ui: { itemProps: (item) => ({ label: item?.title || "Pijler" }) },
            fields: [
              { type: "string", name: "icon", label: "Icoon", options: ICONS },
              { type: "string", name: "title", label: "Titel", required: true },
              { type: "string", name: "text", label: "Tekst", ui: { component: "textarea" } },
            ],
          },
          eyebrow("servicesEyebrow"),
          { type: "string", name: "servicesTitle", label: "Kop aanbod" },
          { type: "string", name: "servicesText", label: "Tekst aanbod", ui: { component: "textarea" } },
          { type: "string", name: "testimonialsTitle", label: "Kop ervaringen" },
          {
            type: "object",
            name: "testimonials",
            label: "Ervaringen van klanten",
            list: true,
            ui: { itemProps: (item) => ({ label: item?.name || "Ervaring" }) },
            fields: [
              { type: "string", name: "quote", label: "Ervaring", ui: { component: "textarea" }, required: true },
              { type: "string", name: "name", label: "Naam" },
            ],
          },
          {
            type: "string",
            name: "reviewsNote",
            label: "Regel over reviews",
            description: "bijv. 'Beoordeeld met 5,0 sterren uit 11 reviews op Hipsy'. Linkt naar je reviews op Hipsy.",
          },
          {
            type: "image",
            name: "reviewsImage",
            label: "Reviews-badge",
            description: "Bijv. de Hipsy-badge met je score. Leeg laten toont vijf sterren.",
          },
          { type: "string", name: "closingTitle", label: "Kop onderaan" },
          { type: "string", name: "closingText", label: "Tekst onderaan", ui: { component: "textarea" } },
        ],
      },
      {
        name: "servicesPage",
        label: "Pagina Aanbod",
        path: "content/services-page",
        format: "md",
        match: { include: "{services,en/services}" },
        ui: singleton("/services"),
        fields: [
          eyebrow(),
          { type: "string", name: "title", label: "Paginakop", required: true },
          { type: "string", name: "intro", label: "Introductie", ui: { component: "textarea" } },
          { type: "string", name: "scheduleTitle", label: "Kop agenda" },
          { type: "string", name: "scheduleText", label: "Tekst agenda", ui: { component: "textarea" } },
          {
            type: "object",
            name: "schedule",
            label: "Vaste momenten (optioneel)",
            description: "Laat leeg als je alleen op afspraak werkt; dan verschijnt een knop naar je boekingspagina.",
            list: true,
            ui: { itemProps: (item) => ({ label: [item?.day, item?.time, item?.name].filter(Boolean).join(" · ") || "Moment" }) },
            fields: [
              { type: "string", name: "day", label: "Dag", required: true },
              { type: "string", name: "time", label: "Tijd", description: "bijv. 19:30 – 21:30" },
              { type: "string", name: "name", label: "Sessie", required: true },
              { type: "string", name: "location", label: "Locatie" },
            ],
          },
          { type: "string", name: "faqTitle", label: "Kop veelgestelde vragen" },
          {
            type: "object",
            name: "faq",
            label: "Veelgestelde vragen",
            list: true,
            ui: { itemProps: (item) => ({ label: item?.question || "Vraag" }) },
            fields: [
              { type: "string", name: "question", label: "Vraag", required: true },
              { type: "string", name: "answer", label: "Antwoord", ui: { component: "textarea" } },
            ],
          },
          { type: "rich-text", name: "body", label: "Praktische informatie (onderaan)", isBody: true },
        ],
      },
      {
        name: "service",
        label: "Sessies",
        path: "content/services",
        format: "md",
        ui: { router: ({ document }) => routeFor(document, `/services/${document._sys.filename}`) },
        fields: [
          { type: "string", name: "title", label: "Naam", isTitle: true, required: true },
          { type: "string", name: "icon", label: "Icoon", options: ICONS },
          {
            type: "string",
            name: "summary",
            label: "Korte omschrijving",
            description: "Een of twee zinnen, voor de homepagina.",
            ui: { component: "textarea" },
          },
          {
            type: "string",
            name: "overview",
            label: "Samenvatting voor de aanbodpagina",
            description: "Een of twee korte alinea's. Een lege regel begint een nieuwe alinea.",
            ui: { component: "textarea" },
          },
          { type: "string", name: "price", label: "Prijs", description: "bijv. € 80,80 (leeg laten mag)" },
          { type: "string", name: "duration", label: "Duur", description: "bijv. ca. 2 uur" },
          { type: "image", name: "image", label: "Foto" },
          { type: "number", name: "order", label: "Volgorde", description: "Lagere nummers staan eerder." },
          { type: "boolean", name: "featured", label: "Tonen op homepagina" },
          {
            type: "string",
            name: "ctaLabel",
            label: "Eigen knop: tekst",
            description: "Optioneel, bijv. 'Zie gratis webinar'. Vervangt op deze pagina de knop 'Boek een sessie'.",
          },
          { type: "string", name: "ctaUrl", label: "Eigen knop: link", description: "De link voor de eigen knop." },
          { type: "rich-text", name: "body", label: "Volledige omschrijving", isBody: true },
        ],
      },
      {
        name: "about",
        label: "Pagina Over mij",
        path: "content/about",
        format: "md",
        match: { include: "{about,en/about}" },
        ui: singleton("/about"),
        fields: [
          eyebrow(),
          { type: "string", name: "title", label: "Paginakop", required: true },
          { type: "image", name: "image", label: "Portretfoto" },
          { type: "rich-text", name: "body", label: "Verhaal", isBody: true },
          { type: "string", name: "quote", label: "Persoonlijke quote", ui: { component: "textarea" } },
          { type: "image", name: "secondImage", label: "Tweede foto" },
          { type: "string", name: "qualificationsTitle", label: "Kop opleidingen" },
          { type: "string", name: "qualifications", label: "Opleidingen & achtergrond", list: true },
          { type: "string", name: "booksTitle", label: "Kop boekenlijst", description: "bijv. 'Boeken die mij inspireren'" },
          {
            type: "object",
            name: "bookGroups",
            label: "Boekenlijst",
            description: "Groepen boeken, elk met een eigen kopje.",
            list: true,
            ui: { itemProps: (item) => ({ label: item?.title || "Groep" }) },
            fields: [
              { type: "string", name: "title", label: "Kopje", required: true },
              {
                type: "object",
                name: "books",
                label: "Boeken",
                list: true,
                ui: { itemProps: (item) => ({ label: item?.title || "Boek" }) },
                fields: [
                  { type: "string", name: "title", label: "Titel", required: true },
                  { type: "string", name: "author", label: "Schrijver", description: "Leeg laten mag" },
                ],
              },
            ],
          },
        ],
      },
      {
        name: "contact",
        label: "Pagina Contact",
        path: "content/contact",
        format: "md",
        match: { include: "{contact,en/contact}" },
        ui: singleton("/contact"),
        fields: [
          eyebrow(),
          { type: "string", name: "title", label: "Paginakop", required: true },
          { type: "string", name: "intro", label: "Introductie", ui: { component: "textarea" } },
          { type: "string", name: "hours", label: "Beschikbaarheid", ui: { component: "textarea" } },
          { type: "rich-text", name: "body", label: "Extra tekst", isBody: true },
        ],
      },
    ],
  },
});
