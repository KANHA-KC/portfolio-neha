import WorkGallery from "@/components/work/WorkGallery";
import DisciplineLinks from "@/components/work/DisciplineLinks";
import JsonLd from "@/components/JsonLd";
import { getCategories, getProfile, getProjects } from "@/content";
import { breadcrumbSchema, collectionSchema, clip, socialMeta } from "@/lib/seo";

export async function generateMetadata() {
  const p = await getProfile();
  const title = "Work — Logo, Brand & Graphic Design Portfolio";
  const description = clip(`Portfolio of ${p.name}: logo design, brand identity, illustration, packaging, marketing and AI video work for Indian and global brands.`);
  return {
    title,
    description,
    alternates: { canonical: "/work" },
    ...socialMeta({
      title: `${title} — ${p.name}`,
      description,
      url: "/work",
      siteName: `${p.name} — Portfolio`
    })
  };
}

export default async function WorkPage() {
  const [projects, categories, profile] = await Promise.all([getProjects(), getCategories(), getProfile()]);

  return (
    <section className="page work-page">
      <header className="page-head work-head">
        <h1 className="page-title">
          The <em>work</em>
        </h1>
        <p className="page-lede">
          Logos, brand identities, packaging, illustrations, and much more.
          <br />
          Pick a lens below — or just wander.
        </p>
      </header>

      <WorkGallery projects={projects} categories={categories} />
      <div className="cat-foot">
        <DisciplineLinks categories={categories} label="Browse by discipline" />
      </div>
      <JsonLd
        data={[
          collectionSchema({
            name: `Work — ${profile.name}`,
            description: "Logo design, brand identity, illustration, packaging, marketing and AI video work.",
            path: "/work",
            projects
          }),
          breadcrumbSchema([
            { name: "Home", href: "/" },
            { name: "Work", href: "/work" }
          ])
        ]}
      />
    </section>
  );
}
