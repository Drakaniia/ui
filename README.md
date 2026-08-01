# HireTimSF.com - Portfolio V4

<div align="center">
  <img src="docs/images/github-heading.jpg" alt="Project Overview" width="100%" />

  <br />

[![Next.js](https://img.shields.io/badge/Next.js-16-black?style=for-the-badge&logo=next.js&logoColor=white)](https://nextjs.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-v4-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=white)](https://tailwindcss.com/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.0-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![License](https://img.shields.io/badge/License-MIT-green?style=for-the-badge)](./LICENSE)

  <br />

  <h3>
    <a href="https://hiretimsf.com">🌐 Live Demo</a>
    <span> | </span>
    <a href="#-getting-started">🚀 Getting Started</a>
  </h3>
</div>

<br />

A minimal, high-performance portfolio and blog built with **Next.js 16 (App Router)**, **Tailwind CSS v4**, and **Shadcn UI**. It showcases my work as a Frontend Developer, featuring a clean design, dark mode support, and a fully functional MDX blog.

---

## 📸 Project Previews

### Desktop & Mobile

<div align="center">
  <img src="docs/images/github-desktop-mockup.jpg" alt="Desktop Preview" width="100%" />
  <br /><br />
  <img src="docs/images/github-mobile-mockup.jpg" alt="Mobile Preview" width="100%" />
</div>

### Responsive Design

<div align="center">
  <img src="docs/images/github-experience-section.png" alt="Responsive Experience Section" width="100%" />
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
| **Deployment** | [Render](https://render.com/)                     | Web service + managed PostgreSQL                |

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
- **pnpm**

### Installation

1. **Clone the repository**

   ```bash
   git clone https://github.com/hiretimsf/hiretimsf.com.git
   cd hiretimsf.com
   ```

2. **Install dependencies**

   ```bash
   pnpm install
   ```

3. **Configure Environment**

   Copy the example to create your local environment file:

   ```bash
   cp .env.example .env.local
   ```

   Open `.env.local` and add any optional integration variables you use locally:

   ```env
   # Optional keys, such as Resend or analytics IDs
   ```

4. **Start the Development Server**
   ```bash
   pnpm dev
   ```
   The site should be live at [http://localhost:3000](http://localhost:3000) (or the port shown in your terminal).

### Available Scripts

| Command                | Description                                  |
| :--------------------- | :------------------------------------------- |
| `pnpm dev`          | Starts the development server with Turbopack |
| `pnpm build`        | Builds the application for production        |
| `pnpm start`        | Starts the production server                 |
| `pnpm lint`         | Runs ESLint checks                           |
| `pnpm format:write` | Formats code using Prettier                  |
| `pnpm validate-seo` | Validates SEO configuration                  |

---

## 🚀 Deploying to Render

The portfolio deploys to [Render](https://render.com) from your GitHub repo — every push to `main` triggers a build and deploy automatically. Render **supports private repositories**.

### One-click with the Blueprint

A [`render.yaml`](./render.yaml) Blueprint is included — it defines the web service plus a managed PostgreSQL database. In the Render dashboard:

1. **New +** → **Blueprint** → connect your GitHub account and pick `Drakaniia/Portfolio_V2`.
2. Render detects `render.yaml` and provisions the web service + Postgres automatically.
3. Fill in the **secret env vars** (marked with `sync: false` in the Blueprint): `BETTER_AUTH_SECRET`, `RESEND_API_KEY`, `GITHUB_API_TOKEN`, and `NEXT_PUBLIC_BASE_URL` (set this to your site URL once known).
4. Click **Apply** → Render builds and deploys.

### Manual setup (no Blueprint)

1. **New +** → **Web Service** → connect your private repo, branch `main`, environment **Node**.
2. Build settings:

   | Setting       | Value                                        |
   | ------------- | -------------------------------------------- |
   | Build command | `pnpm install --frozen-lockfile && pnpm build` |
   | Start command | `pnpm start`                                 |

   `pnpm build` runs `prisma generate && prisma migrate deploy && next build`, so a reachable `DATABASE_URL` is required during the build.

3. **New +** → **PostgreSQL** → create a database, then copy its **Internal Database URL** into the web service's `DATABASE_URL` env var.
4. Add the env vars from `.env.example` (minimum: `DATABASE_URL`, `BETTER_AUTH_SECRET`, `RESEND_API_KEY`, `NEXT_PUBLIC_BASE_URL`).

### Notes

> ⚠️ **Domain and auth:** `src/lib/auth.ts` (trusted origins + cookie domain), `src/lib/string/url.ts`, and the security headers in `next.config.mjs` hardcode `hiretimsf.com`. If you keep `hiretimsf.com` as your custom domain, no changes are needed. If you switch to a new domain, update those files first or better-auth OAuth/cookies will break.

> ⚠️ **Free tier limits:** web services spin down after 15 min of inactivity (first request after sleep is slow), free PostgreSQL expires after 30 days, and custom domains require a paid plan.

> **Note:** `next.config.mjs` sets `output: "standalone"` (smaller builds, faster cold starts) — compatible with Render, Vercel, and local dev.

---

## 🏗️ Project Structure

A quick look at the top-level directory structure:

```
hiretimsf.com/
├── actions/        # Server actions for mutations/data
├── app/            # Next.js App Router (pages & layouts)
├── components/     # React components (atomic: ui, common, layout)
│   ├── common/     # Reusable business components (cards, icons)
│   ├── layout/     # Structural components (Header, Footer)
│   ├── ui/         # Shadcn UI primitives
│   └── mdx/        # MDX-specific components
├── config/         # Static configuration (site, nav, SEO)
├── features/       # Feature-based modules (blog, projects, home)
│   ├── blog/       # Blog logic, components, and content
│   ├── projects/   # Portfolio projects data and components
│   └── home/       # Landing page sections
├── hooks/          # Custom React hooks (useMedia, useDebounce)
├── lib/            # Shared utilities (utils, config)
├── public/         # Static assets (images, fonts)
├── styles/         # Global styles & Tailwind setup
└── types/          # TypeScript type definitions
```

---

## 🕰️ Previous Versions

A history of my portfolio evolution:

<div align="center">
  <img src="docs/images/github-previous-versions.jpg" alt="Previous Versions" width="100%" />
</div>

- **v3** (2024): [Live Demo](https://hiretimsf.vercel.app/) - Next.js 16, Motion
- **v2** (2023): [Live Demo](https://tim-portfolio-web-v2.vercel.app/) - Next.js 15, Framer Motion
- **v1** (2022): [Live Demo](https://tim-portfolio-web-v1.vercel.app/) - Next.js 13, Basic Tailwind
- **v0** (2021): [Live Demo](https://personal-website-76368.web.app/index.html) - HTML, CSS, jQuery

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
  <a href="https://hiretimsf.com/contact">
    <img src="docs/images/github-contact.jpg" alt="Contact Me" width="100%" />
  </a>
</div>
