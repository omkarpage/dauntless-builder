# Dauntless Builder

Create and share [Dauntless](https://playdauntless.com) builds with your friends!

A modern rebuild of [Dauntless Builder Reforged](https://github.com/atomicptr/dauntless-builder-reforged) - the
build planner from the "Reforged" era of Dauntless - with a cleaner, faster interface and the exact same
feature set.

**Live site: [https://omkarpage.github.io/dauntless-builder/](https://omkarpage.github.io/dauntless-builder/)**

## Features

- **Build editor** - weapons (incl. legendary bonds and weapon parts), head/torso/arms/legs armour, lantern,
  omnicell and all seven cell slots, with power surge toggles, perk totals and unique effects
- **Shareable links** - every build has a compact URL that stays compatible with the original site's
  build IDs (old links keep working)
- **Build Finder** - pick the perks you want (up to +6 each, 36 perk points) and it searches the whole
  item space for matching builds in a web worker, with optional item preselects and exotic/legendary filters
- **Meta Builds** - curated builds per omnicell category, escalations, exotics and Trials encounters
- **My Builds** - save, rename and reorder favourite builds (stored in your browser)
- **12 languages** - English, German, Hungarian, Japanese, French, Spanish, Italian, Portuguese, Russian,
  Turkish, Czech and Arabic (RTL)
- Light/dark theme, developer mode (extra tooling), data export/import and offline-friendly single page app

## Development

Requirements: Node.js 18+

```bash
npm install
npm run dev        # start dev server
npm test           # run the test suite
npm run build      # type-check + production build
```

The item data (`src/json/data.json`, `names.json`, the build finder lookup tables and the translation
files) is generated from the YAML data in the original repository by its `builder/` pipeline; the outputs
are committed here so the site needs no build-time data step.

## Deployment

Pushing to `main` builds and deploys the site to GitHub Pages via `.github/workflows/deploy.yml`.
The app lives under `/dauntless-builder/` (project site), with a `404.html` fallback so that direct
links to builds work.

## Credits

- Original site and data pipeline: [atomicptr/dauntless-builder-reforged](https://github.com/atomicptr/dauntless-builder-reforged)
- Data collected by the Dauntless Builder community - the collected data itself is public domain

## Assets

All Dauntless related assets are the property of Phoenix Labs.

## License

[AGPL-3.0](LICENSE)