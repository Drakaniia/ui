import Divider from "@/components/layout/Divider";
import HeroSection from "@/features/home/components/HeroSection";
import Title from "@/components/layout/main/Title";
import Contact from "@/components/layout/main/Contact";
import FeaturedAppsSection from "@/features/home/components/FeaturedAppsSection";
// import { TestimonialsSection } from "@/features/home/components/TestimonialsSection";
// import { FaqSection } from "@/features/home/components/FaqSection";
import LatestBlogPostsSection from "@/features/home/components/LatestBlogPostsSection";
import { TechStackSection } from "@/features/home/components/TechStackSection";
import { Insights } from "@/features/home/components/InsightsSection";
import { GitHubContributions } from "@/components/github-contributions";
import { getCachedContributions } from "@/lib/get-cached-contributions";

export default async function Home() {
  const contributions = await getCachedContributions("Drakaniia");

  return (
    <>
      <Divider short={true} />
      <HeroSection />
      <Divider plain={true} />
      <section className="mx-auto w-full max-w-5xl px-4 py-8">
        <h2 className="mb-6 text-2xl font-semibold tracking-tight">
          GitHub Activity
        </h2>
        <GitHubContributions
          contributions={contributions}
          githubProfileUrl="https://github.com/Drakaniia"
        />
      </section>
      <Divider plain={true} />
      <Title title="Featured Apps" />
      <Divider plain={true} />
      <FeaturedAppsSection />
      <Divider plain={true} />
      <Title title="Latest Blog Posts" />
      <Divider plain={true} />
      <LatestBlogPostsSection />
      <Divider plain={true} />
      <Title title="Stack" />
      <Divider plain={true} />
      <TechStackSection />
      <Divider plain={true} />
      <Insights />
      {/* <Divider plain={true}/> */}
      {/* <Title title="What People Are Saying" /> */}
      {/* <Divider plain={true}/> */}
      {/* <TestimonialsSection /> */}
      {/* <Divider plain={true}/> */}
      {/* <Title title="FAQ" /> */}
      {/* <Divider plain={true}/> */}
      {/* <FaqSection /> */}
      <Divider short={true} />
      <Contact />
      <Divider short={true} borderBottom={false} />
    </>
  );
}
