import { Separator } from "@drakaniia/ui/separator";
import DotsBackground from "@/components/common/BackgroundDots";
import CompanyLocation from "./CompanyLocation";
import CompanyLogo from "./CompanyLogo";
import CompanyName from "./CompanyName";
import CompanyWebsite from "./CompanyWebsite";

interface CompanyMainProps {
  companyLogo: string;
  companyLogoAlt: string;
  companyName: string;
  companyLocation: string;
  companyWebsite: string;
  country: string;
}

export default function CompanyMain({
  companyLogo,
  companyLogoAlt,
  companyName,
  companyLocation,
  companyWebsite,
  country,
}: CompanyMainProps) {
  return (
    <div className="relative flex flex-col items-center gap-3 border-b border-dashed border-edge px-4 py-5 sm:flex-row sm:px-6 lg:px-8">
      <CompanyLogo
        companyLogo={companyLogo}
        companyLogoAlt={companyLogoAlt}
        companyName={companyName}
      />
      <div className="flex min-w-0 flex-col items-center gap-2 sm:items-start">
        <CompanyName companyName={companyName} />
        <div className="flex flex-wrap items-center justify-center gap-2 text-sm text-muted-foreground sm:justify-start">
          <CompanyLocation
            companyLocation={companyLocation}
            country={country}
          />
          {companyLocation && companyWebsite && (
            <Separator
              orientation="vertical"
              className="hidden sm:block data-[orientation=vertical]:h-4"
            />
          )}
          <CompanyWebsite companyWebsite={companyWebsite} />
        </div>
      </div>
      <DotsBackground gridId="company-main" fadeBottomMask />
    </div>
  );
}
