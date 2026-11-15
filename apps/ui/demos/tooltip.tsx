import { Button } from "@drakaniia/ui/button";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@drakaniia/ui/tooltip";

export default function TooltipDemo() {
  return (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger asChild>
          <Button variant="outline">Hover me</Button>
        </TooltipTrigger>
        <TooltipContent>Add to library</TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
}
