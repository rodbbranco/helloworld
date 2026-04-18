# HackerHome — Terminal Dashboard App
## Antigravity Implementation Prompt (Gemini Pro)

---

## PROJECT OVERVIEW

Build a web app called **HackerHome** — a personal home screen dashboard with a hacker/terminal aesthetic.
The target audience is **non-programmers who want to feel like one**: people who love the idea of "thinking like a developer" without writing a single line of code.

The app must feel like a real terminal OS dashboard — glowing green on black, scanlines, blinking cursors, monospace fonts — but remain fully readable and genuinely useful for day-to-day tasks.

---

## TECH STACK

- **Framework**: Next.js (App Router)
- **Styling**: Tailwind CSS v3 + custom CSS variables for terminal theme
- **UI Components**: shadcn/ui — used selectively for interactive primitives (Dialog, Input, Button, Tooltip, Separator). All shadcn components must be re-themed to match the terminal design system via `globals.css` CSS variable overrides. No default shadcn styles should be visible — everything must look like it belongs in a terminal.
- **Animations**: GSAP 3 (ScrollTrigger, TextPlugin, CustomEase) + CSS `@keyframes` for persistent ambient effects
- **State**: React `useState` / `useEffect` only (no external state lib needed)
- **Fonts**: `JetBrains Mono` (primary), `Share Tech Mono` (accent) — both from Google Fonts

---

## VISUAL DESIGN SYSTEM

### Color Palette (CSS variables)
```css
--bg:           #050a05;       /* near-black green-tinted background */
--bg-panel:     #0a110a;       /* panel background */
--border:       #1a2e1a;       /* subtle panel borders */
--green-dim:    #2e6b2e;       /* muted green for decorative elements */
--green-mid:    #39a839;       /* mid green for secondary text */
--green-main:   #4dff4d;       /* primary punchy green — main text/values */
--green-bright: #b3ffb3;       /* near-white green for headings */
--amber:        #ffb347;       /* accent for warnings / highlights */
--red:          #ff4444;       /* error state accent */
--scan-line:    rgba(0,255,0,0.02); /* scanline overlay */
```

### Typography
- All text: `JetBrains Mono`, monospace
- Widget labels: uppercase, letter-spacing wide, `--green-dim`
- Widget values: large, `--green-main`
- Motivation quote: italic, `--green-bright`

### shadcn/ui — Terminal Theme Overrides

shadcn/ui is installed with `npx shadcn@latest init`. Choose: **New York** style, **no default color**, CSS variables enabled.

Then override all shadcn CSS variables in `globals.css` to map to the terminal palette:

```css
/* shadcn variable overrides — applied in :root and .dark */
:root,
.dark {
  --background:         5 10 5;        /* --bg */
  --foreground:         179 255 179;   /* --green-bright */
  --card:               10 17 10;      /* --bg-panel */
  --card-foreground:    179 255 179;
  --popover:            10 17 10;
  --popover-foreground: 179 255 179;
  --primary:            77 255 77;     /* --green-main */
  --primary-foreground: 5 10 5;
  --secondary:          26 46 26;      /* --border */
  --secondary-foreground: 57 168 57;  /* --green-mid */
  --muted:              26 46 26;
  --muted-foreground:   46 107 46;     /* --green-dim */
  --accent:             26 46 26;
  --accent-foreground:  77 255 77;
  --destructive:        255 68 68;     /* --red */
  --destructive-foreground: 5 10 5;
  --border:             26 46 26;
  --input:              26 46 26;
  --ring:               77 255 77;
  --radius:             0rem;          /* NO border radius — terminals are sharp */
}
```

The `--radius: 0rem` is non-negotiable. Every shadcn component must have sharp corners.

All shadcn `Button` variants must additionally have `font-family: 'JetBrains Mono', monospace` and `text-transform: uppercase` applied via the component's className or a global override in `globals.css`.

**Components to install** (run these after `shadcn init`):
```bash
npx shadcn@latest add button
npx shadcn@latest add input
npx shadcn@latest add dialog
npx shadcn@latest add tooltip
npx shadcn@latest add separator
```



Every animation must serve the terminal/matrix narrative — nothing is decorative without purpose. The user should feel like they're watching a system come online, stay alive, and respond to them. Animations are layered into three tiers: **ambient** (always running), **event-driven** (triggered by load/interaction), and **reactive** (responding to live data changes).

Use `CustomEase.create("terminal", "M0,0 C0,0 0.1,1 0.2,1 0.3,1 1,1 1,1")` for all GSAP tweens — this gives a sharp overshoot-free snapping feel, like a terminal cursor jumping into place, not a UI element floating in.

---

### TIER 1 — AMBIENT EFFECTS (CSS only, always running)

#### 1. Scanlines
Full-screen `position: fixed` overlay, `pointer-events: none`, `z-index: 9999`.
Use a `repeating-linear-gradient` of alternating transparent / `rgba(0,0,0,0.08)` lines at 2px intervals.
The overlay itself very slowly drifts downward — `@keyframes scanDrift` translating Y by 4px over 8s, looping infinitely. This creates a subtle sense that the screen is alive.

```css
@keyframes scanDrift {
  0%   { transform: translateY(0); }
  100% { transform: translateY(4px); }
}
```

#### 2. CRT Vignette
A `radial-gradient` overlay fixed to the screen: transparent at center, `rgba(0,0,0,0.55)` at the edges. This makes it feel like a real CRT monitor with screen falloff. Combined with the scanlines, the center of the screen feels like a viewport into a physical terminal.

#### 3. CRT Flicker (Multi-layer)
Two separate `@keyframes` running simultaneously on the root:

- **Macro flicker**: Every ~12s, opacity drops to 0.92 for 80ms then recovers. Barely visible — felt subliminally.
- **Micro noise**: Every 3s, `filter: brightness(1.04) contrast(1.01)` pulses for 40ms. Feels like voltage instability.

```css
@keyframes macroFlicker {
  0%, 95%, 100% { opacity: 1; }
  96%           { opacity: 0.92; }
  97%           { opacity: 1; }
  98%           { opacity: 0.94; }
}

@keyframes microNoise {
  0%, 90%, 100% { filter: brightness(1) contrast(1); }
  91%           { filter: brightness(1.04) contrast(1.01); }
  92%           { filter: brightness(0.98) contrast(1); }
}
```

Apply both to `body` with `animation: macroFlicker 12s infinite, microNoise 3s infinite`.

#### 4. Matrix Rain Background (`/components/MatrixRain.tsx`)
A `<canvas>` element, `position: fixed`, `z-index: 0`, full viewport, behind all content.
Implement classic Matrix digital rain in vanilla canvas:
- Columns of falling characters, using katakana + latin + digits
- Characters in `--green-dim` (#2e6b2e) — extremely subtle, almost invisible against `--bg`
- Occasional "hot" character in a column rendered in `--green-main` with full glow — this is the "leading drop"
- Frame rate capped at 20fps via `setTimeout` inside `requestAnimationFrame` to feel heavy and mechanical, not smooth
- Opacity of the entire canvas: `0.18` — it should be subliminal texture, not a distraction

```typescript
// Hot character glow trick
ctx.fillStyle = '#4dff4d';
ctx.shadowColor = '#4dff4d';
ctx.shadowBlur = 8;
ctx.fillText(char, x, y); // leading drop
ctx.shadowBlur = 0;
ctx.fillStyle = '#2e6b2e';
// remaining column chars...
```

#### 5. Persistent Blinking Cursor
Every element with class `.cursor-blink::after` gets `content: '█'` (block cursor, not `|`) that animates:

```css
@keyframes blockBlink {
  0%, 49%  { opacity: 1; }
  50%, 100% { opacity: 0; }
}
```

Used in: header title, quote widget while loading, any `<input>` field in Quick Links.

#### 6. Widget Border Pulse (ambient)
All widget panels have a very slow border animation — their border color cycles between `--border` (#1a2e1a) and `--green-dim` (#2e6b2e) over 4s. Each widget has a different `animation-delay` (0s, 0.5s, 1s, 1.5s, 2s, 2.5s, 3s, 3.5s) so they pulse out of sync, like a living system of heartbeats.

```css
@keyframes borderPulse {
  0%, 100% { border-color: var(--border); }
  50%      { border-color: var(--green-dim); }
}
```

---

### TIER 2 — EVENT-DRIVEN ANIMATIONS (GSAP)

#### 7. Boot Sequence (`/components/BootSequence.tsx`)

This is the crown jewel. On first page load, a full-screen terminal overlay appears and types out a fake OS boot log before revealing the dashboard. It must feel like watching a real server POST sequence.

**Phase 1 — BIOS screen** (0–800ms):
Instantly flash a full black screen with white text center-aligned:
```
HACKERHOME BIOS v2.4.1
Copyright (C) 2025 — No Rights Reserved
RAM CHECK: 640K ... OK
```
Then cut to black for 200ms.

**Phase 2 — Boot log** (800ms–3500ms):
Use GSAP `TextPlugin` to type each line character by character. Lines appear sequentially, each with a randomized typing speed (12–22ms per char) to feel human/mechanical, not robotic:
```
> KERNEL LOADING ............. [OK]
> MOUNTING FILESYSTEM ......... [OK]
> INITIALIZING NETWORK ........ [OK]
> DETECTING HARDWARE .......... [OK]
> LOADING USER PROFILE ........ [OK]
> CALIBRATING MATRIX FEED ..... [OK]
> WARMING UP AI SUBSYSTEM ..... [OK]
> HACKERHOME v1.0.0 ........... [ONLINE]
```
Each `[OK]` is typed in `--green-main`. The `...` dots are typed in `--green-dim`. The line text is `--green-mid`.

After the last line, a 400ms pause, then:
```
> WELCOME, OPERATIVE. SYSTEM IS YOURS.
```
This final line types in `--green-bright` with `text-shadow: 0 0 16px var(--green-main)` glow.

**Phase 3 — Transition** (3500ms–4200ms):
The boot overlay does NOT fade out. Instead, it **glitches out**: using GSAP, rapidly flash `skewX` between -2deg and 2deg three times over 300ms, then run a "VHS rewind" effect — the overlay's `clip-path` collapses from `inset(0 0 0 0)` to `inset(48% 0 48% 0)` in 200ms (squeezes to a horizontal line), then to `inset(50% 0 50% 0)` instantly (disappears). Total collapse: 300ms. The dashboard is now revealed.

**Phase 4 — Dashboard reveal** (4200ms onward):
Widgets are invisible (`opacity: 0`, `y: 12px`) before the boot ends. After the overlay vanishes, GSAP `stagger` reveals them:
- All widgets: `opacity: 0 → 1`, `y: 12 → 0`, duration `0.35s`, stagger `0.07s`, ease `"terminal"`
- Header: slides in from `y: -20` simultaneously
- Footer: slides in from `y: 20` simultaneously
- The Matrix rain canvas: fades in from opacity 0 → 0.18 over 1.5s after the last widget appears

#### 8. Widget Value Updates (number/data change)

When any live value changes (clock tick, ping refresh, battery update, weather refresh), the changed value does a **terminal redraw flash**:
- The value element: `opacity: 1 → 0.2 → 1` over 80ms
- Simultaneously: `color` flashes to `--green-bright` then back to `--green-main` over 80ms
- This is implemented via a `useEffect` watching the value, triggering a GSAP `.to()` tween

For the clock specifically — every second, only the changed digit(s) flash, not the entire time string. Wrap each digit in its own `<span>` and target only those whose value changed.

#### 9. Quote Reveal (typewriter)

When the daily quote is loaded from Gemini (or cache), it does NOT appear all at once. It types itself out character by character using GSAP `TextPlugin`:
- Speed: 28ms per character
- A `█` block cursor precedes the typing and is removed after the last character
- After the full quote is typed: the entire quote element does one slow glow pulse — `text-shadow` expands from `0 0 4px` to `0 0 24px` then back to `0 0 8px` over 1.2s

#### 10. Ping Widget — Live Signal Bars

When ping refreshes, don't just update a number. Animate a set of 5 vertical bars (like a mobile signal indicator):
- Bars fill from bottom up, heights: 20%, 35%, 50%, 70%, 100%
- On refresh: all bars collapse to 0 over 150ms, then refill one by one with 60ms stagger, ease `"back.out(1.2)"`
- Number of filled bars corresponds to signal quality (5 = <50ms, 4 = <100ms, 3 = <200ms, 2 = <300ms, 1 = >300ms)
- Colors follow the same green/amber/red threshold logic

---

### TIER 3 — REACTIVE / INTERACTION ANIMATIONS

#### 11. Widget Hover — Terminal Focus State

On `mouseenter` a widget panel:
- GSAP: `border-color` → `--green-mid`, `box-shadow` → `0 0 20px rgba(57,168,57,0.15)`, duration `0.2s`
- All *other* widget panels simultaneously dim: `opacity → 0.6`, duration `0.2s`
- This creates a "focus" effect — the hovered widget feels selected in a terminal

On `mouseleave`:
- Reverse all of the above, duration `0.3s`

#### 12. Quick Links — Button Press

On `mousedown` of any Quick Link tile:
- GSAP: `scale → 0.96`, `background → rgba(77,255,77,0.08)`, duration `0.08s`
- On `mouseup`: `scale → 1.02` for 80ms, then back to `1` — a subtle tactile "key press" feel

On `mouseenter`: border brightens + a single character from the Matrix alphabet randomly replaces one character in the label for 200ms then snaps back. E.g. `[GITHUB]` flashes `[GITHUβ]` momentarily. Use a random katakana or latin char.

#### 13. Add Link Form — Reveal

When `[+ ADD LINK]` is clicked, the inline form doesn't just appear. It:
1. Expands height from `0 → auto` via GSAP with `clip-path: inset(0 0 100% 0) → inset(0 0 0% 0)` over 250ms
2. Each input field types a placeholder character by character: `> enter label...` using TextPlugin at 30ms/char
3. On form dismiss (Escape or blur): collapses via reverse clip-path

#### 14. Error States — Glitch Effect

When any widget enters an error state (API fail, geolocation denied, etc.), it plays a glitch animation:
- GSAP timeline: rapid `skewX` oscillation (±3deg, 4 iterations, 40ms each)
- `filter: hue-rotate(120deg)` for 200ms — briefly turns the widget's green text teal/cyan, then back
- The error message types in with `TextPlugin` in `--red`
- The border stays solid `--red` with a slow `box-shadow` pulse at `0 0 10px rgba(255,68,68,0.3)`

---

### ANIMATION PERFORMANCE RULES

- All GSAP tweens on widget values: use `force3D: true` and `will-change: opacity, transform` on the target elements
- Matrix rain canvas: runs on its own `requestAnimationFrame` loop, completely isolated from React render cycle
- CRT flicker and scanline drift: CSS only — zero JS cost
- Boot sequence: runs once, all GSAP instances are `.kill()`ed after the sequence completes
- On `prefers-reduced-motion: reduce`: skip boot sequence (show dashboard immediately), disable Matrix rain, keep scanlines but remove drift, remove all GSAP tweens except instant state changes

---

## APP LAYOUT

```
┌─────────────────────────────────────────────────────┐
│  HEADER: HACKERHOME v1.0  [SYSTEM ONLINE]  [date]   │
├───────────────┬─────────────────┬───────────────────┤
│  CLOCK        │  DATE / WEEK    │  WEATHER          │
│  HH:MM:SS     │  Day N of 365   │  [city, °C, icon] │
├───────────────┴─────────────────┴───────────────────┤
│  DAILY QUOTE  — AI-generated motivation              │
│  "You don't need to write code. You need to think."  │
├───────────────┬─────────────────┬───────────────────┤
│  BATTERY      │  INTERNET PING  │  SYSTEM INFO      │
│  [%] + bar    │  [ms latency]   │  Browser / OS     │
├───────────────┴─────────────────┴───────────────────┤
│  QUICK LINKS  — user-editable bookmark tiles         │
│  [ + Gmail ] [ + GitHub ] [ + Notion ] [ + Add ]    │
├─────────────────────────────────────────────────────┤
│  FOOTER: uptime counter  |  "LOGGED IN AS: you"      │
└─────────────────────────────────────────────────────┘
```

All panels are responsive grid: 3-column on desktop, stacks to 1-column on mobile.

---

## WIDGETS — DETAILED SPEC

### 1. CLOCK (`/components/widgets/ClockWidget.tsx`)
- Live `HH:MM:SS` updating every second via `setInterval`
- Below it: timezone label (auto-detected from `Intl.DateTimeFormat`)
- Label: `// SYSTEM TIME`

### 2. DATE / WEEK (`/components/widgets/DateWidget.tsx`)
- Full date: `FRIDAY, 18 APR 2025`
- Day of year: `DAY 108 OF 365`
- Week number: `WEEK 16`
- Days until weekend (if weekday): `2 DAYS TO FREEDOM`

### 3. WEATHER (`/components/widgets/WeatherWidget.tsx`)
- Use **Open-Meteo API** (free, no key needed): `https://api.open-meteo.com/v1/forecast`
- Get user geolocation via `navigator.geolocation`
- Show: temp in °C, weather condition code mapped to an ASCII emoji (☀️ 🌧️ ⛅ ❄️)
- City name via reverse geocode with **Nominatim** (free): `https://nominatim.openstreetmap.org/reverse`
- Label: `// ATMOSPHERIC CONDITIONS`

### 4. DAILY MOTIVATION QUOTE (`/components/widgets/QuoteWidget.tsx`)
- Import `getQuoteForDay` from `/lib/getQuote.ts` — **synchronous, no async, no loading state**
- Quote is available on first render — it's a local JSON import
- Display the quote with a `>` prefix character in a bordered panel
- Below: small label `// STATIC TRANSMISSION. RECALIBRATES DAILY.`
- The typewriter animation still runs (GSAP TextPlugin) — it types the quote character by character on mount for dramatic effect, even though the data is already available instantly
- Label: `// DAILY OPERATIVE BRIEFING`

### 5. BATTERY (`/components/widgets/BatteryWidget.tsx`)
- Use `navigator.getBattery()` API
- Show percentage as number + ASCII progress bar: `[████████░░] 80%`
- Show charging status: `⚡ CHARGING` or `🔋 ON BATTERY`
- If API not supported: show `// BATTERY API UNAVAILABLE`
- Label: `// POWER RESERVES`

### 6. INTERNET PING (`/components/widgets/PingWidget.tsx`)
- Measure latency by fetching a tiny endpoint (e.g. `https://www.google.com/favicon.ico`) with `performance.now()`
- Refresh every 30 seconds
- Color-code: green < 100ms, amber 100–300ms, red > 300ms
- Show: `PING: 42ms  [OPTIMAL]`
- Label: `// NETWORK STATUS`

### 7. SYSTEM INFO (`/components/widgets/SystemWidget.tsx`)
- Browser name + version (parsed from `navigator.userAgent`)
- OS platform (from `navigator.platform` or `userAgent`)
- Screen resolution: `1920×1080`
- Language: `navigator.language`
- Label: `// TERMINAL SPECS`

### 8. QUICK LINKS (`/components/widgets/QuickLinksWidget.tsx`)
- Default links: Gmail, GitHub, Notion, YouTube, Google Calendar
- Stored in `localStorage` as JSON array `{ label, url, icon }`
- Each tile shows: `[GMAIL]` in a bordered button — on click opens in new tab
- `[+ ADD LINK]` button opens a small inline form (no modal) to add custom links
- On hover: tile glows brighter
- Label: `// QUICK ACCESS PORTALS`

---

## USER IDENTITY — FIRST-TIME NAME SETUP

### Storage approach
`localStorage` key: `hackerhome_username`

- **First visit** (key absent): show the identity prompt overlay
- **Returning visit** (key present): read name silently, render greeting, skip prompt entirely
- **Anonymous choice**: store the sentinel string `"OPERATIVE"` — the prompt never appears again, greeting shows `"Hello, OPERATIVE's world"`

Never show the prompt more than once. The sentinel value ensures that even a deliberate skip is remembered.

### Hook: `/hooks/useUsername.ts`

```typescript
import { useState, useEffect } from "react";

const STORAGE_KEY = "hackerhome_username";
const ANONYMOUS = "OPERATIVE";

export function useUsername() {
  const [username, setUsername] = useState<string | null>(null);
  const [isFirstVisit, setIsFirstVisit] = useState(false);

  useEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        setUsername(stored);
      } else {
        setIsFirstVisit(true); // trigger the prompt overlay
      }
    } catch {
      setUsername(ANONYMOUS); // localStorage blocked (private mode edge case)
    }
  }, []);

  const saveName = (name: string) => {
    const value = name.trim() || ANONYMOUS;
    try {
      localStorage.setItem(STORAGE_KEY, value);
    } catch {}
    setUsername(value);
    setIsFirstVisit(false);
  };

  const skipName = () => saveName(ANONYMOUS);

  return { username, isFirstVisit, saveName, skipName };
}
```

### Component: `/components/IdentityPrompt.tsx`

A full-screen overlay rendered on top of everything (including the boot sequence — it appears **after** the boot sequence completes, as the first post-boot interaction).

**Visual design:**
- Same `--bg` background as the app, with the CRT overlay still visible through it
- Centered terminal dialog box, bordered in `--green-mid`, max-width 480px
- No rounded corners — sharp `border: 1px solid var(--green-mid)`

**Content layout:**
```
┌──────────────────────────────────────────┐
│  > IDENTITY VERIFICATION REQUIRED        │
│                                          │
│  OPERATIVE NAME (optional):              │
│  > [_________________________]           │
│                                          │
│  [ CONFIRM ]        [ REMAIN ANONYMOUS ] │
└──────────────────────────────────────────┘
```

**Interaction rules:**
- The title `> IDENTITY VERIFICATION REQUIRED` types itself in via GSAP TextPlugin on mount (30ms/char)
- The input field has a blinking block cursor (`█`) when focused, replaced by actual typed characters
- Pressing `Enter` confirms (same as clicking `[ CONFIRM ]`)
- Pressing `Escape` skips (same as clicking `[ REMAIN ANONYMOUS ]`)
- `[ CONFIRM ]` is disabled and dimmed while the input is empty — clicking it with empty input triggers `skipName()`
- On confirm/skip: the overlay does the same glitch-out collapse as the boot sequence — `clip-path` squeezes to a horizontal line and vanishes (200ms)

**Input validation:**
- Max 20 characters
- Strip leading/trailing whitespace on save
- No special characters warning needed — whatever they type is their name

### Greeting display in `Header.tsx`

```typescript
// When username is known:
<span className="greeting">
  Hello, <span className="username">{username}'s</span> world
</span>

// While username is null (loading from localStorage — instant, but guard against SSR):
<span className="greeting">Hello, world</span>
```

Style rules:
- `"Hello,"` — `--green-mid`, normal weight
- `"{name}'s world"` — `--green-bright`, with `text-shadow: 0 0 10px var(--green-main)` glow
- On first render of the name (after prompt closes): the username types itself into the header using GSAP TextPlugin — feels like the system is registering the operative

### Name edit (return visits)

In the `Footer`, add a subtle `[CHANGE OPERATIVE NAME]` link in `--green-dim`. Clicking it clears `localStorage` and sets `isFirstVisit(true)`, which re-opens the `IdentityPrompt` overlay. No page reload needed.



There is **no runtime AI call**. Quotes are pre-generated once during development and shipped as a static JSON file. Zero tokens, zero API cost, works offline, instant load.

### File: `/lib/quotes.json`

An array of exactly **365 strings**, indexed 0–364, one per day of the year.
The array was generated in a single offline Gemini session using the prompt below — it never runs at runtime.

**Generation prompt used (run once, manually, not in the app):**
```
You are a witty motivational AI for people who aren't programmers but think like one.
Generate exactly 365 unique motivational sentences — one per day of the year.

Rules:
- Funny, clever, slightly nerdy
- Must evoke the feeling of "I'm not a programmer, but I think like one"
- Vary styles across the 365: sometimes philosophical, sometimes a terminal command, 
  sometimes a life hack, sometimes absurdist, sometimes deadpan
- Max 20 words each
- No hashtags, no emojis, no surrounding quotes
- Output ONLY a valid JSON array of 365 strings, nothing else

Examples of the right vibe:
- "Your brain is already running the algorithm. You just haven't named the function yet."
- "sudo think_different — permission granted."
- "You don't debug code. You debug life. Same skill, different compiler."
- "Every expert was once a user who refused to click Cancel."
- "The loop was always in your head. You just needed to name the variable."
```

Run this once in Google AI Studio or any Gemini interface, save the output as `/lib/quotes.json`.

### Lookup logic (`/lib/getQuote.ts`)

```typescript
import quotes from "./quotes.json";

export function getQuoteForDay(dayOfYear: number): string {
  // dayOfYear is 1-indexed (1–365), clamp for leap years
  const index = Math.min(dayOfYear - 1, quotes.length - 1);
  return quotes[index];
}
```

### Usage in `QuoteWidget.tsx`

```typescript
import { getQuoteForDay } from "@/lib/getQuote";

// Inside the component — no async, no loading state needed, instant
const dayOfYear = getDayOfYear(); // utility: Math.floor((Date.now() - new Date(year,0,0)) / 86400000)
const quote = getQuoteForDay(dayOfYear);
```

No `localStorage` caching needed. No loading state needed. The quote is a synchronous read from a local import — it's available on first render.

> **Note**: remove `NEXT_PUBLIC_GEMINI_API_KEY` from `.env.local` and remove `@google/generative-ai` from dependencies entirely. The app has zero external API dependencies at runtime.

---

## FILE STRUCTURE

```
hackerhome/
├── app/
│   ├── layout.tsx              # Root layout with fonts, metadata, global animation setup
│   ├── page.tsx                # Main dashboard page, orchestrates boot sequence
│   └── globals.css             # CSS variables, scanlines, CRT flicker, border pulse, scrollbar
├── components/
│   ├── BootSequence.tsx        # Full-screen BIOS + boot log + glitch-out transition
│   ├── IdentityPrompt.tsx      # First-visit name input overlay (post-boot)
│   ├── MatrixRain.tsx          # Canvas-based Matrix rain (fixed, z-index 0, opacity 0.18)
│   ├── CRTOverlay.tsx          # Scanline drift + vignette fixed overlay (z-index 9999)
│   ├── Header.tsx              # App header — greeting + block-cursor blink
│   ├── Footer.tsx              # Uptime counter + [CHANGE OPERATIVE NAME] link
│   └── widgets/
│       ├── ClockWidget.tsx     # Per-digit flash on tick
│       ├── DateWidget.tsx
│       ├── WeatherWidget.tsx
│       ├── QuoteWidget.tsx     # Typewriter reveal + glow pulse
│       ├── BatteryWidget.tsx
│       ├── PingWidget.tsx      # Animated signal bars
│       ├── SystemWidget.tsx
│       └── QuickLinksWidget.tsx # Key-press tactile + label glitch on hover
├── lib/
│   ├── quotes.json             # 365 pre-generated quotes (generated once, offline)
│   ├── getQuote.ts             # Synchronous day-indexed quote lookup
│   ├── fallbackQuotes.ts       # Removed — quotes.json IS the source of truth
│   └── gsapConfig.ts           # CustomEase registration + shared GSAP config
├── hooks/
│   ├── useClock.ts             # setInterval clock hook
│   ├── useWeather.ts           # Open-Meteo + Nominatim fetch hook
│   ├── useBattery.ts           # navigator.getBattery() hook
│   ├── useUsername.ts          # localStorage name read/write + first-visit detection
│   └── useValueFlash.ts        # Reusable hook: triggers terminal redraw flash on value change
├── AGENTS.md                   # Agentic AI workflow rules
└── README.md
```

---

## ENVIRONMENT VARIABLES

None required. This app has zero external API dependencies at runtime.

All data sources are either:
- **Free public APIs with no key**: Open-Meteo (weather), Nominatim (geocoding)
- **Static local data**: `quotes.json` (pre-generated, bundled with the app)
- **Browser APIs**: `navigator.geolocation`, `navigator.getBattery()`, `performance.now()`

No `.env.local` file needed.

---

## IMPLEMENTATION ORDER

Implement in this exact order to avoid broken dependencies:

1. `globals.css` — CSS variables, scanline drift, CRT flicker (macro + micro), border pulse, block cursor blink, scrollbar
2. `layout.tsx` — fonts (JetBrains Mono via next/font/google), metadata
3. `lib/gsapConfig.ts` — register GSAP plugins (TextPlugin, CustomEase), define `"terminal"` ease
4. `lib/quotes.json` + `lib/getQuote.ts` — generate quotes offline first (see Quote System section), then add the lookup utility
5. All hooks (`useClock`, `useWeather`, `useBattery`, `useValueFlash`, `useUsername`)
6. `MatrixRain.tsx` — canvas rain, isolated RAF loop, opacity 0.18
7. `CRTOverlay.tsx` — scanline + vignette fixed overlay
8. All widgets — in this order:
   - `ClockWidget.tsx` (per-digit flash)
   - `DateWidget.tsx`
   - `WeatherWidget.tsx` (error glitch state)
   - `QuoteWidget.tsx` (typewriter + glow pulse)
   - `BatteryWidget.tsx`
   - `PingWidget.tsx` (signal bars animation)
   - `SystemWidget.tsx`
   - `QuickLinksWidget.tsx` (key-press + label glitch)
9. `Header.tsx` (greeting with `useUsername`) and `Footer.tsx` (change name link)
10. `BootSequence.tsx` — BIOS flash → boot log typewriter → glitch-out collapse transition
11. `IdentityPrompt.tsx` — post-boot name overlay with typewriter title + glitch-out dismiss
12. `page.tsx` — assemble grid, mount boot sequence, show IdentityPrompt after boot if first visit, coordinate reveal stagger, fade in Matrix rain last

---

## QUALITY REQUIREMENTS

- No placeholder "lorem ipsum" content — every widget must show real live data
- All widgets must handle loading and error states gracefully with terminal-style messages
- The app must work on Chrome, Firefox, and Safari
- Mobile responsive (single column below 768px)
- **Allowed UI libraries**: Tailwind CSS and shadcn/ui only. No MUI, Chakra, Radix directly, or any other component library.
- **shadcn/ui usage policy**: use shadcn primitives for interactive and accessible UI elements — `Dialog` (IdentityPrompt overlay), `Input` (name field, quick links form), `Button` (all clickable actions), `Tooltip` (widget labels on hover), `Separator` (layout dividers). Do NOT use shadcn for layout, typography, or purely visual elements — those are Tailwind + custom CSS only.
- **shadcn theming is mandatory**: override all shadcn CSS variables in `globals.css` to match the terminal palette. The user must never see a default shadcn white/gray style anywhere in the app.
- Lighthouse performance score must not be actively hurt by animations (use `will-change` wisely)
