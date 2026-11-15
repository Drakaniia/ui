import { blog } from "@/.source/server";
import { createContentSource } from "@/lib/content/fumadocs";

export const blogSource = createContentSource("/blog", blog);
