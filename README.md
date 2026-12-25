# Notes Storage — Modern Royal 3D Study Vault

A full-stack, cloud-synced study organizer for college students built with **React (Vite)**, **Tailwind CSS**, **Framer Motion**, **Three.js**, **`@dnd-kit/core`**, and **Supabase** (PostgreSQL + Storage + Auth).

---

## Features
- **Modern Royal 3D Aesthetic:** Deep midnight royal blue & obsidian backdrop with an interactive Three.js 3D wave mesh and luminous gold/sapphire ambient particles, paired with frosted glassmorphism cards.
- **Floating 3D Folders:** Realistic layered 3D folders with levitation physics, cursor-tracking 3D perspective tilt, royal gold rim lighting, and smooth 3D flip/zoom transitions on navigation.
- **Infinite Nested Folder Hierarchy:** Self-referencing `parent_id` schema with clickable & droppable **Breadcrumbs** (`Home > Semester 4 > DSA > Unit 2`) and a collapsible **Sidebar Tree View**.
- **Multi-Format Study Support:**
  - **Images (`JPG`, `PNG`, `WEBP`):** Card thumbnails + interactive Lightbox zoom viewer.
  - **PDFs (`.pdf`):** Embedded PDF viewer modal + one-click download.
  - **Word Docs (`.doc`, `.docx`):** In-browser `.docx` rich reader via `mammoth` + download support.
  - **Written Notes:** Built-in split-pane Markdown editor with formatting toolbar, live preview, and instant save.
- **Drag-and-Drop Organization & 3D Dustbin:** Move files and folders into other folders (cards, breadcrumbs, or sidebar tree), or drop them into the animated **3D Dustbin** (hinged lid swing, crumple-into-bin drop animation, particle burst, and a **5-second Undo Delete** toast).
- **Instant Demo Mode:** Works immediately without Supabase keys using realistic preloaded college study materials persisted locally.

---

## Quick Start (Local Development)

```bash
npm install
npm run dev
```

Open the local Vite URL in your browser to explore immediately in **Demo Mode**.

---

## Supabase Cloud Sync Setup

1. Create a new project in [Supabase](https://supabase.com/).
2. Open **SQL Editor** in your Supabase Dashboard and execute the entire contents of [`supabase/schema.sql`](./supabase/schema.sql).
   - Creates `public.folders` (infinite self-referencing `parent_id`, cycle protection trigger, RLS policies).
   - Creates `public.files` (metadata + written Markdown content, RLS policies).
   - Creates private Storage bucket `study-materials` with strict per-user RLS policies.
3. Add your project credentials to `.env.local`:
   ```env
   VITE_SUPABASE_URL=https://your-project-id.supabase.co
   VITE_SUPABASE_ANON_KEY=your-supabase-anon-key
   ```
4. Restart `npm run dev` and click **Sign In** inside the app to sync across all devices.

---

## One-Click Deployment to Vercel

1. Push this repository to GitHub / GitLab / Bitbucket.
2. Import the project in [Vercel](https://vercel.com/new) (Framework Preset: **Vite**).
3. Add the environment variables `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` in Vercel Project Settings.
4. Click **Deploy** — [`vercel.json`](./vercel.json) is preconfigured for clean SPA routing.
