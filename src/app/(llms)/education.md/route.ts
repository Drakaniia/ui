import { getEducationLLMText } from "@/features/education/lib/get-education-llm-text";

export const dynamic = "force-static";

export async function GET() {
  const content = `# Education

${await getEducationLLMText()}
`;

  return new Response(content, {
    headers: {
      "Content-Type": "text/markdown;charset=utf-8",
    },
  });
}
