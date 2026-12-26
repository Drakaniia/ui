import { NAVIGATION_LINKS, SOCIAL_LINKS } from "@/lib/config";
import { CircleUserIcon } from "lucide-react";
import CardItem from "./CardItem";
import SocialLink from "./SocialLink";

const AboutMenu = () => {
  const aboutSection = NAVIGATION_LINKS.find((item) => item.label === "About");
  const aboutLinks = aboutSection?.subNavigationLinks || [];

  return (
    <div className="grid max-h-[calc(100dvh-6rem)] w-[540px] grid-cols-[60%_40%] divide-x divide-dashed divide-edge overflow-y-auto overscroll-contain">
      <div className="flex flex-col gap-1 p-1">
        {aboutLinks.map((item) => (
          <CardItem
            key={item.href}
            href={item.href}
            title={item.label}
            description={item.description || ""}
            icon={item.icon || CircleUserIcon}
            external={
              item.href.startsWith("http") || item.href.endsWith(".pdf")
            }
          />
        ))}
      </div>
      <div className="px-3 py-1">
        <div className="grid grid-cols-1">
          {SOCIAL_LINKS.map((link) => (
            <SocialLink key={link.href} {...link} />
          ))}
        </div>
      </div>
    </div>
  );
};

export default AboutMenu;
