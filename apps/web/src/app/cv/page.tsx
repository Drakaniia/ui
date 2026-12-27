import fs from "fs";
import path from "path";
import type { Metadata } from "next";

import Divider from "@/components/layout/Divider";
import Title from "@/components/layout/main/Title";
import { HEAD } from "@/lib/config";
import { getBaseUrl } from "@/lib/utils";
import type { HeadType } from "@/types";
import { CV_PDF_DOWNLOAD_NAME } from "@/features/cv/config/cv-extras";
import { getCvData } from "@/features/cv/lib/get-cv-data.server";
import { CvToolbar } from "@/features/cv/components/CvToolbar";
import { CvDocument } from "@/features/cv/components/CvDocument";

const page = HEAD.find((item: HeadType) => item.page === "CV") as HeadType;

export const metadata: Metadata = {
  title: page.title,
  description: page.description,
  metadataBase: new URL(getBaseUrl()),
  alternates: {
    canonical: getBaseUrl(page.slug),
  },
  openGraph: {
    title: page.title,
    description: page.description,
    url: getBaseUrl(page.slug),
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: page.title,
    description: page.description,
  },
};

export default function CvPage() {
  const cv = getCvData();
  const hasPdf = fs.existsSync(
    path.join(process.cwd(), "public/cv", CV_PDF_DOWNLOAD_NAME),
  );

  return (
    <>
      <div data-cv-print-hide="">
        <Divider short={true} />
        <Title as="h1" title="Curriculum Vitae" gridId="grid-cv" />
        <Divider plain={true} />
      </div>

      <CvToolbar projectCount={cv.projects.length} hasPdf={hasPdf} />

      <div className="bg-muted/30 px-3 py-6 sm:px-6 sm:py-10 print:bg-white print:p-0">
        <CvDocument cv={cv} />
      </div>

      <div data-cv-print-hide="">
        <Divider short={true} borderBottom={false} />
      </div>
    </>
  );
}
