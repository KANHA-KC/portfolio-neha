import { Suspense } from "react";
import { notFound } from "next/navigation";
import CaseStudy from "@/components/work/CaseStudy";
import Showcase from "@/components/work/Showcase";
import JsonLd from "@/components/JsonLd";
import { getProfile, getProject, getProjects } from "@/content";
import { breadcrumbSchema, categoryPath, projectDescription, projectPath, projectSchema, socialMeta } from "@/lib/seo";

export async function generateStaticParams() {
  return (await getProjects()).map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const [found, profile] = await Promise.all([getProject(slug), getProfile()]);
  if (!found) return { title: "Project not found", robots: { index: false } };
  const { project: p } = found;
  const title = p.kind === "case-study" ? `${p.title} — UX Case Study` : `${p.title} — ${p.categoryTitle}`;
  const description = projectDescription(p, profile);
  return {
    title,
    description,
    keywords: [p.categoryTitle, ...p.tags, p.client, profile.name].filter(Boolean),
    alternates: { canonical: projectPath(slug) },
    // Share image comes from ./opengraph-image.js (the cover, or a branded title card).
    ...socialMeta({
      title: `${title} — ${profile.name}`,
      description,
      url: projectPath(slug),
      siteName: `${profile.name} — Portfolio`,
      type: "article",
      images: null
    })
  };
}

export default function ProjectPage({ params }) {
  return (
    <Suspense fallback={<div className="case-hero case-hero--loading" aria-busy="true" />}>
      <Project params={params} />
    </Suspense>
  );
}

async function Project({ params }) {
  const { slug } = await params;
  const found = await getProject(slug);
  if (!found) notFound();
  const { project, next } = found;

  const View = project.kind === "case-study" ? CaseStudy : Showcase;
  const crumbs = [
    { name: "Home", href: "/" },
    { name: "Work", href: "/work" },
    ...(project.category && project.categoryTitle ? [{ name: project.categoryTitle, href: categoryPath(project.category) }] : []),
    { name: project.title, href: projectPath(slug) }
  ];
  return (
    <>
      <View project={project} next={next} crumbs={crumbs} />
      <JsonLd data={[projectSchema(project), breadcrumbSchema(crumbs)]} />
    </>
  );
}
