# NB Transit Explorer

An independent, bilingual transportation information guide for New Brunswick. It helps residents and visitors find official providers, compare published fare products, review student eligibility, and estimate monthly transit costs. It does not sell tickets.

## Technology

- React and TypeScript, built with Vite
- Lucide icons and responsive CSS
- Centralized static transportation data in `src/data.ts`
- No backend or user accounts; suitable for static hosting

## Run locally

```sh
npm install
npm run dev
```

Create a production build with `npm run build`; preview it with `npm run preview`.

Run the production build and desktop/mobile browser checks with `npm run test:e2e`. Install Playwright's browser once with `npx playwright install chromium` if one is not already installed. To use a system-installed browser, set `CHROME_PATH` to its executable path.

## GitHub Pages deployment

The Vite configuration uses a relative asset base (`./`) so the generated `dist/` site works under a project subpath. The workflow at `.github/workflows/deploy.yml` builds and deploys `dist/` to GitHub Pages when changes are pushed to `main`, or when started manually. In the repository's **Settings → Pages**, select **GitHub Actions** as the build and deployment source. If using a custom domain, configure it in Pages settings.

## Updating transportation data

Provider descriptions, service areas, official links, and fare products are defined in `src/data.ts`. Keep provider metadata separate from individual fare records. Each fare record has its own amount, product label, unit, validity, passenger category, eligibility, source URL, verification date, and verification status.

- Use `null` for variable or unavailable prices. Never substitute an estimate for a live route price.
- Do not combine single rides, multi-ride cards, calendar-month passes, 30-day passes, and other products as if they were equivalent.
- Use official provider pages as sources and record the date someone actually checked that source.
- Status colors use configurable thresholds in `src/data.ts`: recently verified is under 60 days, due soon is 60–90 days, and outdated is over 90 days. Viewing a page does not update a verification date.
- The displayed snapshot was checked on 2026-12-08. Fare rules and prices may change after that date; confirm with the linked provider before travel.

## Verification methodology and limitations

Published fare amounts link directly to official provider information. Codiac Transpo, Fredericton Transit, and Saint John Transit have published local fare values in this snapshot. Maritime Bus and VIA Rail prices vary with route, date, or inventory, so the site directs visitors to official booking pages. The provincial ferry entry represents provincially operated ferries, which the Province says are free; some contracted or private services may charge separately.

The directory is a starter guide, not a complete route planner. Service areas are high-level and do not promise service to every point in a listed community. The cost calculator multiplies the selected single fare by one-way rides per week and weeks per month; pass comparisons are only shown when a corresponding published product is available. Calendar-month and 30-day passes have different validity, so results are estimates, not purchase advice.

English and Canadian French cover the interface. Official provider names and linked source content remain as published by each provider.
