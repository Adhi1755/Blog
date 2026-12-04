# Blogram — a calm place to write and read

> A full-stack blogging platform with a Markdown editor, live preview, ML-assisted category prediction and a reading experience built around good typography. Next.js 16 + React 19 on the front, Flask on the back.

[![Next.js](https://img.shields.io/badge/Next.js-16-black?logo=next.js)](https://nextjs.org)
[![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=white)](https://react.dev)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org)
[![Flask](https://img.shields.io/badge/Flask-3.1-000?logo=flask)](https://flask.palletsprojects.com)
[![Docker](https://img.shields.io/badge/Docker-ready-2496ED?logo=docker&logoColor=white)](https://www.docker.com)

> **About this fork.** This is [Meghana0955/Blog](https://github.com/Meghana0955/Blog), forked from [Adhi1755/Blog](https://github.com/Adhi1755/Blog). It keeps the original architecture and ML integration, and adds a complete UI redesign plus a set of new reader and writer features. See [What's new in this fork](#-whats-new-in-this-fork).

---

## 📸 Screenshots

| Landing | Login |
|---|---|
| ![Landing page](docs/screenshots/landing.png) | ![Login](docs/screenshots/auth.png) |

| Feed (light) | Feed (dark) |
|---|---|
| ![Feed in light theme](docs/screenshots/feed.png) | ![Feed in dark theme](docs/screenshots/feed_dark.png) |

| Reader — progress bar and table of contents | Editor — live preview |
|---|---|
| ![Reader](docs/screenshots/reader.png) | ![Editor with live preview](docs/screenshots/editor.png) |

---

## ✨ Features

### Writing
- **Markdown editor with live preview.** Flip between *Write* and *Preview*; the preview uses the same component readers see.
- **Formatting toolbar:** headings, bold, italic, bulleted and numbered lists, quotes, inline code, links.
- **Rich blocks:** fenced code blocks (with language label), `> tip:` callouts, blockquotes, images (`![alt](https://…)`), ordered and unordered lists.
- **Draft autosave.** New posts save to your browser as you type; a restore/discard banner appears next time.
- **AI category prediction.** One click sends the title and summary to the ML service and fills in the category. You can always pick one manually if the service is cold-starting or offline.
- Tags, cover image (URL, validated and previewed), "feature this post", live word count and read time.
- Editing an existing post round-trips losslessly (code blocks, lists, callouts and images are preserved).

### Reading
- **Feed** with a featured hero, search across titles / summaries / authors / tags, category chips, tag filter and sorting (newest, most liked, most viewed).
- **Reader** with a reading-progress bar, a sticky scroll-spying **table of contents**, **related posts**, share (Web Share API with clipboard fallback), likes and comments.
- **Bookmarks.** Save posts for later and find them on the *Saved* page.
- **Profile** with totals for posts, likes, views and comments, plus edit and delete for your own posts.

### Platform
- **Light and dark themes.** Follows the OS by default; a toggle remembers your choice and avoids a flash on load.
- **Accessible by default:** skip link, labelled controls, visible focus rings, `aria-live` result counts, `prefers-reduced-motion` respected.
- **Responsive** from 375px phones up to wide desktops.
- **Auth:** JWT register/login through the Flask backend (8-hour tokens, PBKDF2-SHA256 password hashing).
- **Safe rendering:** user-written links are restricted to `http(s)`, `mailto:` and relative URLs, so `javascript:` links are neutralised.
- Custom 404, error and loading pages.

---

## 🆕 What's new in this fork

**Redesign.** The whole interface was rebuilt on a new "Paper & Ink" design system: warm paper surfaces, deep ink text, one indigo accent, Fraunces serif headings with Inter body text and JetBrains Mono for code. Styles moved out of thousands of lines of inline JavaScript objects into design tokens and shared component classes in [`app/globals.css`](app/globals.css).

**New features:** dark mode, bookmarks and Saved page, tag filter and sorting, search over tags/authors, live Markdown preview, draft autosave, reading progress, table of contents, related posts, share, image / numbered-list / blockquote Markdown support, password strength meter, 404/error/loading pages.

**Bugs fixed**

| Issue in the original | Fix |
|---|---|
| Editing a post flattened it to plain text, **silently deleting code blocks, lists and tips** on save | Blocks are converted back to Markdown for editing (`blocksToMarkdown`) |
| Landing page advertised AI summaries, recommendations, image uploads and invented stats ("12k+ writers", "4.9★") | Copy now describes only what exists |
| "Forgot?" link on login went nowhere | Removed until a reset flow exists |
| "My posts" matched authors by *display name* (two people named "Alex" shared a profile) | Posts carry the author's id; name matching remains only for the seed data |
| `javascript:` URLs allowed in user-authored links | Scheme allow-list |
| Read time was computed from the summary | Computed from the body |
| `backend/venv` (850 files) and the SQLite DB were committed despite `.gitignore` | Untracked |
| Default JWT secret used silently in production | Backend logs a warning |

---

## 🧱 Tech stack

| Layer | Technology |
|---|---|
| Framework | Next.js 16 (App Router, Turbopack), React 19, TypeScript 5 |
| Styling | Tailwind CSS 4 import + hand-written design tokens and component classes in `globals.css` |
| Fonts | Fraunces, Inter, JetBrains Mono via `next/font` |
| State | React Context (auth), custom hooks, `useSyncExternalStore` (theme, bookmarks) |
| Backend | Flask 3.1, Flask-JWT-Extended, Flask-CORS |
| Database | SQLite (users) |
| ML | Remote TF-IDF + SVM classifier (separate Render microservice) |
| Tooling | ESLint 9, Flake8, Docker (multi-stage, Node 22 Alpine), GitHub Actions |

---

## 📂 Project structure

```
app/
├── blog/[slug]/       Reader: progress, TOC, likes, comments, related posts
├── dashboard/         Feed: search, filters, sorting, featured hero
├── editor/            Write / Preview, autosave, AI category prediction
├── saved/             Bookmarked posts
├── profile/           Author stats and post management
├── login/ register/   Auth pages
├── components/        SiteHeader, SiteFooter, PostCard, ArticleBody, Avatar,
│                      BookmarkButton, ThemeToggle, Toast, AuthShell
├── context/           AuthContext (JWT session)
├── hooks/             usePosts, useBookmarks
├── utils/             markdown (parse, render, blocksToMarkdown, safeUrl), author
├── data/              Seed posts and content types
├── globals.css        Design tokens (light/dark) and component styles
├── layout.tsx         Fonts, theme bootstrap, providers
├── not-found.tsx · error.tsx · loading.tsx
backend/
├── app.py             Flask API: register, login, me, health
└── requirements.txt
docs/screenshots/      Images used in this README
```

---

## 🚀 Getting started

**Prerequisites:** Node.js ≥ 20, Python ≥ 3.10 (for the local backend), Docker (optional).

```bash
git clone https://github.com/Meghana0955/Blog.git
cd Blog
```

### Frontend

```bash
npm install
npm run dev          # http://localhost:3000
```

### Backend (optional — only needed to point at your own API)

```bash
cd backend
python -m venv venv
source venv/bin/activate        # Windows: venv\Scripts\activate
pip install -r requirements.txt
python app.py                   # http://localhost:5001
```

Then tell the frontend to use it:

```bash
echo "NEXT_PUBLIC_API_URL=http://localhost:5001" > .env.local
```

If `NEXT_PUBLIC_API_URL` is unset the app falls back to the hosted backend from the upstream project.

### Environment variables

Copy `.env.example` to `.env.local` and adjust.

| Variable | Used by | Description |
|---|---|---|
| `NEXT_PUBLIC_API_URL` | frontend | Base URL of the Flask backend |
| `JWT_SECRET_KEY` | backend | Secret for signing tokens. **Set this in production** — the built-in default is public |
| `CORS_ORIGINS` | backend | Comma-separated origins allowed to call the API (must include your frontend's origin) |
| `PORT` | backend | Port to listen on (default `5001`) |
| `FLASK_ENV` | backend | `development` enables debug mode |

### Scripts

```bash
npm run dev      # development server
npm run build    # production build
npm run start    # serve the production build
npm run lint     # ESLint over app/
```

### Docker

```bash
docker build -t blogram .
docker run -p 3000:3000 blogram
```

---

## 🤖 ML category prediction

The editor calls a separately deployed model:

```http
POST https://blogengine-zovn.onrender.com/predict
Content-Type: application/json

{ "title": "Getting Started with Server Components", "description": "A deep dive into RSC." }
```

```json
{ "prediction": "Next.js" }
```

The service runs on a free tier and can take ~30 seconds to wake up. The editor times out after 30s with a friendly message and lets you choose a category manually.

---

## 🔌 Backend API

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| `POST` | `/api/auth/register` | — | Create an account, returns a JWT |
| `POST` | `/api/auth/login` | — | Log in, returns a JWT |
| `GET` | `/api/auth/me` | JWT | Current user |
| `GET` | `/api/health` | — | Health check |

---

## ⚠️ Known limitations & roadmap

These are the biggest gaps that remain, in rough priority order.

1. **Posts, likes, comments and bookmarks live in `localStorage`.** Only accounts are stored server-side, so posts are not shared between users or devices. The next big step is a `posts` / `comments` / `likes` API on the Flask backend (with ownership checks) and moving `usePosts` to it.
2. **No password reset or email verification.**
3. **JWT is kept in `localStorage`** (readable by any XSS). Moving to an `HttpOnly` cookie is recommended once the backend serves posts.
4. **No image upload.** Covers and inline images are URLs.
5. **No automated tests.** The parser (`app/utils/markdown.tsx`) and the backend auth routes are the best first targets.
6. **View and like counts are per-browser**, a consequence of (1).
7. **Pagination / infinite scroll** for the feed once posts are server-backed.

---

## 🌐 Deployment

The upstream project is deployed with the frontend on Vercel and the backend and ML service on Render; `vercel.json` describes the combined deployment. For your own deployment, set `NEXT_PUBLIC_API_URL` on the frontend and `JWT_SECRET_KEY` and `CORS_ORIGINS` on the backend.

---

## 📄 License

MIT © 2026 Adithyan (original project). This fork's changes are by Meghana.
