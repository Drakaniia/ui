import { GraduationCap } from "lucide-react";
import type { ComponentProps } from "react";

type IconProps = ComponentProps<typeof GraduationCap>;

function GraduationCapIcon(props: IconProps) {
  return <GraduationCap {...props} />;
}

export default GraduationCapIcon;
