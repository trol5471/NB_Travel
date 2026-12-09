# NB Transit Explorer

An independent, bilingual transportation information guide for New Brunswick. It helps residents and visitors find official providers, compare published fare products, review student eligibility, and estimate monthly transit costs. It does not sell tickets.

## Technology

- React and TypeScript, built with Vite
- Lucide icons and responsive CSS
- Static, modular data in `src/data/model.ts`, `src/data/regions.ts`, and `src/data/providers.ts`; `src/data.ts` is a compatibility barrel for fare screens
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

Regions and communities are in `src/data/regions.ts`; provider metadata, coverage relationships, regional contacts, routes, and fare records are in `src/data/providers.ts`. Shared types and verification rules are in `src/data/model.ts`. Provider/community/region coverage is many-to-many. Use `confirmed` only where an official source documents a stop or service; regional directory entries do not promise service at every address. Keep fare records separate, with amount, product, validity, passenger category, eligibility, source URL and verification date.

- Use `null` for variable or unavailable prices. Never substitute an estimate for a live route price.
- Do not combine single rides, multi-ride cards, calendar-month passes, 30-day passes, and other products as if they were equivalent.
- Use official provider pages as sources and record the date someone actually checked that source.
- Status colors use configurable thresholds in `src/data/model.ts`: recently verified is under 60 days, due soon is 60–90 days, and outdated is over 90 days. Viewing a page does not update a verification date.
- The data snapshot was checked on 2026-12-09. Fare rules and prices may change after that date; confirm with the linked provider before travel.

## Current coverage snapshot

The catalog currently contains 12 regions, 133 community/place entries, and 17 providers. The entries include Codiac Transpo, Fredericton Transit, Saint John Transit and Saint John Accessible Transit; Maritime Bus; VIA Rail; New Brunswick ferry services; FlexGo; Urban/Rural Rides; Restigouche and Chaleur community transport; Déplacement Péninsule; Flexi Mobilité Rurale; Kent Community Transportation; Charlotte Dial-a-Ride; Miramichi Accessible Transit; and Harvey Region Dial-a-Ride.

The dataset includes source-backed Codiac, Fredericton, Saint John and accessible-transit fares, Comex Route 52, VIA Rail stops, Maritime Bus terminals, provincial ferry crossings, and government-listed community transport organizations. Regional community transport entries are explicitly broader listings; contact the organization to check a particular pickup address. The community catalog is a growing directory, not a claim that every settlement, locality, postal code, or transit stop is represented.

Primary sources include the [Province’s Regional Service Commission directory](https://www.gnb.ca/en/topic/family-home-community/communty-local-gov/regional-service-commissions.html), [community transportation directory](https://www.gnb.ca/en/org/economic-social-inclusion/community-transport.html), [New Brunswick ferries page](https://www.gnb.ca/en/topic/driving-transportation/bridges-ferries/ferries.html), [VIA Rail schedule](https://www.viarail.ca/en/plan/train-schedules/Montreal-Halifax), and [Maritime Bus stops](https://www.maritimebus.com/index.php/en/hours), alongside each local provider’s official links in the app.

## Verification methodology and limitations

The regional categories follow the Province’s 12 Regional Service Commission groupings. Community listings are sourced from the provincial RSC map page. The community transportation directory provides region-level listings and contact details; these appear as regional listings and must be confirmed with the organization for exact pickup coverage, eligibility, and availability. Specific stops are shown only when a provider publishes them. The Acadian Peninsula schedule currently referenced is dated September 2024 and may have changed; check the commission’s current transport page before travel.

Published fare amounts link directly to official provider information. Codiac Transpo, Fredericton Transit, and Saint John Transit have published local fare values in this snapshot. Maritime Bus and VIA Rail prices vary with route, date, or inventory, so the site directs visitors to official booking pages. The provincial ferry entry represents provincially operated ferries, which the Province says are free; some contracted or private services may charge separately.

Coverage includes confirmed, nearby, and unverified states in the data model, but this initial UI mainly highlights confirmed community entries versus broader regional listings. Postal-code search and an interactive map are not included because suitable official geographic datasets were not established. The directory is a starter guide, not a complete route planner. Service areas are high-level and do not promise service to every point in a listed community. The cost calculator multiplies the selected single fare by one-way rides per week and weeks per month; pass comparisons are only shown when a corresponding published product is available. Calendar-month and 30-day passes have different validity, so results are estimates, not purchase advice.

English and Canadian French cover the interface. Official provider names and linked source content remain as published by each provider.

## “Can I Get There?” trip search

The trip planner in `src/features/journey/` searches the curated provider, community, coverage, and route records. A documented route is shown as a confirmed corridor; exact provider coverage at both ends without a route is a possible option; regional directory entries are unverified leads. Regional listings never imply service at a particular address. Multiple providers are combined only when route records share a curated interchange location.

The selected date is included as a planning prompt, but this static directory does not query live timetables, service calendars, seats, or booking systems. Travel durations are not shown unless reliable data is added. Users must confirm schedule, operating day, fare, eligibility, and availability with the linked provider. Add route or interchange data to `src/data/providers.ts` only when supported by an official source.
