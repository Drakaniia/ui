import Section from "@/components/layout/main/Section";
import SeeAllLink from "@/components/common/SeeAllLink";

import { GET_FEATURED_APPS } from "@/features/home/data/source";
import FeaturedAppsLazy from "./FeaturedAppsLazy";

const PREVIEW_LIMIT = 3;

export default function FeaturedAppsSection() {
  const featuredApps = GET_FEATURED_APPS();
  const previewApps = featuredApps.slice(0, PREVIEW_LIMIT);

  return (
    <Section gridId="featured-apps" id="featured-apps">
      <FeaturedAppsLazy apps={previewApps} />
      {featuredApps.length > PREVIEW_LIMIT && (
        <SeeAllLink href="/projects" className="mt-6">
          See all apps
        </SeeAllLink>
      )}
    </Section>
  );
}
