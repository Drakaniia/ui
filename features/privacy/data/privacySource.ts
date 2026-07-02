import { privacy } from "@/.source/server";
import { createContentSource } from "@/lib/content/fumadocs";

export const privacySource = createContentSource("/privacy", privacy);
