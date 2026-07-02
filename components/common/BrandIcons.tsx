import type { ReactElement, SVGProps } from "react";

export type IconProps = SVGProps<SVGSVGElement> & {
  readonly size?: number | string;
};

export type IconComponent = (props: IconProps) => ReactElement;

type TextIconProps = IconProps & {
  readonly label: string;
  readonly fontSize?: number;
  readonly fontWeight?: number | string;
};

const TextIcon = ({
  size = "1em",
  label,
  fontSize = 9,
  fontWeight = 700,
  ...props
}: TextIconProps): ReactElement => {
  return (
    <svg
      aria-hidden={props["aria-label"] ? undefined : true}
      focusable="false"
      height={size}
      role={props["aria-label"] ? "img" : undefined}
      viewBox="0 0 24 24"
      width={size}
      {...props}
    >
      <text
        dominantBaseline="central"
        fill="currentColor"
        fontFamily="Arial, Helvetica, sans-serif"
        fontSize={fontSize}
        fontWeight={fontWeight}
        textAnchor="middle"
        x="12"
        y="12"
      >
        {label}
      </text>
    </svg>
  );
};

export const XBrandIcon: IconComponent = (props) => (
  <TextIcon {...props} fontSize={14} label="X" />
);

export const GitHubBrandIcon: IconComponent = (props) => (
  <TextIcon {...props} fontSize={9} label="GH" />
);

export const LinkedInBrandIcon: IconComponent = (props) => (
  <TextIcon {...props} fontSize={10} label="in" />
);

export const FacebookBrandIcon: IconComponent = (props) => (
  <TextIcon {...props} fontSize={14} label="f" />
);

export const StravaBrandIcon: IconComponent = (props) => (
  <TextIcon {...props} fontSize={13} label="S" />
);

export const RedditBrandIcon: IconComponent = (props) => (
  <TextIcon {...props} fontSize={12} label="R" />
);

export const HackerNewsBrandIcon: IconComponent = (props) => (
  <TextIcon {...props} fontSize={9} label="HN" />
);

export const GoogleBrandIcon: IconComponent = (props) => (
  <TextIcon {...props} fontSize={14} label="G" />
);

export const LLMsIcon: IconComponent = (props) => (
  <TextIcon {...props} fontSize={10} label="AI" />
);

export const SitemapIcon: IconComponent = (props) => (
  <TextIcon {...props} fontSize={9} label="SM" />
);

export const NextIcon: IconComponent = (props) => (
  <TextIcon {...props} fontSize={13} label="N" />
);

export const TailwindIcon: IconComponent = (props) => (
  <TextIcon {...props} fontSize={9} label="TW" />
);

export const TypeScriptIcon: IconComponent = (props) => (
  <TextIcon {...props} fontSize={9} label="TS" />
);

export const AndroidIcon: IconComponent = (props) => (
  <TextIcon {...props} fontSize={9} label="AD" />
);

export const ReactLogoIcon: IconComponent = (props) => (
  <TextIcon {...props} fontSize={12} label="R" />
);

export const HtmlIcon: IconComponent = (props) => (
  <TextIcon {...props} fontSize={9} label="HTML" />
);

export const CssIcon: IconComponent = (props) => (
  <TextIcon {...props} fontSize={10} label="CSS" />
);

export const JavaScriptIcon: IconComponent = (props) => (
  <TextIcon {...props} fontSize={9} label="JS" />
);

export const FirebaseIcon: IconComponent = (props) => (
  <TextIcon {...props} fontSize={10} label="FB" />
);

export const JQueryIcon: IconComponent = (props) => (
  <TextIcon {...props} fontSize={9} label="JQ" />
);

export const PhotoshopIcon: IconComponent = (props) => (
  <TextIcon {...props} fontSize={9} label="PS" />
);

export const IllustratorIcon: IconComponent = (props) => (
  <TextIcon {...props} fontSize={9} label="AI" />
);

export const EclipseIcon: IconComponent = (props) => (
  <TextIcon {...props} fontSize={9} label="EC" />
);

export const KotlinIcon: IconComponent = (props) => (
  <TextIcon {...props} fontSize={13} label="K" />
);

export const JavaIcon: IconComponent = (props) => (
  <TextIcon {...props} fontSize={9} label="JV" />
);
