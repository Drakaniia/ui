import { cn } from "@/lib/utils";

type CompanyNameProps = {
  className?: string;
  companyName: string;
};

export default function CompanyName({
  className,
  companyName,
}: CompanyNameProps) {
  if (!companyName) {
    return null;
  }

  return (
    <h3
      className={cn(
        "text-foreground inline-block text-center align-middle text-xl leading-snug font-semibold tracking-tight text-balance sm:text-left",
        className,
      )}
    >
      {companyName}
    </h3>
  );
}
