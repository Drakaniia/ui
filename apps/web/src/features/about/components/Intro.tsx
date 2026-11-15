import { Paragraph } from "@/components/mdx/paragraph";
import { INTRO, TAGLINE } from "@/lib/config/user";

/**
 * Opening copy of the About page. Rendered from the same constants that back the
 * hero tagline and the Home meta description, so the wording can't drift.
 */
export default function Intro() {
  return (
    <>
      <Paragraph>{INTRO}</Paragraph>
      <Paragraph>{TAGLINE}</Paragraph>
    </>
  );
}
