import { changelog } from "@/.source/server";
import { createContentSource } from "@/lib/content/fumadocs";

export const changelogSource = createContentSource("/changelog", changelog);
