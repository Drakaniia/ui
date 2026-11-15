import { Separator } from "@drakaniia/ui/separator";

export default function SeparatorDemo() {
  return (
    <div className="text-sm">
      <p className="font-medium">@drakaniia/ui</p>
      <p className="text-muted-foreground">Dashed technical components.</p>
      <Separator className="my-4" />
      <div className="flex h-5 items-center gap-4">
        <span>Docs</span>
        <Separator orientation="vertical" />
        <span>CLI</span>
        <Separator orientation="vertical" />
        <span>Registry</span>
      </div>
    </div>
  );
}
