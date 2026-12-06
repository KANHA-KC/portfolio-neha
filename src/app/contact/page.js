import ContactKeys from "@/components/ContactKeys";
import JsonLd from "@/components/JsonLd";
import { getProfile } from "@/content";
import { absolute, breadcrumbSchema, clip, socialMeta } from "@/lib/seo";

export async function generateMetadata() {
  const p = await getProfile();
  const title = "Contact — Hire a Brand & Graphic Designer";
  const description = clip(`Hire ${p.name} for logo design, brand identity, packaging, illustration and marketing projects. Based in ${p.location}, working worldwide.`);
  return {
    title,
    description,
    alternates: { canonical: "/contact" },
    ...socialMeta({
      title: `${title} — ${p.name}`,
      description,
      url: "/contact",
      siteName: `${p.name} — Portfolio`
    })
  };
}

export default async function ContactPage() {
  const site = await getProfile();
  return (
    <div className="page contact">
      <section className="contact-head">
        <div className="contact-head-text">
          <h1 className="page-title contact-title">
            Say <em>hi</em>
            <span className="contact-wave" aria-hidden="true">👋</span>
          </h1>
          <p className="page-lede">
            Vacant seat in your team? Need a new brand identity, a logo, illustration?<br className="contact-lede-br" />{" "}
            Or a chai chat about design? My inbox is open.
          </p>
        </div>
      </section>

      <div className="contact-keys">
        <ContactKeys email={site.email} socials={site.socials} resume={site.resume} />
      </div>
      <JsonLd
        data={[
          {
            "@type": "ContactPage",
            url: absolute("/contact"),
            name: `Contact ${site.name}`,
            isPartOf: { "@id": absolute("/#website") },
            mainEntity: { "@id": absolute("/#person") }
          },
          breadcrumbSchema([
            { name: "Home", href: "/" },
            { name: "Contact", href: "/contact" }
          ])
        ]}
      />
    </div>
  );
}
