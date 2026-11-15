import { Sparkles } from "lucide-react";
import type { ComponentProps } from "react";

type IconProps = ComponentProps<typeof Sparkles>;

function SparklesIcon(props: IconProps) {
  return <Sparkles {...props} />;
}

export default SparklesIcon;
