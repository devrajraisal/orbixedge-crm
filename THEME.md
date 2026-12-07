# Orbixedge CRM — Theme History

## Current theme: "Midnight Fintech" (buildathon edition, 2026-12-05)

Applied on Devraj's explicit order for the GDG Buildathon product: research
the theme and fonts and take the product visual to a high level. This lock
applies to the CRM **product only** — the Orbixedge social/brand lock
(blueprint navy + cyan) is unchanged everywhere else.

- **Display font:** Space Grotesk (500/600/700) — headings, logo, big money
  numerals. Chosen for its geometric, engineered character and distinctive
  numerals at large sizes (the canonical dark-UI display pick alongside
  Linear/Vercel-style products).
- **Body font:** Inter (400/500/600/700) — all UI text and tables, with
  `font-variant-numeric: tabular-nums` so amounts align in columns.
- **Fonts loaded** via Google Fonts in `index.html`.
- **Palette:**
  - Canvas: near-black navy `#030509`–`#050A14` with layered radial aurora
    glows (cyan top-left, teal top-right) + faint blueprint grid + film grain.
  - Panels: `#0A1729` with a top-down white-alpha gradient wash, hairline
    border `rgba(163,199,248,0.11)`, inset top highlight, deep soft shadow.
    Separation is by value lift, not heavy borders (Mercury technique).
  - Accent: brand cyan evolved into a cyan → teal gradient
    `#46C7F5 → #2EE6C8` (primary buttons, logo wordmark, nav indicator,
    collected-bar fill). Colour elsewhere is state-only (Stripe rule):
    amber `#FFC24D` pending/dues, green `#3ED598` paid/done, red `#FF8585`
    overdue.
  - Text: headline `#F2F7FF` (ivory, never pure white), body `#AEC2DE`,
    muted `#7488AB`.
- **Files changed:** `index.html` (font links + favicon colours),
  `src/index.css` (full visual system, same class names),
  `src/components/Dashboard.tsx` (one presentational block: the
  collected-vs-owed bar, computed from totals the component already had).

## Previous theme: "Built Around Your Business" blueprint (Orbixedge brand lock)

- **Fonts:** IBM Plex Sans (headings, 500/600/700) + Inter Tight (body).
- **Palette:** navy gradient `#071126 → #0D2247`, cyan `#40BAEE`,
  headline `#F4F8FF`, body `#B2C5E0`, muted `#7D94B8`, panels
  `rgba(13,34,71,0.55)` with border `rgba(64,186,238,0.22)`, blueprint grid
  overlay at 5% cyan, radius 14px. Danger `#FF7A7A`, ok `#4ADE80`,
  warn `#FBBF24`.

## How to revert (one step)

1. `index.html` — restore the font link to
   `family=IBM+Plex+Sans:wght@500;600;700&family=Inter+Tight:wght@400;500;600;700&family=Inter:wght@400;500;600`
   and the favicon colours to `%230D2247` / `%2340BAEE`.
2. `src/index.css` — restore the previous stylesheet (it is preserved in git
   history if the repo is committed; the old token values are listed above —
   the class names are identical in both versions, only values changed).
3. `src/components/Dashboard.tsx` — optionally remove the
   `collect-panel` block and the `totalBooked`/`collectedPct` lines; the app
   works identically without them.
4. `npm run build` to verify.
