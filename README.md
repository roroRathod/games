# roro. Games & Interactive Rules

React + Vite + TypeScript app styled with the exact design tokens from [`roroRathod/financial-dashboard`](https://github.com/roroRathod/financial-dashboard) (`#090d16` / `#b7eb4d` dark mode and `#f7f5ef` / `#1b4313` light mode, sharing the `roro_theme` localStorage key).

## Routes (GitHub Pages base: `/games/`)

| URL | Page |
| --- | --- |
| `/games/` | Home hub — two Apple TV–style cards (**Rules** live, **Game** coming soon modal) |
| `/games/rules/` | Rules index — click any game name/card to open its interactive rulebook |
| `/games/rules/scoundrel` | Scoundrel interactive rules guide, 52→44 deck prep, weapon lab, live room sandbox, and score calculator |

## Folder structure

```text
games/
├── .github/workflows/deploy.yml   # Builds and deploys to GitHub Pages on push to main
├── public/404.html                # Clean BrowserRouter fallback for deep links
├── preview.html                   # Standalone zero-build HTML preview (open directly)
├── src/
│   ├── components/                # Shared header, RoroLogo, icons, PlayingCard
│   ├── context/ThemeContext.tsx   # Syncs dark/light theme via 'roro_theme'
│   ├── games/registry.ts          # Single registry: add new rulebooks here
│   ├── pages/                     # HomePage (/games/) and RulesIndexPage (/games/rules/)
│   └── rules/scoundrel/           # Self-contained Scoundrel engine, sandbox & page
├── index.html
├── package.json
├── tsconfig.json
└── vite.config.ts
```

## Adding a new game rulebook

1. Create a folder under `src/rules/<slug>/` with the game's page component (and optional engine/sandbox).
2. Add one entry to `RULE_GAMES` in `src/games/registry.ts`.
3. Register its `<Route path="/rules/<slug>" element={...} />` in `src/App.tsx`.

The new card automatically appears on `/games/rules/` and updates the rulebook count on `/games/`.

## Local preview & deployment

- **Instant preview (no Node required):** Open `preview.html` directly in any browser.
- **React dev server / build:**
  ```bash
  npm install
  npm run dev      # http://localhost:5173/games/
  npm run build    # outputs dist/
  ```
- **GitHub Pages:** Create a repo named `games`, push to `main`, and set **Settings → Pages → Source: GitHub Actions**. The workflow deploys straight to `https://<user>.github.io/games/`.
