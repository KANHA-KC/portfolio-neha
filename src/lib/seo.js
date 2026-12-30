// Shared SEO helpers: absolute URLs and schema.org (JSON-LD) builders.

// Production falls back to the real domain so share cards (LinkedIn, WhatsApp, X) never point at localhost.
export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL || (process.env.NODE_ENV === "production" ? "https://www.nehaondhia.com" : "http://localhost:3000")
).replace(/\/$/, "");

export const absolute = (path = "/") => (/^https?:\/\//.test(path) ? path : `${SITE_URL}${path.startsWith("/") ? "" : "/"}${path}`);

// Search results show ~155 characters; cut longer text at a word boundary.
export const clip = (text = "", max = 155) => {
  const t = String(text).replace(/\s+/g, " ").trim();
  if (t.length <= max) return t;
  return t.slice(0, t.lastIndexOf(" ", max - 1)).replace(/[,;:—–-]$/, "") + "…";
};

export const SITE_TITLE = "Neha Ondhia — Brand Designer, Graphic Designer & Illustrator";

// Small square logo: under 300px wide, so WhatsApp & co. show it as a thumbnail beside the text, not a full-width banner.
// Don't add app/opengraph-image.js back: file-based images override this one. Projects have their own large card.
export const SITE_OG_IMAGES = [{ url: "/brand/share-logo.png", width: 256, height: 256, type: "image/png", alt: "Neha Ondhia logo" }];

export const categoryPath = (slug) => `/work/category/${slug}`;
export const projectPath = (slug) => `/work/${slug}`;

// What she's known for, in the words people search with (kept to the disciplines her work actually shows).
export const EXPERTISE = ["Brand design", "Graphic design", "Brand identity", "Logo design", "Illustration", "Packaging design", "Social media design", "Marketing collateral", "AI video"];

export const lowerDiscipline = (text = "") =>
  String(text).replace(/\b[A-Z][a-z]+\b/g, (word) => word.toLowerCase());

export function socialMeta({
  title,
  description,
  url = "/",
  siteName = "Neha Ondhia — Portfolio",
  type = "website",
  images = SITE_OG_IMAGES
} = {}) {
  const imageProps = images ? { images } : {};
  return {
    openGraph: {
      ...(title && { title }),
      ...(description && { description }),
      url,
      siteName,
      type,
      locale: "en_IN",
      ...imageProps
    },
    twitter: {
      card: images === SITE_OG_IMAGES ? "summary" : "summary_large_image",
      ...(title && { title }),
      ...(description && { description }),
      ...imageProps
    }
  };
}

export function projectDescription(project, profile) {
  const raw = (project.summary || "").replace(/\s+/g, " ").trim();
  const discipline = lowerDiscipline(project.categoryTitle);
  const role = lowerDiscipline(profile.role);
  if (raw.length >= 90) return clip(raw);
  if (raw) {
    const base = raw.replace(/\.?$/, ".");
    const withByline = `${base} ${project.categoryTitle} by ${profile.name} in ${profile.location}.`;
    if (withByline.length <= 155) return withByline;
    return clip(`${base} ${project.categoryTitle} by ${profile.name}.`);
  }
  const rich = `${project.title}: ${discipline} work by ${profile.name}, ${role} in ${profile.location}.`;
  if (rich.length <= 155) return rich;
  return clip(`${project.title}: ${discipline} work by ${profile.name} in ${profile.location}.`);
}

export function personSchema(profile, services = []) {
  return {
    "@type": "Person",
    "@id": absolute("/#person"),
    name: profile.name,
    jobTitle: profile.role,
    description: profile.intro,
    url: absolute("/"),
    mainEntityOfPage: absolute("/about"),
    email: profile.email ? `mailto:${profile.email}` : undefined,
    image: profile.portrait?.src ? absolute(profile.portrait.src) : undefined,
    address: profile.location ? { "@type": "PostalAddress", addressLocality: profile.location.split(",")[0].trim(), addressCountry: profile.location.split(",").pop().trim() } : undefined,
    sameAs: profile.socials.map((s) => s.href).filter(Boolean),
    knowsAbout: EXPERTISE,
    hasOccupation: { "@type": "Occupation", name: profile.role, occupationLocation: profile.location ? { "@type": "City", name: profile.location.split(",")[0].trim() } : undefined },
    ...(services.length
      ? {
          hasOfferCatalog: {
            "@type": "OfferCatalog",
            name: "Design Services",
            itemListElement: services.map((s) => ({
              "@type": "Offer",
              itemOffered: { "@type": "Service", name: s.title, description: s.description }
            }))
          }
        }
      : {})
  };
}

export function websiteSchema(profile) {
  return {
    "@type": "WebSite",
    "@id": absolute("/#website"),
    url: absolute("/"),
    name: `${profile.name} — Portfolio`,
    description: profile.headline || profile.intro,
    inLanguage: "en",
    publisher: { "@id": absolute("/#person") }
  };
}

export function breadcrumbSchema(items) {
  return {
    "@type": "BreadcrumbList",
    itemListElement: items.map((it, i) => ({ "@type": "ListItem", position: i + 1, name: it.name, item: absolute(it.href) }))
  };
}

export function projectSchema(project) {
  return {
    "@type": "CreativeWork",
    "@id": absolute(`${projectPath(project.slug)}#work`),
    name: project.title,
    headline: project.title,
    description: project.summary || project.subtitle || `${project.title} — ${project.categoryTitle}`,
    url: absolute(projectPath(project.slug)),
    isPartOf: { "@id": absolute("/#website") },
    image: (project.cover || project.thumbnail)?.src ? absolute((project.cover || project.thumbnail).src) : undefined,
    genre: project.categoryTitle,
    keywords: [project.categoryTitle, ...project.tags].filter(Boolean).join(", "),
    dateCreated: project.year || undefined,
    creator: { "@id": absolute("/#person") },
    sourceOrganization: project.client && project.client !== "Client name" ? { "@type": "Organization", name: project.client } : undefined
  };
}

export function collectionSchema({ name, description, path, projects }) {
  return {
    "@type": "CollectionPage",
    name,
    description,
    url: absolute(path),
    isPartOf: { "@id": absolute("/#website") },
    mainEntity: {
      "@type": "ItemList",
      itemListElement: projects.map((p, i) => ({ "@type": "ListItem", position: i + 1, url: absolute(projectPath(p.slug)), name: p.title }))
    }
  };
}
