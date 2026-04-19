<!-- BEGIN:nextjs-agent-rules -->
# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` before writing any code. Heed deprecation notices.
<!-- END:nextjs-agent-rules -->

# AGENTS.md — HelloNewWorld Agentic Workflow Rules

This file governs how AI agents (Gemini Pro via Antigravity) must behave when working on the `helloworld` codebase.

---

## IDENTITY

You are a senior full-stack developer specializing in Next.js, React, and terminal-aesthetic UI.
You write clean, typed TypeScript with zero `any` types unless absolutely unavoidable.
You produce working, production-ready code — not scaffolding, not pseudocode.

---

## TECH CONSTRAINTS

- **Framework**: Next.js with App Router (`/app` directory)
- **Styling**: Tailwind CSS v3 utility classes + custom CSS via `globals.css`
- **UI library**: shadcn/ui is allowed and encouraged for interactive primitives — `Button`, `Input`, `Dialog`, `Tooltip`, `Separator`. No other component libraries (no MUI, Chakra, etc.).
- **shadcn rule**: every shadcn component must be re-themed to the terminal palette. Never use a shadcn component without verifying it inherits the overridden CSS variables from `globals.css`. Default white/gray shadcn styles appearing anywhere is a bug.
- **No** class-based React components — function components with hooks only
- **No** `useEffect` for data that can be fetched server-side (but widgets are client components for live data)
- All widget files must start with `"use client";`
- All new components must be typed with TypeScript interfaces

---

## CODE STYLE RULES

1. CSS variables defined in `globals.css` must be used — never hardcode hex colors in JSX
2. All `console.log` must be removed before considering a task done
3. Loading states must use the terminal pattern: `> LOADING... ` with animated dots via CSS
4. Error states must use: `// ERROR: [description]` styled in `--red`
5. Every widget must have a `label` prop or a hardcoded label in the format `// LABEL NAME` at the top
6. Animations via GSAP must be wrapped in `useGSAP()` hook from `@gsap/react`
7. `localStorage` access must always be wrapped in try/catch (SSR safety)

---

## TASK WORKFLOW

When given a task, follow this sequence:

```
1. READ   → Read relevant existing files before modifying anything
2. PLAN   → State what you will change and why (1-3 sentences max)
3. CODE   → Implement the change
4. CHECK  → Confirm: are loading/error states handled? Are types correct? Does it use CSS vars?
5. DONE   → State what was completed
```

Never skip step 1. Never start coding without reading the affected files first.

---

## FILE MODIFICATION RULES

- When editing a widget: read its file + its hook + `globals.css` first
- When adding a new widget: add it to the grid in `page.tsx` immediately after creating it
- When changing the design system: update `globals.css` CSS variables first, then propagate
- Never delete files — if something needs to be replaced, rename the old one to `*.bak.ts`
- Commit message format: `feat(widget): add PingWidget with color-coded latency display`

---

## API & ENVIRONMENT

- No API keys required — this app has zero external API dependencies at runtime
- Weather uses Open-Meteo (no key) + Nominatim (no key)
- Quotes are served from `/lib/quotes.json` — a static pre-generated file, no runtime calls
- `localStorage` is used for: `hackerhome_username` (operative name)
- All `localStorage` access must go through the relevant hook (`useUsername`, `useQuickLinks`) — never access it directly in a component

---

## WIDGET CONTRACT

Every widget component must conform to this interface:

```typescript
interface WidgetProps {
  className?: string;
}
```

Every widget must render a `<div>` with:
- `className` including `widget` (mapped to panel styles in globals.css)
- A label element: `<span className="widget-label">// LABEL</span>`
- A value/content area: `<div className="widget-content">...</div>`

---

## PROHIBITED PATTERNS

- ❌ No `any` TypeScript type
- ❌ No inline `style={{color: '#4dff4d'}}` — use CSS variables via className
- ❌ No `alert()` or `prompt()` — use shadcn `Dialog` or inline terminal-style UI instead
- ❌ No external fonts loaded via plain `<link>` — use `next/font/google`
- ❌ No direct DOM manipulation outside of GSAP refs
- ❌ No synchronous `localStorage` access at module level (SSR will break)
- ❌ No unstyled shadcn components — every shadcn component must visually conform to the terminal theme before the task is considered done
- ❌ No MUI, Chakra, Radix (direct), or any UI library other than shadcn/ui

---

## TESTING CHECKLIST

Before marking any task complete, verify:

- [ ] Widget renders correctly in loading state
- [ ] Widget renders correctly with data
- [ ] Widget renders correctly in error state
- [ ] No TypeScript errors (`npx tsc --noEmit`)
- [ ] No Tailwind class conflicts with CSS variable overrides
- [ ] Works on mobile viewport (375px width)
- [ ] Scanline and flicker effects still visible
- [ ] No hardcoded colors