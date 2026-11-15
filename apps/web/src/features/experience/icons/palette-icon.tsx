import { Palette } from "lucide-react";
import type { ComponentProps } from "react";

type IconProps = ComponentProps<typeof Palette>;

function PaletteIcon(props: IconProps) {
  return <Palette {...props} />;
}

export default PaletteIcon;
