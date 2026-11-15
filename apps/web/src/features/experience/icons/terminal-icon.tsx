import { Terminal } from "lucide-react";
import type { ComponentProps } from "react";

type IconProps = ComponentProps<typeof Terminal>;

function TerminalIcon(props: IconProps) {
  return <Terminal {...props} />;
}

export default TerminalIcon;
