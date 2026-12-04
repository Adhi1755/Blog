<div align="center">

# blogram_

**A futuristic publishing platform — write in a live-preview studio, publish through a visible pipeline, read in a terminal-grade interface.**

[![Next.js](https://img.shields.io/badge/Next.js-16-black?logo=next.js)](https://nextjs.org)
[![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=white)](https://react.dev)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org)
[![Flask](https://img.shields.io/badge/Flask-3.1-000?logo=flask)](https://flask.palletsprojects.com)
[![Docker](https://img.shields.io/badge/Docker-ready-2496ED?logo=docker&logoColor=white)](https://www.docker.com)
[![Theme](https://img.shields.io/badge/theme-Neon%20Terminal-FF6A00)](#6-design-system)

![Landing page](docs/screenshots/landing-hero.png)

</div>

> **About this fork.** This is [Meghana0955/Blog](https://github.com/Meghana0955/Blog), forked from [Adhi1755/Blog](https://github.com/Adhi1755/Blog). It keeps the original architecture and ML integration and adds a complete futuristic redesign plus new reader and writer features. Everything that changed is listed in [What's new in this fork](#10-whats-new-in-this-fork).

---

## Agenda

What this project sets out to do, and what this document covers.

**The product agenda**

1. **Make writing feel instant.** A split-pane studio where the finished article renders as you type, drafts autosave, and publishing is one keystroke.
2. **Make publishing legible.** Instead of a spinner, a run log shows what actually happens: validate → render → save → live.
3. **Let AI assist, never block.** A TF-IDF + SVM model suggests a category; if the service is asleep you simply pick one yourself.
4. **Make reading calm and fast.** Progress bar, scroll-spying table of contents, copyable code windows, related posts, and a command palette to get anywhere without the mouse.
5. **Stay accessible and honest.** Keyboard-first, labelled controls, reduced-motion support, light and dark themes — and documentation that states the limitations plainly.

**This document**

| You want to… | Go to |
|---|---|
| See what it looks like and how each screen works | [Product tour](#2-product-tour) |
| Understand how the pieces fit together | [Architecture](#4-architecture) |
| Run it locally | [Getting started](#7-getting-started) |
| Know what's missing | [Known limitations & roadmap](#11-known-limitations--roadmap) |

---

## Table of contents

1. [Features](#1-features)
2. [Product tour](#2-product-tour)
   - [Landing page](#21-landing-page)
   - [Command palette](#22-command-palette)
   - [Feed](#23-feed)
   - [Reader](#24-reader)
   - [Studio (editor)](#25-studio-editor)
   - [Publish pipeline](#26-publish-pipeline)
   - [Saved, profile and sign-in](#27-saved-profile-and-sign-in)
   - [Light theme and mobile](#28-light-theme-and-mobile)
3. [Keyboard shortcuts](#3-keyboard-shortcuts)
4. [Architecture](#4-architecture)
   - [System overview](#41-system-overview)
   - [Frontend modules](#42-frontend-modules)
   - [Content pipeline](#43-content-pipeline-markdown--blocks--ui)
   - [Publish flow](#44-publish-flow)
   - [Authentication flow](#45-authentication-flow)
   - [AI category prediction](#46-ai-category-prediction)
   - [Where data lives](#47-where-data-lives)
5. [Tech stack](#5-tech-stack)
6. [Design system](#6-design-system)
7. [Getting started](#7-getting-started)
8. [Project structure](#8-project-structure)
9. [Backend API & ML service](#9-backend-api--ml-service)
10. [What's new in this fork](#10-whats-new-in-this-fork)
11. [Known limitations & roadmap](#11-known-limitations--roadmap)
12. [Deployment & license](#12-deployment--license)

---

## 1. Features

**Writing**
- Split-pane Markdown studio with a **live preview** that uses the exact reader component.
- Formatting toolbar, fenced code blocks (rendered as terminal windows), `> tip:` callouts, quotes, images, bulleted and numbered lists.
- **Draft autosave** with timestamp and a restore/discard banner.
- **AI category prediction** with a scanning state and a manual fallback.
- Tags, cover image (validated URL), "feature this post", word count and read time.
- Lossless editing: reopening a post round-trips code blocks, lists and callouts.
- `⌘/Ctrl + Enter` to publish.

**Reading**
- Feed with a **control sidebar**: search (titles, summaries, authors, tags), category counts, tag filter, sort by newest / liked / viewed, **grid or list** layout.
- Featured hero, likes, comments, bookmarks and a **Saved** queue.
- Reader with **progress bar**, **scroll-spying table of contents**, copy-able code windows, share (Web Share API with clipboard fallback) and **related posts**.

**Platform**
- **Command palette** (`⌘/Ctrl + K`): jump to pages, search posts, toggle theme, log out.
- **Dark-first "Neon Terminal" theme** with an opt-in light theme (remembered, no flash on load).
- JWT auth (8-hour tokens, PBKDF2-SHA256 hashing).
- Safe rendering: user links are limited to `http(s)`, `mailto:` and relative URLs.
- Accessible: skip link, labelled controls, visible focus, `aria-live` counts, `prefers-reduced-motion` respected.
- Responsive from 375 px phones to wide desktops; custom 404, error and loading pages.

---

## 2. Product tour

A walk through every screen: what you are looking at, and where it lives in the code.

### 2.1 Landing page

![Landing hero](docs/screenshots/landing-hero.png)

**What you're seeing.** The first thing a visitor sees: a dark canvas with an engineering grid and two ambient light sources (orange and cyan), a floating glass header, and a headline with an orange→cyan gradient accent. The pulsing green dot reads "Studio online" and is purely decorative.

**How it works.**
- Background grid and glows are one fixed `body::before` layer in [`globals.css`](app/globals.css) — no images.
- The header is a floating glass bar ([`SiteHeader.tsx`](app/components/SiteHeader.tsx)); the logo is an inline SVG hex mark with a blinking cursor.
- Logged-in users are redirected straight to the feed.

![Landing: live composer demo](docs/screenshots/landing-composer.png)

**What you're seeing.** A **live demo of the studio**. Markdown is typed on the left, the finished article renders on the right, and when typing ends a "predicted category" chip appears.

**How it works.**
- [`ComposerDemo.tsx`](app/components/ComposerDemo.tsx) types a script character by character and feeds the text through the **real** `parseMarkdownToBlocks` + `ArticleBody` — the preview is not a mock-up.
- The category chip is a demo; it is not calling the ML service.
- With `prefers-reduced-motion` the demo renders fully typed and static.

![Landing: capabilities](docs/screenshots/landing-features.png)

**What you're seeing.** A bento grid of capabilities. Cards carry a pointer-tracking spotlight and HUD corner brackets.

**How it works.** [`Spotlight.tsx`](app/components/Spotlight.tsx) writes the cursor position to `--mx / --my` on the hovered card; CSS paints a radial gradient from those variables.

### 2.2 Command palette

![Command palette](docs/screenshots/command-palette.png)

**What you're seeing.** Press `⌘K` (or `Ctrl+K`) anywhere. Type to search posts by title, tag, category or author, or jump to a page or run an action (toggle theme, log out).

**How it works.**
- [`CommandPalette.tsx`](app/components/CommandPalette.tsx) follows the ARIA combobox/listbox pattern: arrow keys move, `Enter` runs, `Esc` closes and returns focus.
- It reads posts straight from `localStorage` (read-only), so it can never overwrite the page's own state.

### 2.3 Feed

![Feed](docs/screenshots/feed.png)

**What you're seeing.** A two-column layout: a sticky **control sidebar** (search, sort, category list with counts, tag cloud) and the post stream with a **featured hero** on top.

**How it works.**
- Filters are plain derived state in [`dashboard/page.tsx`](app/dashboard/page.tsx): category + tag + free-text search, then a sort.
- The orange HUD brackets on the hero grow on hover.

![Feed list view](docs/screenshots/feed-list.png)

**What you're seeing.** The same feed in **list view** — denser, thumbnail on the left — toggled from the *Grid / List* switch.

### 2.4 Reader

![Reader](docs/screenshots/reader.png)

**What you're seeing.** An article page: a mono metadata line (`CATEGORY // DATE // READ TIME // VIEWS`), a large display title, author and actions (save, share, plus edit/delete for the post's owner). The coloured line at the very top is the **reading-progress bar**.

**How it works.** `ReadingProgress` listens to scroll and sets a width; owner detection compares `post.author.id` with the logged-in user id (falling back to name for seed posts).

![Reader code window](docs/screenshots/reader-code.png)

**What you're seeing.** Scrolled into the article: the **table of contents** (left) highlights the current section as you scroll, headings carry an orange `#` marker, and code renders in a **terminal window** with a *copy* button.

**How it works.**
- The TOC uses an `IntersectionObserver` over heading ids ([`blog/[slug]/page.tsx`](app/blog/[slug]/page.tsx)).
- [`CodeBlock.tsx`](app/components/CodeBlock.tsx) uses the Clipboard API and shows "copied ✓".

### 2.5 Studio (editor)

![Studio](docs/screenshots/editor-studio.png)

**What you're seeing.** The writing studio. Title and summary at the top, a settings strip (category with **AI prediction**, tags, cover image, feature flag), then the **split pane**: Markdown on the left, live preview on the right, with a formatting toolbar. The green dot and time show the last **draft autosave**.

**How it works.**
- Below 1100 px the two panes become *Write / Preview* tabs.
- Autosave writes to `localStorage` 700 ms after you stop typing; a restore banner appears on the next visit.
- "Predict with AI" calls the ML service, shows a scanning bar while waiting, and times out after 30 s with a message that lets you pick a category manually.

### 2.6 Publish pipeline

![Publish pipeline](docs/screenshots/publish-pipeline.png)

**What you're seeing.** Press **Publish** (or `⌘/Ctrl+Enter`) and a **run log** appears: *Validate post → Render content blocks → Save to library → Go live*, each with a result ("5 blocks · 39 words", "3 tags · CSS"). It then redirects to the live post.

**How it works.** Every step does real work (field validation, parsing Markdown into blocks, persisting the post). Short pauses between steps only keep the log readable. See [Publish flow](#44-publish-flow).

### 2.7 Saved, profile and sign-in

![Saved posts](docs/screenshots/saved.png)

**What you're seeing.** The **Saved** queue — posts you bookmarked with the ribbon icon on any card or article.

**How it works.** [`useBookmarks.ts`](app/hooks/useBookmarks.ts) stores slugs in `localStorage` and syncs every component (and other tabs) through `useSyncExternalStore`.

![Profile](docs/screenshots/profile.png)

**What you're seeing.** Your profile: totals for posts, likes, views and comments as HUD tiles, and a list of your posts with *Edit* and *Delete* (confirmation required).

![Login](docs/screenshots/auth.png)

**What you're seeing.** Split-screen sign-in with a terminal "session" panel. Inline validation, show/hide password, and a hint that the server can take a few seconds to wake up (free-tier hosting).

### 2.8 Light theme and mobile

| Light theme | Mobile feed | Mobile landing |
|---|---|---|
| ![Feed in the light theme](docs/screenshots/feed-light.png) | ![Feed on a phone](docs/screenshots/mobile-feed.png) | ![Landing on a phone](docs/screenshots/mobile-landing.png) |

**What you're seeing.** The same interface in the opt-in **light theme** (colours tuned to meet WCAG AA contrast — see the [design system](#6-design-system)), and on a 390 px phone where the navigation drops to its own row and the sidebar stacks above the posts. No page scrolls horizontally on any route at 375 px.

---

## 3. Keyboard shortcuts

| Keys | Where | Action |
|---|---|---|
| `⌘ K` / `Ctrl K` | Anywhere | Open or close the command palette |
| `↑` `↓` · `Enter` · `Esc` | Palette | Move · run · close |
| `⌘ Enter` / `Ctrl Enter` | Studio | Publish (or save changes) |
| `Tab` | Anywhere | First stop is a *Skip to content* link |

## 4. Architecture

Blogram is a **thin-backend, rich-frontend** app: a Next.js (App Router) client does almost everything, a small Flask service handles accounts, and a separate microservice classifies posts. Diagrams are [Mermaid](https://mermaid.js.org) and render natively on GitHub.

### 4.1 System overview

```mermaid
flowchart LR
  subgraph Browser["Browser · Next.js 16 / React 19"]
    direction TB
    UI["Pages and components<br/>feed · reader · studio · profile"]
    HK["Hooks and context<br/>usePosts · useBookmarks · AuthContext"]
    LS[("localStorage<br/>posts · drafts · bookmarks<br/>theme · JWT session")]
    UI --> HK --> LS
  end

  API["Flask API<br/>register · login · me · health"]
  DB[("SQLite<br/>users table")]
  ML["ML service on Render<br/>TF-IDF + SVM classifier"]

  HK -- "REST + Bearer JWT" --> API
  API --> DB
  UI -- "POST /predict" --> ML
```

The browser talks to **two** remote services. Everything content-related (posts, likes, comments, bookmarks, drafts) is currently stored in the browser; see the [roadmap](#11-known-limitations--roadmap).

### 4.2 Frontend modules

```mermaid
flowchart TD
  subgraph Pages["app/ — routes"]
    P1["/ landing"]
    P2["/dashboard feed"]
    P3["/blog/[slug] reader"]
    P4["/editor studio"]
    P5["/saved · /profile"]
    P6["/login · /register"]
  end

  subgraph Shared["app/components"]
    C1["SiteHeader · SiteFooter"]
    C2["PostCard · Avatar · BookmarkButton"]
    C3["ArticleBody · CodeBlock"]
    C4["CommandPalette · ThemeToggle · Toast · Spotlight"]
    C5["ComposerDemo · AuthShell"]
  end

  subgraph State["hooks and context"]
    H1["AuthContext<br/>JWT session"]
    H2["usePosts<br/>CRUD, likes, comments"]
    H3["useBookmarks"]
  end

  subgraph Utils["utils and data"]
    U1["markdown.tsx<br/>parse · render · blocksToMarkdown · safeUrl"]
    U2["author.ts<br/>initials and colours"]
    U3["data/posts.ts<br/>types + seed posts"]
  end

  Pages --> Shared
  Pages --> State
  Shared --> U1
  State --> U1
  State --> U3
  H2 --> U2
```

Rule of thumb: **pages** compose **components**, read and write through **hooks**, and rely on pure **utils**. Design tokens and component classes live in one stylesheet, [`globals.css`](app/globals.css).

### 4.3 Content pipeline (Markdown → blocks → UI)

Posts are stored as structured **blocks**, not raw Markdown or HTML. That keeps rendering safe (no `dangerouslySetInnerHTML` for user content) and makes the same renderer usable for the preview, the reader and the landing-page demo.

```mermaid
flowchart LR
  MD["Markdown text<br/>typed in the studio"] -->|"parseMarkdownToBlocks"| BL["ContentBlock array<br/>heading · paragraph · code · tip<br/>quote · list · image"]
  BL -->|"stored on the post"| ST[("localStorage")]
  BL -->|"ArticleBody"| UI["React elements"]
  BL -->|"blocksToMarkdown"| MD2["Markdown text<br/>when editing"]
  UI --> IN["renderInline<br/>bold · italic · code · links"]
  IN --> SAFE["safeUrl allow-list<br/>http(s) · mailto · relative"]
```

`blocksToMarkdown` is the inverse of the parser — it is what makes editing lossless.

### 4.4 Publish flow

```mermaid
sequenceDiagram
  actor W as Writer
  participant S as Studio page
  participant P as Markdown parser
  participant H as usePosts
  participant L as localStorage

  W->>S: Publish (or Cmd/Ctrl + Enter)
  S->>S: 1 Validate title, summary, body, category, cover URL
  alt validation fails
    S-->>W: Close run log, highlight fields
  else valid
    S->>P: 2 parseMarkdownToBlocks(content)
    P-->>S: blocks and word count
    S->>H: 3 addPost or updatePost
    H->>L: persist posts, clear the draft
    S-->>W: 4 Go live, redirect to /blog/slug
  end
```

### 4.5 Authentication flow

```mermaid
sequenceDiagram
  actor U as User
  participant F as Next.js client
  participant A as Flask API
  participant D as SQLite

  U->>F: Submit email and password
  F->>A: POST /api/auth/login
  A->>D: Look up user, verify PBKDF2 hash
  D-->>A: user row
  A-->>F: 200 JWT (8 h) and user
  F->>F: Save token and user in localStorage
  Note over F: On each page load the token is re-checked
  F->>A: GET /api/auth/me with Bearer token
  alt token valid
    A-->>F: user profile
  else expired or invalid
    A-->>F: 401
    F->>F: Clear session, redirect to /login
  end
```

### 4.6 AI category prediction

```mermaid
sequenceDiagram
  actor W as Writer
  participant S as Studio page
  participant M as ML service (Render)

  W->>S: Predict with AI
  S->>M: POST /predict with title and description
  Note over S,M: 30 s timeout, the free tier may be asleep
  alt success
    M-->>S: prediction, for example Next.js
    S-->>W: Category filled in
  else timeout or error
    S-->>W: Friendly message, pick a category manually
  end
```

### 4.7 Where data lives

| Data | Stored in | Key / table | Notes |
|---|---|---|---|
| Accounts | SQLite (Flask) | `users` | Passwords hashed with PBKDF2-SHA256 |
| Session | `localStorage` | `blogspace_token`, `blogspace_user` | JWT, 8-hour expiry |
| Posts, likes, comments, views | `localStorage` | `blogspace_posts` | Seeded from `app/data/posts.ts` on first load |
| "I liked this" flag | `localStorage` | `liked_<slug>` | Per browser |
| Bookmarks | `localStorage` | `blogram_bookmarks` | Slug list |
| Draft (new post) | `localStorage` | `blogram_draft` | Autosaved; cleared on publish |
| Theme | `localStorage` | `blogram_theme` | `light` or `dark`; unset means dark |

<!-- REST-SECTIONS -->
