# Blog Post Spec: "How I Won the Pitch Deck Competition — The Foresty Story"

## 1. Overview

A personal narrative blog post about winning the Introduction to Human-Computer Interaction (HCI) Pitch Deck competition at Bukidnon State University with the "Foresty" mobile app concept. The post focuses on the competition day, the work behind it, and the achievement of earning a **flat 1.0 grade** — the only student in the entire BSIT batch to do so.

---

## 2. Author & Metadata

| Field | Value |
|---|---|
| **Author** | Alistair Ybañez |
| **Author Avatar** | `/images/logo.png` |
| **Author Avatar Alt** | Headshot of Alistair Ybañez |
| **Created** | `2025-05-13` |
| **Category** | `University` |
| **Tags** | `["UI/UX", "Pitch Deck", "HCI", "Figma", "Case Study", "University", "Achievement"]` |
| **SEO Keywords** | See §3 |

---

## 3. SEO Keywords

```
- Foresty mobile app concept
- HCI pitch deck competition Bukidnon State
- BSIT flat 1.0 achievement
- UI/UX case study Foresty
- Figma prototype HCI project
- Bukidnon State University pitch deck winner
```

---

## 4. Visual Assets

### Existing images in `/public/images/blog/pitch-deck-competition/`:

| File | Purpose |
|---|---|
| `cover.jpg` | Blog cover image (OG, listing card) |
| `figma-interface-screenshot.png` | Screenshot of the Foresty Figma design (used in post body) |

### Additional assets needed:
- `thumbnail.jpg` — Thumbnail for blog listing cards (can reuse cover.jpg if none exists)

---

## 5. Interactive Embeds (Core Requirements)

The user specifically asked for **embedded previews** so visitors can explore the project without leaving the page. These are essential features:

### 5.1 Figma Prototype Embed
- **Type**: Interactive Figma prototype iframe embed
- **Source**: `https://www.figma.com/proto/XIlYkl3EI7jbH4KUebU7H7/Foresty?node-id=32-2&starting-point-node-id=61%3A88&t=HRLnaqq6qfY8ZeH5-1`
- **Implementation**: Use Figma's embed iframe with `https://www.figma.com/embed?embed_host=share&url=...` pattern
- **Behavior**: 
  - Shows full interactive prototype inline
  - Responsive (adjusts to container width)
  - Has a distinguishable frame/border that matches the blog's design system
  - Option to open fullscreen in a new tab

### 5.2 Behance Case Study Embed
- **Type**: Embedded Behance preview card
- **Source**: `https://www.behance.net/gallery/253520295/Foresty`
- **Implementation**: Use Behance's standard embed iframe
- **Behavior**: Shows the Behance gallery preview inline within the post

### 5.3 Video Demo Link
- **Type**: Google Drive video embed
- **Source**: `https://drive.google.com/file/d/1HL_qACxeJe_DD6TYIzqFYtzWOOIcKBDy/view?usp=sharing`
- **Implementation**: 
  - Embed the Google Drive video player via iframe
  - Alternative: Download and host the video, or embed via `<video>` tag

---

## 6. Content Outline (MDX Structure)

The blog post follows the established `<Steps>` / `<Step>` component pattern used in all other blog posts.

### Frontmatter

```yaml
---
title: "How I Won the Pitch Deck Competition and Earned a Flat 1.0 in HCI"
description: "I built the Foresty mobile app concept for my HCI class at Bukidnon State University. Despite being down to a two-person team, I earned a flat 1.0 grade — the only student in the entire BSIT batch to do so."
image: "/images/blog/pitch-deck-competition/cover.jpg"
imageAlt: "Foresty mobile app UI/UX concept — pitch deck competition winner"
author: "Alistair Ybañez"
authorAvatar: "/images/logo.png"
authorAvatarAlt: "Headshot of Alistair Ybañez"
created: "2025-05-13"
category: "University"
tags: ["UI/UX", "Pitch Deck", "HCI", "Figma", "Case Study", "University", "Achievement"]
seo:
  [
    "Foresty mobile app concept",
    "HCI pitch deck competition Bukidnon State",
    "BSIT flat 1.0 achievement",
    "UI/UX case study Foresty",
    "Figma prototype HCI project",
    "Bukidnon State University pitch deck winner",
  ]
---
```

### Step 1: The Setup
- **Context**: Introduction to Human-Computer Interaction major subject
- **The original plan**: A pitch deck competition that didn't happen due to time constraints
- **The pivot**: Instructor (Czarissa Louise Navidad) decided to review all pitch deck projects by group
- **3-person group**: User (Alistair), Miershan Cantiver, and a 3rd member who dropped out
- **The arrangement**: Miershan handled Computer Programming 1, Alistair handled all UI/UX for Foresty

### Step 2: The Foresty Project
- **What is Foresty?**: A mobile app concept (the full case study on Behance)
- **3 deliverables required**:
  1. Full Figma prototype (interactive)
  2. Case study PDF → published on Behance
  3. Video demo
- **Screenshot**: `figma-interface-screenshot.png`
- **Embedded Figma prototype**: Full interactive prototype

### Step 3: The Pitch Deck
- **What was presented**: The pitch deck showcasing Foresty
- **The moment**: Presenting to the instructor and class
- **Embedded Figma prototype**: (interactive)

### Step 4: The Result
- **The grade**: Flat 1.0 (highest possible grade)
- **The significance**: Only student in the entire BSIT batch to receive flat 1.0
- **The comparison**: Even the best designer and top student did not achieve flat 1.0
- **The pride**: Deeply personal achievement

### Step 5: Credits & Resources
- **Miershan Cantiver** — Groupmate who handled Computer Programming 1
- **Czarissa Louise Navidad** — HCI Instructor
- **Links**:
  - Figma Design: [link]
  - Figma Prototype: [link]
  - Behance Case Study: [link] (with embedded preview)
  - Video Demo: [link] (if applicable)

---

## 7. Technical Implementation Notes

### 7.1 File to Create
- `src/features/blog/content/pitch-deck-competition.mdx` — The blog post content

### 7.2 Auto-registration
The blog post will be automatically registered because:
- It's placed in `src/features/blog/content/`
- The `source.config.ts` already has the `blog` collection pointing to that directory
- The `blogPostSchema` in `src/lib/config/schemas.ts` validates the frontmatter

### 7.3 Image Path
- Cover: `/images/blog/pitch-deck-competition/cover.jpg`
- Screenshot: `/images/blog/pitch-deck-competition/figma-interface-screenshot.png`
- Thumbnail: `/images/blog/pitch-deck-competition/thumbnail.jpg` (may be needed)

### 7.4 Embed Components
Two approaches for Figma/Behance embeds:
1. **Figma Embed**: 
   ```html
   <iframe style="border:1px solid rgba(0,0,0,0.1)" width="800" height="450" 
     src="https://www.figma.com/embed?embed_host=share&url=https%3A%2F%2Fwww.figma.com%2Fproto%2FXIlYkl3EI7jbH4KUebU7H7%2FForesty%3Fnode-id%3D32-2%26starting-point-node-id%3D61%253A88%26t%3DHRLnaqq6qfY8ZeH5-1" 
     allowfullscreen>
   </iframe>
   ```
2. **Behance Embed**: Use Behance's embed widget URL

Consider creating reusable embed wrapper components or using an MDX component to make embeds consistent.

---

## 8. Design Decisions Documented

| Decision | Choice | Rationale |
|---|---|---|
| Post format | `<Steps>` narrative | Matches existing blog pattern |
| Embed preview | Interactive Figma embed + Behance embed | User request — essential feature |
| Video embed | Google Drive iframe | User's video is on Google Drive |
| Focus | Competition/win focused | User chose "focused on the win" |
| Thumbnail | TBD — may reuse cover.jpg | Other posts have separate thumbnails |

---

## 9. Open Questions / Future Considerations

- [ ] Confirm if a separate `thumbnail.jpg` is needed or if `cover.jpg` can double as it
- [ ] Confirm the exact wording of the title (user may have preferences)
- [ ] Video: embed via Google Drive iframe vs. download/re-upload to a video platform
- [ ] Consider creating reusable `FigmaEmbed` and `BehanceEmbed` MDX components
- [ ] Consider adding a "View Full Case Study" button alongside the Behance embed
- [ ] Check if any additional images from the Behance gallery should be added to the blog asset folder

---

## 10. Related Resources

| Resource | URL |
|---|---|
| Figma Design | https://www.figma.com/design/XIlYkl3EI7jbH4KUebU7H7/Foresty |
| Figma Prototype | https://www.figma.com/proto/XIlYkl3EI7jbH4KUebU7H7/Foresty |
| Behance Gallery | https://www.behance.net/gallery/253520295/Foresty |
| Video Demo | https://drive.google.com/file/d/1HL_qACxeJe_DD6TYIzqFYtzWOOIcKBDy/view |
