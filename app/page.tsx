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
import { GitHubContributionsSection } from "@/features/home/components/GitHubContributionsSection";

export default function Home() {
  return (
    <>
      <Divider short={true} />
      <HeroSection />
      <Divider plain={true} />
      <GitHubContributionsSection />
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
