import { Avatar, AvatarFallback } from "@drakaniia/ui/avatar";

export default function AvatarDemo() {
  return (
    <div className="flex gap-3">
      <Avatar>
        <AvatarFallback>DK</AvatarFallback>
      </Avatar>
      <Avatar className="size-12">
        <AvatarFallback>UI</AvatarFallback>
      </Avatar>
    </div>
  );
}
