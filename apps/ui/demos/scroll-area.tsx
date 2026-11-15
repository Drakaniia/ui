import { ScrollArea } from "@drakaniia/ui/scroll-area";
import { Separator } from "@drakaniia/ui/separator";

const tags = Array.from({ length: 30 }, (_, i) => `v1.0.0-beta.${30 - i}`);

export default function ScrollAreaDemo() {
  return (
    <ScrollArea className="h-56 w-48 rounded-md border border-dashed border-edge">
      <div className="p-4 text-sm">
        <p className="mb-3 font-medium">Tags</p>
        {tags.map((tag) => (
          <div key={tag}>
            {tag}
            <Separator className="my-2" />
          </div>
        ))}
      </div>
    </ScrollArea>
  );
}
