# HelloNewWorld 🟢

> A terminal-aesthetic personal dashboard for people who aren't programmers — but think like one.

---

## What is this?

HelloNewWorld is your daily home screen, disguised as a hacker terminal.
Black background, glowing green text, scanlines, and a daily dose of nerdy wit.

No coding required to use it. Maximum hacker vibes guaranteed.

---

## Features

| Widget | Description |
|---|---|
| 👤 Identity | First-visit name prompt — greets you as `Hello, {name}'s world` |
| 🕐 Clock | Live HH:MM:SS with timezone |
| 📅 Date | Day of year, week number, days to weekend |
| 🌤 Weather | Real-time temp + conditions (Open-Meteo, no API key) |
| 💬 Daily Quote | Pre-generated quote per day of year — zero runtime API cost |
| 🔋 Battery | Live battery % + charging status |
| 📡 Ping | Network latency, color-coded |
| 💻 System | Browser, OS, resolution, language |
| 🔗 Quick Links | Editable bookmark tiles for your daily tools |

---

## Setup

### 1. Clone and install

```bash
git clone <your-repo>
cd helloworld
npm install
```

### 2. Init shadcn/ui

```bash
npx shadcn@latest init
# Choose: New York style, no default color, CSS variables: yes

npx shadcn@latest add button input dialog tooltip separator
```

### 3. Generate quotes (one-time, before first run)

Open [aistudio.google.com](https://aistudio.google.com), run the generation prompt from `PROMPT.md`, and save the output as `/lib/quotes.json`. You only do this once.

### 4. Run

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

No API keys. No `.env.local`. No accounts.

---

## Tech Stack

- **Next.js** (App Router)
- **Tailwind CSS v3**
- **shadcn/ui** (Button, Input, Dialog, Tooltip, Separator — all re-themed to terminal palette)
- **GSAP** (boot animation, widget transitions, typewriter effects)
- **Open-Meteo** (weather, free, no key)
- **Nominatim** (reverse geocoding, free, no key)
- **quotes.json** (365 pre-generated quotes, fully static)

---

## Customizing Quick Links

Click `[+ ADD LINK]` on the Quick Links widget.
Links are saved in your browser's localStorage — no account needed.

---

## Project Structure

```
helloworld/
├── app/                    # Next.js App Router
├── components/
│   ├── BootSequence.tsx    # Terminal boot animation
│   ├── IdentityPrompt.tsx  # First-visit name input
│   ├── MatrixRain.tsx      # Canvas matrix rain background
│   └── widgets/            # All dashboard widgets
├── hooks/                  # Data-fetching + localStorage hooks
├── lib/
│   ├── quotes.json         # 365 pre-generated daily quotes
│   └── getQuote.ts         # Day-indexed quote lookup
├── AGENTS.md               # AI agent workflow rules
└── PROMPT.md               # Original implementation brief
```

---

## License

MIT — do whatever you want with it.

---

*"You don't write code. You write intent. The machine handles the rest."*
