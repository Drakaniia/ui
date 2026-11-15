import { Input } from "@drakaniia/ui/input";

export default function InputDemo() {
  return (
    <div className="grid w-full max-w-sm gap-3">
      <Input type="email" placeholder="you@example.com" />
      <Input placeholder="Invalid" aria-invalid />
      <Input placeholder="Disabled" disabled />
    </div>
  );
}
