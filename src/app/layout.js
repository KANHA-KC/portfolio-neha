import { Patrick_Hand } from "next/font/google";
import localFont from "next/font/local";
import "./globals.css";
import Nav from "@/components/Nav";
import Footer from "@/components/Footer";
import Cursor from "@/components/Cursor";
import Preloader from "@/components/Preloader";
import JsonLd from "@/components/JsonLd";
import { getCategories, getProfile, getProjects, getServices } from "@/content";
import { EXPERTISE, SITE_TITLE, SITE_URL, clip, personSchema, socialMeta, websiteSchema } from "@/lib/seo";

// Type system — PP Neue Montreal everywhere; Aubrey only for the big hero words.
const montreal = localFont({
  src: [
    { path: "../fonts/pp-neue-montreal/ppneuemontreal-thin.otf", weight: "100", style: "normal" },
    { path: "../fonts/pp-neue-montreal/ppneuemontreal-thin.otf", weight: "300", style: "normal" },
    { path: "../fonts/pp-neue-montreal/ppneuemontreal-book.otf", weight: "400", style: "normal" },
    { path: "../fonts/pp-neue-montreal/ppneuemontreal-italic.otf", weight: "400", style: "italic" },
    { path: "../fonts/pp-neue-montreal/ppneuemontreal-medium.otf", weight: "500", style: "normal" },
    { path: "../fonts/pp-neue-montreal/ppneuemontreal-semibolditalic.otf", weight: "600", style: "italic" },
    { path: "../fonts/pp-neue-montreal/ppneuemontreal-bold.otf", weight: "700", style: "normal" }
  ],
  variable: "--font-montreal",
  display: "swap",
  fallback: ["Helvetica Neue", "Arial", "sans-serif"]
});

// Aubrey (the designer's own display face) only covers basic A–Z, digits and ASCII punctuation,
// so anything else falls back to Montreal (see --f-aubrey in globals.css).
const aubrey = localFont({
  src: "../fonts/aubrey/Aubrey-Display.ttf",
  weight: "400",
  style: "normal",
  variable: "--font-aubrey",
  display: "swap"
});

// Handwritten notes font: Marydale (the brand's highlight font).
const marydale = localFont({
  src: "../fonts/marydale/Marydale-Regular.ttf",
  weight: "400",
  style: "normal",
  variable: "--font-marydale",
  display: "swap",
  // Marydale draws small for its size, so every use of it is scaled up 20% here, in one place.
  declarations: [{ prop: "size-adjust", value: "120%" }]
});

// Patrick Hand stays as the fallback for symbols Marydale doesn't have (✦ ✿ arrows); browsers only fetch it when needed.
const patrick = Patrick_Hand({
  weight: "400",
  subsets: ["latin", "latin-ext"],
  variable: "--font-patrick",
  display: "swap"
});

export async function generateMetadata() {
  const p = await getProfile();
  const city = (p.location || "India").split(",")[0].trim();
  const description = clip(`${p.name} — Brand designer, graphic designer and illustrator in ${p.location}. Logo, brand identity, illustration and packaging design.`);
  return {
    metadataBase: new URL(SITE_URL),
    title: { default: SITE_TITLE, template: `%s — ${p.name}` },
    description,
    applicationName: `${p.name} Portfolio`,
    authors: [{ name: p.name, url: SITE_URL }],
    creator: p.name,
    keywords: [p.name, "brand designer", `brand designer ${city}`, `graphic designer ${city}`, "brand identity designer India", "illustrator portfolio", ...EXPERTISE.map((e) => e.toLowerCase())],
    // Search Console ownership: set GOOGLE_SITE_VERIFICATION to the token from the HTML-tag method.
    ...(process.env.GOOGLE_SITE_VERIFICATION && { verification: { google: process.env.GOOGLE_SITE_VERIFICATION } }),
    robots: { index: true, follow: true, googleBot: { index: true, follow: true, "max-image-preview": "large" } },
    // Favicon: public/favicon.ico; Apple touch icon: public/brand/apple-icon.png
    icons: {
      icon: [{ url: "/favicon.ico", sizes: "any" }],
      shortcut: "/favicon.ico",
      apple: [{ url: "/brand/apple-icon.png", sizes: "180x180", type: "image/png" }]
    },
    ...socialMeta({
      title: SITE_TITLE,
      description,
      url: "/",
      siteName: `${p.name} — Portfolio`,
      images: null
    })
  };
}

export const viewport = {
  themeColor: "#F4F4F4"
};

export default async function RootLayout({ children }) {
  const [profile, projects, categories, services] = await Promise.all([getProfile(), getProjects(), getCategories(), getServices()]);
  return (
    <html lang="en" className={`${montreal.variable} ${aubrey.variable} ${marydale.variable} ${patrick.variable}`}>
      <body>
        <a href="#main" className="skip">Skip to content</a>
        <Preloader />
        <Cursor />
        <Nav profile={profile} workCount={projects.length} />
        <main id="main">{children}</main>
        <Footer site={profile} categories={categories} />
        <div className="grain" aria-hidden="true" />
        <JsonLd data={[personSchema(profile, services), websiteSchema(profile)]} />
      </body>
    </html>
  );
}
