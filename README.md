# Graphic design portfolio — cutting mat

Graphic design portfolio as a cutting-mat workspace: draggable project cutouts, pan/zoom, and a split view for case studies.

Live: [graphic-design-portfolio-wine.vercel.app](https://graphic-design-portfolio-wine.vercel.app)

## Stack

- [Next.js](https://nextjs.org) (App Router)
- [Tailwind CSS](https://tailwindcss.com) v4
- [Framer Motion](https://www.framer.com/motion/)
- [IBM Carbon icons](https://carbondesignsystem.com/guidelines/icons/library/)

## Run locally

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Customize content

### Bio, name, contact links, resume

Edit [`lib/projects.ts`](lib/projects.ts): `bio.name`, `bio.blurb`, `bio.links`, and default positions `bio.bioPosition` / `bio.resumePosition`.

[`public/resume.pdf`](public/resume.pdf) is a bundled sample PDF so the download card works out of the box — replace it with your résumé (keep the filename `resume.pdf`, or update the path in [`components/ResumeCard.tsx`](components/ResumeCard.tsx)).

### Categories (toolbar icons)

Still in [`lib/projects.ts`](lib/projects.ts): the `categories` array. Each row maps to one Carbon icon button in the bottom toolbar and filters projects by `category` id. Toggle the same category again to clear the filter.

### Projects and placeholders

Each entry in `projects` includes:

- **`slug`** — URL segment (`/projects/<slug>`).
- **`cutout`** — Optional path to a **transparent PNG** cutout (e.g. `/projects/atlas.png`). If omitted, a gray SVG placeholder is shown.
- **`cutoutSize`** — Display size in CSS pixels (`w` × `h`) for layout.
- **`gallery`** — Image paths for the case-study stack on the mat (rectangular images are fine).
- **`defaultPosition`** — `{ x, y, rotate }` in mat coordinates (origin at viewport center).
- **`caseStudy`** — Role, tools, intro, and optional sections for the left panel.

After editing positions, use **Reset** on the mat to clear `localStorage` and reload defaults.

### Pan and zoom

- Drag empty mat area to pan (cards stop propagation so they drag independently).
- **⌘/Ctrl + scroll** to zoom around the cursor.

## Deploy

Compatible with [Vercel](https://vercel.com) or any Node host that supports Next.js:

```bash
npm run build && npm start
```
