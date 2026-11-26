# Kavro — AI-Powered Visual Whiteboard

Kavro is a full-stack visual whiteboard and diagramming web app. It combines an infinite **Excalidraw** canvas with an **AI Diagram Assistant**, sticky notes, emojis/icons, and automatic cloud saving so you can go from rough ideas to clean diagrams quickly.

---

## Key Features

- **Infinite Whiteboard Canvas:** Draw shapes, arrows, frames, freehand sketches, and text with floating element styling controls.
- **AI Diagram Helper:** Describe what you want (Diagrams, Flowcharts, System Architecture, Web Mockups, or Mobile Mockups) and AI generates structured, validated diagrams directly on your canvas.
- **Notes, Emojis & Icons:** Drop grouped Sticky Notes, Glass Notes, Task Cards, emojis, and 1,500+ searchable Lucide icons from the bottom dock.
- **Auto-Save & Live Previews:** Every canvas change auto-saves to PostgreSQL along with a WebP preview thumbnail shown on your dashboard.
- **One-Click PNG Export:** Export your board cleanly as a PNG image anytime.
- **Auth & Board Credits:** Clerk authentication with personal dashboards and a 3-board free quota tracked in the database.

---

## Tech Stack

- **Frontend & Backend:** Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS v4
- **Canvas Engine:** Excalidraw (`@excalidraw/excalidraw`)
- **Authentication:** Clerk (`@clerk/nextjs`)
- **Database:** Neon Serverless PostgreSQL + Drizzle ORM
- **AI Providers:** Groq API (primary) with xAI Grok / Google Gemini (`@google/genai`) fallback

---

## Quick Start (Local Setup)

1. **Install dependencies**
   ```bash
   npm install
   ```

2. **Set up environment variables**
   Copy `.env.example` to `.env` and add your keys:
   ```env
   NEXT_PUBLIC_APP_URL=http://localhost:3000
   DATABASE_URL=your_neon_postgres_url
   NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=your_clerk_publishable_key
   CLERK_SECRET_KEY=your_clerk_secret_key
   NEXT_PUBLIC_CLERK_SIGN_IN_URL=/sign-in
   NEXT_PUBLIC_CLERK_SIGN_UP_URL=/sign-up
   GROQ_API_KEY=your_groq_api_key
   GEMINI_API_KEY=your_gemini_api_key
   ```

3. **Push database tables**
   ```bash
   npm run db:push
   ```

4. **Start the dev server**
   ```bash
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## Useful Scripts

- `npm run dev` — Run the app locally in development mode
- `npm run build` — Build the production bundle
- `npm start` — Start the production server
- `npm run db:push` — Sync Drizzle schema (`db/schema.ts`) to Neon Postgres
- `npm run db:studio` — Open Drizzle Studio to inspect database tables

---

## Project Structure

```text
├── app/
│   ├── api/            # API routes (ai, projects, whiteboard, user, health)
│   ├── dashboard/      # User dashboard & board list
│   ├── workspace/      # Whiteboard editor & workspace header
│   ├── sign-in/        # Clerk sign-in page
│   ├── sign-up/        # Clerk sign-up page
│   └── page.tsx        # Kavro landing page
├── components/
│   ├── custom/         # Dashboard & workspace components (Whiteboard, AI Helper, Notes, Emoji/Icons)
│   └── ui/             # Reusable UI components
├── db/                 # Drizzle connection and schema (users, projects, whiteboardData)
├── lib/                # Shared helpers (auth & formatting utilities)
└── proxy.ts            # Clerk route protection middleware
```

---

Built by **Archit Verma**.
