# Portfolio Website

<div align="center">
  <img src="apps/web/package/docs/images/github-heading.jpg" alt="Project Overview" width="100%" />

  <br />

[![Next.js](https://img.shields.io/badge/Next.js-16-black?style=for-the-badge&logo=next.js&logoColor=white)](https://nextjs.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-v4-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=white)](https://tailwindcss.com/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.0-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![License](https://img.shields.io/badge/License-MIT-green?style=for-the-badge)](./LICENSE)

  <br />

  <h3>
    <a href="https://drakaniia.com">🌐 Live Demo</a>
    <span> | </span>
    <a href="#-getting-started">🚀 Getting Started</a>
  </h3>
</div>

<br />

A minimal, high-performance portfolio and blog built with **Next.js 16 (App Router)**, **Tailwind CSS v4**, and **Shadcn UI**. It showcases my work as an AI Engineer & Design Engineer, featuring a clean design, dark mode support, and a fully functional MDX blog.

---

## 📸 Project Previews

### Desktop & Mobile

<div align="center">
  <img src="apps/web/package/docs/images/github-desktop-mockup.jpg" alt="Desktop Preview" width="100%" />
  <br /><br />
  <img src="apps/web/package/docs/images/github-mobile-mockup.jpg" alt="Mobile Preview" width="100%" />
</div>

### Responsive Design

<div align="center">
  <img src="apps/web/package/docs/images/github-experience-section.png" alt="Responsive Experience Section" width="100%" />
</div>

---

## 🛠️ Tech Stack

Built with the latest web technologies for optimal performance and developer experience.

| Category       | Technology                                        | Description                                     |
| -------------- | ------------------------------------------------- | ----------------------------------------------- |
| **Framework**  | [Next.js 16](https://nextjs.org/)                 | App Router, Turbopack, Server Components        |
| **Styling**    | [Tailwind CSS v4](https://tailwindcss.com/)       | Utility-first CSS framework                     |
| **UI Library** | [shadcn/ui](https://ui.shadcn.com/)               | Accessible & customizable components            |
| **Animation**  | [Motion](https://motion.dev/)                     | Declarative animations (formerly Framer Motion) |
| **Content**    | [Fumadocs](https://fumadocs.dev/)                 | MDX-based content management                    |
| **State**      | [Nuqs](https://nuqs.47ng.com/)                    | URL state management                            |
| **Analytics**  | [Google Analytics](https://analytics.google.com/) | Product analytics & insights                    |
| **Deployment** | [Vercel](https://vercel.com/)                     | Next.js native hosting with serverless Postgres |

---

## ✨ Key Features

- **🎨 Modern Aesthetic**: Minimalist design with a focus on typography and whitespace.
- **🌗 Dark Mode**: Seamless theme switching with system preference detection.
- **⚡ High Performance**: Optimized Core Web Vitals, fast LCP/FCP using Next.js 16.
- **📝 MDX Blog**: Write content in Markdown/MDX with syntax highlighting and custom components.
- **🔎 Smart Search**: Client-side fuzzy search with keyword highlighting.
- **Comments Paused**: Comments are currently disabled while database features are paused.
- **Engagement Paused**: View counters and reaction emojis are currently disabled.

- **📱 Responsive**: Fluid layouts that adapt perfectly to mobile, tablet, and desktop.
- **🔍 SEO Ready**: JSON-LD schema, dynamic sitemap, robots.txt, and Open Graph tags.

---

## 🚀 Getting Started

Follow these steps to run the project locally.

### Prerequisites

- **Node.js** 20+ installed
- **bun** (>= 1.1)

### Installation

1. **Clone the repository**

   ```bash
   git clone https://github.com/Drakaniia/Portfolio-Website.git
   cd Portfolio-Website
   ```

2. **Install dependencies**

   ```bash
   bun install
   ```

3. **Configure Environment**

   Copy the example to create your local environment file:

   ```bash
   cp apps/web/.env.example apps/web/.env.local
   ```

   Open `.env.local` and add any optional integration variables you use locally:

   ```env
   # Optional keys, such as Resend or analytics IDs
   ```

4. **Start the Development Server**
   ```bash
   bun dev
   ```
   The site should be live at [http://localhost:3000](http://localhost:3000) (or the port shown in your terminal).

### Available Scripts

| Command                | Description                                  |
| :--------------------- | :------------------------------------------- |
| `bun dev`          | Starts the development server with Turbopack |
| `bun run build`    | Builds the application for production        |
| `bun run start`    | Starts the production server                 |
| `bun run lint`     | Runs ESLint checks                           |
| `bun run format:write` | Formats code using Prettier              |
| `bun run validate-seo` | Validates SEO configuration              |

---

## 🚀 Deploying to Vercel

The portfolio deploys to [Vercel](https://vercel.com) from your GitHub repo — every push to `main` triggers a build and deploy automatically.

### One-click deployment

1. Push this repo to GitHub.
2. In the Vercel dashboard, **Add New** → **Project** → import the repo and set **Root Directory** to `apps/web`.
3. Vercel auto-detects Next.js — `vercel.json` sets the install/build commands (`bun install` / `bun run build`), which run `prisma generate && prisma migrate deploy && next build` via the `build` script.
4. Add the env vars from `.env.example` (minimum: `DATABASE_URL`, `DIRECT_URL`, `BETTER_AUTH_SECRET`, `BREVO_API_KEY`, `FORMSPREE_FORM_ID`, `NEXT_PUBLIC_BASE_URL`).
5. Click **Deploy** — Vercel builds and deploys.

### Database

`DATABASE_URL` must point at a reachable Postgres during the build (the build runs `prisma migrate deploy`) and at runtime. Use a managed Postgres provider such as [Neon](https://neon.tech), [Supabase](https://supabase.com), or Vercel Postgres.

**Neon users must also set `DIRECT_URL`** to the *direct* (non-pooled) connection string — the same connection but without `-pooler` in the hostname. The Prisma CLI (`prisma migrate deploy`) reads `DIRECT_URL` from `prisma.config.ts`; running migrations through the pooled connection fails with `P1002` because the pooler can't hold the session-level advisory locks Prisma Migrate requires. The app runtime keeps using the pooled `DATABASE_URL` for queries.

### Notes

> ⚠️ **Domain and auth:** `src/lib/auth.ts` (trusted origins + cookie domain), `src/lib/string/url.ts`, and the security headers in `next.config.mjs` hardcode `drakaniia.com`. If you keep `drakaniia.com` as your custom domain, no changes are needed. If you switch to a new domain, update those files first or better-auth OAuth/cookies will break.

> 🔑 **OAuth callback URLs:** better-auth derives the redirect URI from the domain the user is on (it is not pinned to a single domain unless you set `baseURL` in `src/lib/auth.ts`). GitHub and Google match the redirect URI **exactly** — every domain you serve from must be registered, or login fails with *"The redirect_uri is not associated with this application"*. Register the full list below in **each** OAuth app (GitHub: Settings → Developer settings → OAuth Apps → *Authorization callback URL*; Google: *Authorized redirect URIs*):
>
> ```
> https://drakaniia.com/api/auth/callback/github
> https://www.drakaniia.com/api/auth/callback/github
> https://alistair-web.vercel.app/api/auth/callback/github
> http://localhost:3000/api/auth/callback/github
> ```
>
> (same URLs with `/callback/google` for Google, one line per entry).
>
> **If the error still appears on a registered domain:** the `client_id` in the failing URL (check the address bar on GitHub's error page) belongs to a *different* OAuth app than the one where the callback was added — GitHub validates against the app that owns the `client_id`. Copy the `GITHUB_CLIENT_ID`/`GITHUB_CLIENT_SECRET` from the same app that has the callbacks registered, then redeploy.

> **Note:** `vercel.json` pins the framework and build/install commands. Deploys are standard Next.js builds — no special output mode needed.

---

## 🏗️ Project Structure

A quick look at the top-level directory structure:

The repo is a Bun-workspaces monorepo; the portfolio lives in `apps/web`, and the tree below is relative to it.

```
apps/web/
├── src/                    # All application source
│   ├── app/                # Next.js App Router (pages, layouts, route handlers)
│   ├── actions/            # Server actions for mutations/data
│   ├── components/         # React components (atomic: ui, common, layout, fuma, mdx)
│   ├── features/           # Feature-based modules (blog, projects, home, …)
│   │   ├── blog/           # Blog logic, components, and content
│   │   ├── projects/       # Portfolio projects data and components
│   │   └── home/           # Landing page sections
│   ├── hooks/              # Custom React hooks (useMedia, useDebounce)
│   ├── lib/                # Shared utilities (config, auth, prisma, ui, …)
│   ├── styles/             # Global styles & Tailwind setup
│   ├── types/              # TypeScript type definitions
│   └── source.config.ts    # fumadocs-mdx content collections
│
├── package/                # Non-application tooling
│   ├── docs/               # README screenshots
│   ├── prisma/             # Prisma schema + migrations
│   ├── generated/prisma/   # Generated Prisma client (gitignored)
│   ├── reports/            # Lighthouse reports (gitignored)
│   └── scripts/            # Dev/build/verification scripts
│
├── public/                 # Static assets (images, icons, favicons) — must stay at root
├── .source/                # Generated fumadocs-mdx output (gitignored)
├── package.json  next.config.mjs  tsconfig.json  prisma.config.ts
└── components.json  postcss.config.mjs  eslint.config.mjs  vercel.json
```

> **Why `src/` and `public/` stay at the root:** Next.js only discovers the App Router at `<root>/app` or `<root>/src/app`, and serves `public/` exclusively from the project root. Config files (`package.json`, `next.config.mjs`, `tsconfig.json`) and `.env.*` must also remain at the root.

---

## 🕰️ Previous Versions

A history of my portfolio evolution:

- **Current**: [Live Demo](https://drakaniia.com/) - Next.js 16, Tailwind CSS v4
- **v1** (2024): [Live Demo](https://drakaniia.github.io/Portfolio-Website/) - HTML, CSS, JavaScript (my first portfolio, built during my 1st year)

---

## 📄 License

This project is open source and available under the [MIT License](./LICENSE).

---

## 🙏 Acknowledgments

Special thanks to the open-source community and the creators of these tools:

- [Fumadocs](https://fumadocs.dev) for the amazing documentation framework.
- [shadcn/ui](https://ui.shadcn.com) for the beautiful component primitives.
- [Lucide](https://lucide.dev) for the crisp icon set.

<div align="center">
  <a href="https://drakaniia.com/contact">
    <img src="apps/web/package/docs/images/github-contact.jpg" alt="Contact Me" width="100%" />
  </a>
</div>
