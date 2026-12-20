# WatchRanker

Watch Journal is your private, editable guide to 689 watch brands. You can sort brands by name, year, country, rank or popularity, or view them as a tier board. Each brand and model has its own page with specs, history, pros and cons, and tips for spotting fakes, and you can edit all of it on the page.

## Features

### Home page
- Lists every brand with the year it was founded, its city and country, and its price range.
- Sorts by name, year founded, country, ranking or popularity.
- The ranking sort groups brands into six tiers. Inside each tier, standout brands come first, then brands with more stars, then A to Z.
- A **Board** view shows the ranking as a tier chart of brand tiles.
- In Edit mode, brands can be dragged from one tier to another.
- A search bar filters the list, and a slider down the side jumps to any letter, decade, country or tier.

### Brand pages
- Facts, a description, and pros and cons.
- A "How to spot a fake" guide split into Vintage, Old and Modern eras. The years that separate the eras can be set for each brand, and each era has its own photos.
- A searchable table of the brand's watches with the year first made, reference number and spec columns.

### Watch pages
- Specs, history, pros and cons, fake-spotting points, and a gallery of photos of genuine watches.
- Generation cards for models made across different eras. Each card has the years made and photos of the front of the case, the case back and the strap.

### Throughout
- Global search with suggestions as you type. It matches any part of a name and finds brand and model in either order ("Heuer" finds TAG Heuer, "Sub Rolex" finds the Submariner).
- Everything can be added, edited and deleted from the page.
- Light and dark modes, and a layout that works on phones.

## Ranking tiers

| Tier | Stars | Typical new price |
|---|---|---|
| Ultra Luxury | 5 | Over $40,000 |
| High-End Luxury | 4 | $10,000 – $40,000 |
| Luxury | 3 | $5,000 – $10,000 |
| Basic Luxury | 2 | $1,500 – $5,000 |
| Entry Luxury | 1 | $500 – $1,500 |
| Watches | 0 | Under $500 |

The brand list and the starting tiers come from [watch-rankings.com](https://www.watch-rankings.com/watch-rankings/) (list updated July 2024). Some brands were moved to a different tier after research into their prices. Popularity scores (1–10) are estimates and can be changed for any brand.

## How it works

The app is plain HTML, CSS and JavaScript with no build step. It runs as a claude.ai artifact and keeps its data there.

### Files

```
index.html              Page markup; loads the CSS and scripts below
css/
  base.css              Colours, type, layout, masthead, buttons
  home.css              Brand list, Board view, jump rail
  brand.css             Brand page
  fakes.css             Fake-spotting page
  watch.css             Watch page
  components.css        Footer, dialogs, toasts
js/
  core/                 Constants, app state, helpers, database writes, routing
  pages/                Home (list, Board, drag between ranks, rail), brand, fakes, watch
  ui/                   Global search, in-page search boxes, dialogs
  edit/                 Forms, pros/cons and tips, photos, generations, delete, backup
  app/                  Button actions, header toggles, and connect.js (starts the app)
brands.txt              Every brand in the journal, A to Z
docs/PROJECT_SCOPE.md   Requirements and status
```

The scripts are ordinary scripts, not modules. They share top-level names and load in the order listed in `index.html`, with `js/app/connect.js` last, so keep that order when adding a file.

### Data

- **Database:**
  - `brands` (one document per brand)
  - `watches` (one document per model, linked by `brandId`)
  - `config/popularity` (default popularity scores)
  - `config/fields` (optional custom spec columns)
- **File storage:** uploaded photos.

Pages use hash links: `#brand-<id>`, `#fakes-<id>` and `#watch-<id>`.

The data itself is not in this repository. It lives in the artifact's database. To keep a copy, use the **Download backup** button in the app.

## Project scope

[`docs/PROJECT_SCOPE.md`](docs/PROJECT_SCOPE.md) covers the full requirements, the brands moved to a different tier and why, the country corrections, and current status. It's exported from the live [scope doc on claude.ai](https://claude.ai/artifact/M2uwX6nofw3GHJQZH3igtN).

## Running it

To run the file somewhere other than claude.ai, you need to provide a `window.claude` object that offers the `db`, `user`, `assets` and `downloads` capabilities. If no database is available, the page says so.
