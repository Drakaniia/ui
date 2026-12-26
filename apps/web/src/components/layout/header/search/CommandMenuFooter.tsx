import { useCommandState } from "cmdk";
import { CornerDownLeftIcon } from "lucide-react";
import { Kbd } from "@drakaniia/ui/kbd";
import { Separator } from "@drakaniia/ui/separator";
import { COMMAND_META_MAP, ENTER_ACTION_LABELS } from "./constants";

/**
 * CommandMenuFooter
 *
 * Displays contextual actions at the bottom of the command menu (e.g., "Go to Page", "Open Link").
 */
export function CommandMenuFooter() {
  // Get the currently selected command item value
  const selectedCommandKind = useCommandState(
    (state) =>
      COMMAND_META_MAP.get((state.value ?? "").toLowerCase())?.commandKind ??
      "page",
  );

  return (
    <div className="hidden h-10 shrink-0 items-center border-t bg-muted/50 px-4 text-xs font-medium sm:flex">
      <div className="flex shrink-0 items-center gap-2">
        <span>{ENTER_ACTION_LABELS[selectedCommandKind]}</span>
        <Kbd>
          <CornerDownLeftIcon />
        </Kbd>
        <Separator
          orientation="vertical"
          className="data-[orientation=vertical]:h-4"
        />
        <span className="text-muted-foreground">Exit</span>
        <Kbd>Esc</Kbd>
      </div>
    </div>
  );
}
