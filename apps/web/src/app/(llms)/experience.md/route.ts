import { getExperienceLLMText } from "@/features/experience/lib/get-experience-llm-text";

export const dynamic = "force-static";

export async function GET() {
  const content = `# Experience

${await getExperienceLLMText()}
`;

  return new Response(content, {
    headers: {
      "Content-Type": "text/markdown;charset=utf-8",
    },
  });
}
