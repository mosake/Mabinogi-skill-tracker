# Mabinogi Skill Planner

A browser-based skill planner for Human, Elf, and Giant characters. 

Based on:
Mabinogi Skill Tracker Spreadsheet by Yamanoki - https://docs.google.com/spreadsheets/d/1SAscsz6xNF8UsjJkq7Ejdkx-RFJ6PxDJzd4GRb2eDME/edit?gid=1554507389#gid=1554507389
Guide to Skill Training by Yamanoki - https://docs.google.com/document/d/1UefjxRzcQWza26VaJapHl77eH429SR2bjkpkkLLggYw/edit?tab=t.0

Additional skill data is sourced from the [Mabinogi World Wiki](https://wiki.mabinogiworld.com/).

Added skills: Lance Impact, Earth Alchemy Mastery, Dance of Death, Astral Reave, Battle Astrology Mastery, Celestial Conjunction,
Fate Foretold, Gravity Well, Hand of Destiny, Meridian Sweep, Nova Blast,
Orbital Pulse, Starlight Veil, Stellar Citadel (Skill), Stellar Surge

TBD: 
Fate Astrology - Astral Imaging, Astral Imprinting, Cartomancy, Constellation Casting, Stellar Handicraft

## Run locally

Requirements: Node.js 20.19+ or 22.12+.

```sh
npm install
npm start
```

Open the local URL printed by Vite (by default, <http://127.0.0.1:5173/>).

Create a production build with:

```sh
npm run build
```

Run the planner logic tests with:

```sh
npm test
```

## Deploy to GitHub Pages

Push to the `master` branch to build and deploy the app with GitHub Actions. In the repository settings, select **Settings → Pages → Build and deployment → Source → GitHub Actions**. The Vite configuration automatically uses the repository path for project Pages sites and the root path for `*.github.io` repositories.

## Use the planner

- Choose Human, Elf, or Giant from the sidebar.
- Change ranks using the dropdown or the − / + controls. Skill rank caps are respected.
- Skills with guide advice through Dan 2 also offer Dan 1, Dan 2, and Dan 3; Dan ranks retain Rank 1 AP, use Dan-specific stat bonuses when available, and Dan 3 shows training complete.
- Search skills or filter by category. “All Skills” groups skills under category headings.
- Use the star on any skill card to add or remove that skill from Favorites. Favorites are saved separately for each race in this browser.
- AP spent, AP remaining to fully rank skills, and skill stat totals update as ranks change.
- Progress is saved in this browser’s local storage.
- Export downloads a JSON file for the currently selected race, including unranked skills. 
- Import accepts that race’s JSON export and replaces progress for that race only.
- Click a skill card to see the training guide technique for its current rank. Press Escape or use the close button to dismiss it.

## Bundled data

All skill, AP, stat, and training-guide data used by the app is bundled in `public/data.json` and `public/training.json`. Running or building the app does not require the original spreadsheet or guide document.

The bundled data is based on the spreadsheet and guide linked above. Additional skill data is sourced from the [Mabinogi World Wiki](https://wiki.mabinogiworld.com/).
