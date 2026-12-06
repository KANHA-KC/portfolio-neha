import { getCategories, getExperience, getProfile, getProjects, getServices, getTestimonials } from "@/content";
import { absolute, categoryPath, projectPath } from "@/lib/seo";

// /llms.txt — a plain-Markdown summary of the site for AI assistants and answer engines
// (format: https://llmstxt.org). Built from the same CMS content as the pages, so it stays in sync.
const line = (text = "") => String(text).replace(/\s+/g, " ").trim();

export async function GET() {
  const [profile, projects, categories, experience, services, testimonials] = await Promise.all([
    getProfile(),
    getProjects(),
    getCategories(),
    getExperience(),
    getServices(),
    getTestimonials()
  ]);
  // her own studio (role "Founder") isn't a client
  const clients = [...new Set(projects.filter((p) => p.role !== "Founder").map((p) => p.client).filter((c) => c && c !== "Client name"))];
  const role = profile.role.toLowerCase();
  const article = /^[aeiou]/.test(role) ? "an" : "a";

  const body = [
    `# ${profile.name}`,
    "",
    `> ${line(`${profile.name} is ${article} ${role} based in ${profile.location}, working across logo design, brand identity, illustration, packaging, marketing and AI video.`)}`,
    "",
    line(profile.intro),
    "",
    "## Pages",
    "",
    `- [Home](${absolute("/")}): Introduction, selected work, client logos, experience and testimonials.`,
    `- [Work](${absolute("/work")}): Full portfolio of ${projects.length} projects, filterable by discipline.`,
    `- [About](${absolute("/about")}): Background (fashion design to self-taught graphic designer), career story, tools and ways of working.`,
    `- [Contact](${absolute("/contact")}): How to hire ${profile.name.split(" ")[0]} for freelance or full-time design work.`,
    `- [Résumé (PDF)](${absolute(profile.resume || "/resume.pdf")}): Experience and skills in one page.`,
    "",
    "## Disciplines",
    "",
    ...categories.map((c) => `- [${c.title}](${absolute(categoryPath(c.slug))}): ${line(c.description)} (${c.count} project${c.count === 1 ? "" : "s"})`),
    "",
    "## Case studies",
    "",
    ...projects.map((p) => `- [${p.title}](${absolute(projectPath(p.slug))}): ${line(p.summary || p.subtitle)} (${p.categoryTitle}${p.year ? `, ${p.year}` : ""})`),
    "",
    "## Key facts",
    "",
    `- Name: ${profile.name}`,
    `- Role: ${profile.role}`,
    `- Location: ${profile.location}`,
    ...(experience.length ? [`- Experience: ${experience.map((e) => `${e.role}, ${e.company} (${e.period})`).join("; ")}`] : []),
    ...(clients.length ? [`- Selected clients: ${clients.join(", ")}`] : []),
    "",
    ...(services.length
      ? ["## Services", "", ...services.map((s) => `- **${s.title}**: ${line(s.description)}`), ""]
      : []),
    ...(profile.workProcess?.length
      ? ["## Design process", "", ...profile.workProcess.map((step, i) => `${i + 1}. **${step.title}**: ${line(step.description)}`), ""]
      : []),
    ...(testimonials.length
      ? ["## Client testimonials", "", ...testimonials.map((t) => `- "${line(t.quote)}" — ${t.author}, ${t.role}`), ""]
      : []),
    "## Contact",
    "",
    `- Website: ${absolute("/")}`,
    ...(profile.email ? [`- Email: ${profile.email}`] : []),
    ...profile.socials.filter((s) => s.href).map((s) => `- ${s.label}: ${s.href}`),
    ""
  ].join("\n");

  return new Response(body, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
