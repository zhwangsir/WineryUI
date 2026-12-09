# WineryUI Design System

> **Direction:** editorial-monocle
> **Mood:** Print-magazine feel. Generous whitespace, large serif headlines, restrained palette of off-white paper + ink + a single warm accent. Confident, quietly intelligent.
> **References:** Monocle, FT Weekend, NYT Magazine, It's Nice That, Kinfolk.

---

## Palette (OKLch, bind verbatim)

| Token | Value | Usage |
|-------|-------|-------|
| `--bg` | oklch(97% 0.012 80) | Off-white paper |
| `--surface` | oklch(99% 0.005 80) | Card background |
| `--fg` | oklch(20% 0.02 60) | Ink text |
| `--muted` | oklch(48% 0.015 60) | Secondary text |
| `--border` | oklch(89% 0.012 80) | Hairline borders |
| `--accent` | oklch(58% 0.16 35) | Warm rust / clay (陈玫) |

---

## Typography

| Role | Font Stack |
|------|------------|
| Display | 'Iowan Old Style', 'Charter', Georgia, serif |
| Body | -apple-system, BlinkMacSystemFont, 'Segoe UI', system-ui, sans-serif |
| Mono | ui-monospace, 'IBM Plex Mono', Menlo, monospace |

---

## Posture Rules

- Serif display, sans body, mono CHỈ cho metadata
- KHÔNG shadows, KHÔNG rounded cards — borders + whitespace do the work
- Một decisive image, cropped only at the bottom
- Kicker / eyebrow trong mono UPPERCASE, accent color used at most twice
- Body max-width tight (~65ch), generous line-height (1.7)
- Page padding generous (`py-24` hoặc `py-32`)

---

## Anti-Pattern Checklist (27 rules)

### P0 — MUST FIX before ship

- [ ] Không có purple/pink gradient bg
- [ ] Không có gradient text cho large headers
- [ ] Không pure black `#000000`
- [ ] Không neon/outer glows
- [ ] Display font không phải Inter/Roboto/Arial
- [ ] Không serif trên dashboard
- [ ] Không centered hero trên dark image
- [ ] Không 3-col equal feature cards
- [ ] Không Jane Doe / Acme placeholder
- [ ] Không fake "99%" metrics
- [ ] Không "Elevate/Seamless/Unleash" filler
- [ ] Không emoji feature icons
- [ ] Không Unsplash placeholder URLs

### P1 — SHOULD FIX

- [ ] Không excessive shadows
- [ ] Không custom mouse cursors
- [ ] Glassmorphism có inner refraction
- [ ] Không italic-serif display headers
- [ ] Không oversized H1 ngoài kiểm soát
- [ ] Body line-height ≥ 1.5
- [ ] Không `h-screen` cho full-height Hero
- [ ] Không complex flexbox percentage math
- [ ] Không predictable/round numbers
- [ ] Không AI copywriting clichés
- [ ] Không icon next to every heading
- [ ] Không shadcn/ui generic default state
- [ ] Không rounded card với left coloured border accent

### P2 — NICE TO FIX

- [ ] Gradient on every background (max 1 per page)
- [ ] Generic SVG egg avatars

---

## 5-Dimension Self-Critique

### 1. PHILOSOPHY (1-5)
Does the output match the brief? Editorial brief → editorial output (serif display, generous whitespace, restrained palette).

### 2. HIERARCHY (1-5)
Does the eye land on ONE place clearly? Squint test: 1 focal point immediately.

### 3. EXECUTION (1-5)
Typography, spacing, alignment, contrast correct? Mathematical perfection.

### 4. SPECIFICITY (1-5)
Every word/number/image specific for THIS brief? No filler.

### 5. RESTRAINT (1-5)
One accent ≤ 2 times, one decisive flourish? Quiet confidence.

---

## Quality Tiers

| Tier | Description |
|------|-------------|
| **Kimi-tier** | Senior designer level, no AI tells |
| **Lovable-tier** | Professional, polished, specific |
| **Bootstrap-tier** | Decent but generic (AVOID) |
