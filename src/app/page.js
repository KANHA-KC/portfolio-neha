import Hero from "@/components/home/Hero";
import HeroIntro from "@/components/home/HeroIntro";
import Manifesto from "@/components/home/Manifesto";
import SelectedWork from "@/components/home/SelectedWork";
import Testimonials from "@/components/home/Testimonials";
import { getCategories, getProfile, getProjects, getTestimonials } from "@/content";
import { SITE_TITLE, clip, socialMeta } from "@/lib/seo";

export async function generateMetadata() {
  const p = await getProfile();
  const description = clip(`${p.name} — Brand designer, graphic designer and illustrator in ${p.location}. Logo, brand identity, illustration and packaging design.`);
  return {
    description,
    alternates: { canonical: "/" },
    ...socialMeta({
      title: SITE_TITLE,
      description,
      url: "/",
      siteName: `${p.name} — Portfolio`,
      images: null
    })
  };
}

export default async function HomePage() {
  const [profile, featured, categories, testimonials] = await Promise.all([
    getProfile(),
    getProjects({ featured: true }),
    getCategories(),
    getTestimonials()
  ]);

  return (
    <>
      <Hero profile={profile} />
      <HeroIntro profile={profile} />
      <Manifesto text={profile.manifesto} />
      <SelectedWork projects={featured} categories={categories} />
      <Testimonials items={testimonials} />
    </>
  );
}
