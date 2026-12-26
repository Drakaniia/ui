import { about } from "@/.source/server";
import { createContentSource } from "@/lib/content/fumadocs";

export const aboutSource = createContentSource("/about", about);
