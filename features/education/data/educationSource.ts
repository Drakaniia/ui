import { education } from "@/.source/server";
import { createContentSource } from "@/lib/content/fumadocs";

export const educationSource = createContentSource("/education", education);
