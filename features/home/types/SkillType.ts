import type { IconComponent } from "@/components/common/BrandIcons";

type SkillDescriptionPart = {
  text: string;
  icon?: IconComponent;
  className?: string;
};

type SkillType = {
  name?: string;
  description: string | SkillDescriptionPart[];
  href?: string;
  icons?: IconComponent[];
};

export type { SkillType, SkillDescriptionPart };
