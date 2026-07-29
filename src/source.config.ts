import { z } from "zod";
import {
  defineCollections,
  defineDocs,
  defineConfig,
  frontmatterSchema,
} from "fumadocs-mdx/config";
import lastModified from "fumadocs-mdx/plugins/last-modified";
import {
  baseProjectSchema,
  blogPostSchema,
  privacySchema,
  changelogSchema,
} from "@/lib/config";



export const about = defineDocs({
  dir: "src/features/about/content",
  docs: defineCollections({
    type: "doc",
    dir: "src/features/about/content",
    schema: frontmatterSchema.extend({
      title: z.string(),
      description: z.string().optional(),
      imageUrl: z.string().optional(),
      imageUrlDesktop: z.string().optional(),
      imageUrlMobile: z.string().optional(),
      imageAlt: z.string().optional(),
    }),
  }),
});

export const webApps = defineDocs({
  dir: "src/features/about/content/web-apps",
  docs: defineCollections({
    type: "doc",
    dir: "src/features/about/content/web-apps",
    schema: baseProjectSchema.extend({
      imageUrl: baseProjectSchema.shape.imageUrl.unwrap(),
      imageAlt: baseProjectSchema.shape.imageAlt.unwrap(),
    }),
  }),
});

export const projects = defineDocs({
  dir: "src/features/projects/content",
  docs: defineCollections({
    type: "doc",
    dir: "src/features/projects/content",
    schema: baseProjectSchema,
  }),
});

export const experience = defineDocs({
  dir: "src/features/experience/content",
});

export const education = defineDocs({
  dir: "src/features/education/content",
});

export const blog = defineDocs({
  dir: "src/features/blog/content",
  docs: defineCollections({
    type: "doc",
    dir: "src/features/blog/content",
    schema: blogPostSchema,
  }),
});

export const privacy = defineDocs({
  dir: "src/features/privacy/content",
  docs: defineCollections({
    type: "doc",
    dir: "src/features/privacy/content",
    schema: privacySchema,
  }),
});

export const changelog = defineDocs({
  dir: "src/features/changelog/content",
  docs: defineCollections({
    type: "doc",
    dir: "src/features/changelog/content",
    schema: changelogSchema,
  }),
});

export default defineConfig({
  plugins: [lastModified()],
});
