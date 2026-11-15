import { Button } from "@drakaniia/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@drakaniia/ui/popover";

export default function PopoverDemo() {
  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button variant="outline">Open popover</Button>
      </PopoverTrigger>
      <PopoverContent className="text-sm">
        <p className="font-medium">Dimensions</p>
        <p className="text-muted-foreground">Set the width and height of the layer.</p>
      </PopoverContent>
    </Popover>
  );
}
