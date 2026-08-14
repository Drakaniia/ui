import Section from "@/components/layout/main/Section";

import { GET_FEATURED_APPS } from "@/features/home/data/source";
import FeaturedAppsLazy from "./FeaturedAppsLazy";

export default function FeaturedAppsSection() {
  const featuredApps = GET_FEATURED_APPS();

  return (
    <Section gridId="featured-apps" id="featured-apps">
      <FeaturedAppsLazy apps={featuredApps} />
    </Section>
  );
}
