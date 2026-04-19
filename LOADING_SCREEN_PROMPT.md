# HelloNewWorld — Page Loading Screen
## Implementation Prompt

---

## CONTEXT

The app (Next.js App Router) takes a few seconds to load on first visit — fonts, weather API, geolocation, and the Matrix rain canvas all initialize simultaneously. Instead of a blank black screen, implement a full-screen **terminal loading experience** that plays during this window and feels intentional, not like a delay.

This is NOT the boot sequence (which plays after the page is already loaded). This is the browser-native loading state — what the user sees before React has hydrated and before any widget data is ready.

---

## WHAT TO BUILD

### File: `/components/LoadingScreen.tsx`

A full-screen overlay component that:
1. Renders immediately on mount (before any async data resolves)
2. Plays a self-contained terminal animation loop
3. Dismisses itself once the app signals it's ready
4. Transitions out with a glitch collapse — identical to the boot sequence dismiss so the two feel like one continuous experience

---

## THE ANIMATION — "SIGNAL ACQUISITION"

The concept: the terminal is scanning frequencies and locking onto a signal, like a satellite dish acquiring lock. Three visual layers run simultaneously.

### Layer 1 — Frequency Scanner (canvas, full screen)

A `<canvas>` behind everything renders a horizontal sine wave that morphs over time:

- The wave starts chaotic — high amplitude, irregular frequency, lots of noise (random Y jitter on each point)
- Over 2.5 seconds, it **stabilizes**: amplitude decreases, frequency normalizes, noise fades out
- Final state: a clean, slow sine wave — "signal locked"
- Color: `#4dff4d` at 40% opacity, 1.5px stroke, with `shadowBlur: 6` glow
- The wave spans the full viewport width, drawn at vertical center
- Runs at 60fps via `requestAnimationFrame`

```typescript
// Noise function — decreases over time as progress (0→1) increases
const noise = (1 - progress) * (Math.random() - 0.5) * 80;
const y = centerY + Math.sin(x * frequency + time) * amplitude * (1 - progress * 0.7) + noise * (1 - progress);
```

### Layer 2 — Status Lines (center of screen)

A vertically centered terminal block that types status messages one by one using GSAP TextPlugin:

```
HELLONEWWORLD OS
> scanning for signal ............
> frequency locked            [OK]
> acquiring user context .........
> context confirmed           [OK]
> loading operative modules ......
> all systems nominal         [OK]
```

Rules:
- Each line types at 18ms per character
- `[OK]` is typed in `--green-main` (`#4dff4d`) with `text-shadow: 0 0 8px #4dff4d`
- The `......` dots are typed in `--green-dim` (`#2e6b2e`)
- The status text (`scanning for signal`, etc.) is typed in `--green-mid` (`#39a839`)
- `HELLONEWWORLD OS` is the header — typed once in `--green-bright` (`#b3ffb3`), font-size `1.1rem`, letter-spacing `0.3em`
- Each line appears only after the previous one finishes — sequential, not parallel
- A `█` block cursor in `--green-main` blinks at the end of the currently-typing line, disappears when the line completes

### Layer 3 — Corner Decorations (CSS only)

Four corner brackets drawn with CSS `::before` / `::after` pseudo-elements on a wrapper div — like targeting reticles:

```
┌─                          ─┐




└─                          ─┘
```

Each corner is 24px × 24px, `border-color: var(--green-dim)`, `border-width: 1px`.

On mount: corners start at the screen edges and animate inward to their final positions over 600ms — GSAP, ease `"power2.out"`. Gives the feeling of a frame locking around the content.

### Layer 4 — Scan Line Sweep

A single horizontal line, 1px tall, `background: linear-gradient(90deg, transparent, #4dff4d, transparent)`, `opacity: 0.6`, that sweeps from top to bottom of the screen over 1.8s, then disappears. Runs once on mount, CSS `@keyframes`:

```css
@keyframes scanSweep {
  0%   { top: 0%; opacity: 0.6; }
  90%  { opacity: 0.6; }
  100% { top: 100%; opacity: 0; }
}
```

---

## TIMING SEQUENCE

```
0ms     — LoadingScreen mounts, canvas starts, corners animate in, scan sweep starts
0ms     — "HELLONEWWORLD OS" begins typing
400ms   — First status line begins typing
(each line types sequentially, ~600–900ms per line depending on length)
~3500ms — All lines complete, final [OK] typed
3700ms  — If app is ready: trigger dismiss. If not ready yet: hold on last line, blink cursor.
```

The component accepts a prop `isReady: boolean`. When `isReady` flips to `true`, the dismiss sequence fires — even if the animation hasn't finished yet (skip to dismiss). If `isReady` was already true before 3700ms, wait until 3700ms anyway (minimum display time = 3700ms) — never dismiss before the last line types.

---

## DISMISS ANIMATION

Identical to the boot sequence glitch-out so the two feel connected:

1. **Glitch**: GSAP rapid `skewX` oscillation (±2deg, 3 iterations, 35ms each)
2. **Collapse**: `clip-path` from `inset(0 0 0 0)` → `inset(49% 0 49% 0)` over 180ms — squeezes to a horizontal line
3. **Vanish**: `clip-path` → `inset(50% 0 50% 0)` instantly — gone
4. Call `onDismiss()` prop callback — parent unmounts the component

Total dismiss duration: ~350ms.

---

## INTEGRATION IN `page.tsx`

```typescript
const [appReady, setAppReady] = useState(false);
const [showLoader, setShowLoader] = useState(true);

// Signal ready once fonts + initial data are available
useEffect(() => {
  document.fonts.ready.then(() => setAppReady(true));
}, []);

return (
  <>
    {showLoader && (
      <LoadingScreen
        isReady={appReady}
        onDismiss={() => setShowLoader(false)}
      />
    )}
    {/* rest of dashboard — renders underneath, hidden until loader dismisses */}
    <main style={{ visibility: showLoader ? 'hidden' : 'visible' }}>
      ...
    </main>
  </>
);
```

Use `visibility: hidden` not `display: none` — this lets the dashboard render and preload in the background while the loader plays, so the reveal is instant after dismiss.

---

## COMPONENT INTERFACE

```typescript
interface LoadingScreenProps {
  isReady: boolean;      // when true, triggers dismiss after minimum display time
  onDismiss: () => void; // called after dismiss animation completes
}
```

---

## STYLE RULES

- Background: `var(--bg)` (`#050a05`) — fully opaque, covers everything
- The existing CRT scanline overlay (`CRTOverlay.tsx`) must render ON TOP of the loading screen — `z-index` of loader: `100`, CRT overlay: `9999`. The scanlines should be visible through the loader for consistency.
- All text: `JetBrains Mono`, monospace
- Status block: `max-width: 480px`, centered horizontally and vertically
- `position: fixed`, `inset: 0`, `z-index: 100`
- No scrollbar visible during loading

---

## REDUCED MOTION

If `prefers-reduced-motion: reduce`:
- Skip the canvas wave animation (render a static flat line)
- Skip the scan sweep
- Skip corner inward animation (render corners in final position instantly)
- Status lines still type (text is content, not decoration) but at 2x speed
- Dismiss: instant fade out instead of glitch-collapse (`opacity: 1 → 0` over 200ms)

---

## FILES TO CREATE / MODIFY

- **Create**: `/components/LoadingScreen.tsx`
- **Modify**: `/app/page.tsx` — add loader state + `isReady` signal + `visibility` toggle
- **No new dependencies** — GSAP is already installed
