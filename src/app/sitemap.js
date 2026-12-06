import { getCategories, getProjects } from "@/content";
import { absolute, categoryPath, projectPath } from "@/lib/seo";

// Built from CMS content, so new projects and disciplines are listed automatically.
export default async function sitemap() {
  const [projects, categories] = await Promise.all([getProjects(), getCategories()]);
  const lastModified = "2026-12-06";
  return [
    { url: absolute("/"), lastModified, changeFrequency: "monthly", priority: 1 },
    { url: absolute("/work"), lastModified, changeFrequency: "weekly", priority: 0.9 },
    { url: absolute("/about"), lastModified, changeFrequency: "monthly", priority: 0.8 },
    { url: absolute("/contact"), lastModified, changeFrequency: "yearly", priority: 0.6 },
    ...categories.map((c) => ({ url: absolute(categoryPath(c.slug)), lastModified, changeFrequency: "weekly", priority: 0.8 })),
    ...projects.map((p) => ({
      url: absolute(projectPath(p.slug)),
      lastModified,
      changeFrequency: "monthly",
      priority: p.featured ? 0.8 : 0.7,
      ...((p.cover || p.thumbnail)?.src && { images: [absolute((p.cover || p.thumbnail).src)] })
    }))
  ];
}
