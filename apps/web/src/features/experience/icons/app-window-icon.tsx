import { AppWindow } from "lucide-react";
import type { ComponentProps } from "react";

type IconProps = ComponentProps<typeof AppWindow>;

function AppWindowIcon(props: IconProps) {
  return <AppWindow {...props} />;
}

export default AppWindowIcon;
