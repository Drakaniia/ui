import { experience } from "@/.source/server";
import { createContentSource } from "@/lib/content/fumadocs";

export const experienceSource = createContentSource("/experience", experience);
