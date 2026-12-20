# Watch Journal: Project Scope

Started Nov 28, 2026. Exported from the [scope doc on claude.ai](https://claude.ai/artifact/M2uwX6nofw3GHJQZH3igtN) on Dec 20, 2026. That doc is the live copy.

## Overview

The Watch Journal is a private, editable research guide to luxury watch brands, their models and how to spot fakes. It works like an organized journal: three page levels (brands, a brand's watches, one watch), with every list editable from the page.

- **Where it lives:** a private page on claude.ai, [Watch Journal](https://claude.ai/artifact/3ddg6U6h2kcPFbhS8QGxto). Only the owner can open or edit it unless it is shared.
- **Where data is kept:** brands, watches and notes are saved in the page's own database on the owner's claude.ai account. Photos are saved in the page's file storage.
- **Backups:** a Download backup button saves all text and photo links as a file.
- **Look:** clean and simple, like a magazine, with light and dark modes. It works on a phone.

## Site-wide features

These apply to every page and every list.

- **Search on every page:** one search bar in the header looks up brands, watches or both. It shows suggestions while typing and matches any part of a name ("Heuer" finds TAG Heuer). Watches match on brand and model in either order, the model alone, or a nickname.
- **Quick jump on every list:** a slider beside each long list jumps to a section. It shows letters when sorted by name, decades when sorted by year, flags when sorted by country, and ranks when sorted by ranking.
- **Everything is editable:** an Edit mode switch shows add, edit, delete and reorder controls for brands, watches, notes, pros and cons, fake-spotting points, generations, photos and detail columns. Deleting always asks to confirm.
- **Selectable names:** every brand and watch name in a list opens its own page.

## Home page

The home page lists every brand, alphabetically by default.

| Column | What it shows |
| --- | --- |
| Brand | Name (opens the brand page), its rank, and how many watches it has |
| Founded | Year the brand was established |
| From | City (when known) and country |
| Price range (new) | Approximate new retail range in US dollars |

**Sort options**

1. Name (A to Z)
2. Year founded (oldest first, grouped by decade)
3. Country (always grouped by country, brands A to Z within)
4. Ranking: grouped by the six watch-rankings.com categories, from Ultra Luxury down to Watches. Inside each rank the default order is standout brands (hearts on the site) first, then more stars, then A to Z. Name, year founded or country sorts are also available inside each rank. In Edit mode, brands can be dragged into a different rank.

A search bar above the list filters by brand, city, country or year.

## Brand page

Each brand page opens with the brand's facts and description, then pros and cons, then fake spotting, then its watches.

- **Facts:** year founded, city and country, rank, price range, number of watches.
- **Pros and cons:** two editable lists of the brand's general strengths and weaknesses.
- **Spotting fakes:** a highlighted panel near the top opens the brand's fake-spotting page. That page has tabs for Vintage, Old and Modern, each with a numbered list of things to check and a photo gallery with captions. The years that separate the eras can be set per brand (default: Vintage before 1980, Old 1980 to 2005, Modern after 2005).
- **Watches:** a searchable table with the year first made, reference number and detail columns (case diameter, case material, movement, water resistance, crystal, bracelet or strap, plus any added columns). It sorts by name or by year first made, with a jump slider for letters or decades. Each name opens the watch page.

## Watch page

Each watch page covers one model, from the top down:

1. **Specs:** year first made, reference number, nicknames and all detail columns.
2. **About this watch:** history and what makes it notable.
3. **Pros and cons:** two editable lists.
4. **How to spot a fake:** numbered points specific to this model, with a link to the brand's general fake tells.
5. **Photos of a genuine watch:** a gallery of real examples with captions.
6. **Generations:** for models made across different eras, one card per generation with its name, years made, notes, and three photo spots (front of case, case back, strap or bracelet). Cards run oldest to newest.

## Ranking tiers

Ranks follow [watch-rankings.com](https://www.watch-rankings.com/watch-rankings/) (list updated July 2024). All 689 brands from the site are loaded with their category, stars and country. The site marks 71 standout brands with a heart. The journal doesn't show hearts but lists those brands first in their rank. A brand can be moved by dragging it in Edit mode or through Edit brand details.

| Rank | Stars | Typical new price | Brands loaded |
| --- | --- | --- | --- |
| Ultra Luxury | 5 | Over $40,000 | 65 |
| High-End Luxury | 4 | $10,000 – $40,000 | 52 |
| Luxury | 3 | $5,000 – $10,000 | 60 |
| Basic Luxury | 2 | $1,500 – $5,000 | 121 |
| Entry Luxury | 1 | $500 – $1,500 | 167 |
| Watches | 0 | Under $500 | 224 |

Country is the brand's country of origin where the site gives one. Founding year and city come from Claude's own knowledge for 146 well-known brands. Every other field starts blank.

### Rank changes from research (2026-11-28)

These brands were moved away from their watch-rankings.com rank because typical new prices clearly sit in another band.

| Brand | Site rank | Moved to | Why |
| --- | --- | --- | --- |
| Patek Philippe | High-End Luxury | Ultra Luxury | Most models retail well above $40,000, and it is widely seen as the top traditional maker |
| H. Moser & Cie | Ultra Luxury | High-End Luxury | Core models retail around $15,000 – $60,000 |
| Sarpaneva | Ultra Luxury | High-End Luxury | Core models retail around $15,000 – $40,000 |
| Christiaan Van der Klaauw | Ultra Luxury | High-End Luxury | Most astronomical models retail between about $15,000 and $40,000 |
| Arnold & Son | Luxury | High-End Luxury | Most models retail between about $15,000 and $80,000 |
| Louis Vuitton | Basic Luxury | Luxury | Most watches retail above $5,000, with high complications from its Geneva workshop |
| Montblanc | Luxury | Basic Luxury | Most watches retail between about $3,000 and $8,000 |
| Bremont | Luxury | Basic Luxury | Most watches retail between about $3,000 and $8,000 |
| Anonimo Firenze | Luxury | Basic Luxury | Most watches retail between about $2,000 and $6,000 |
| Laco | Watches | Entry Luxury | Its German-made automatic pilot watches mostly retail between about $500 and $1,500 |

### Country corrections

| Brand | Site listed | Corrected to | Why |
| --- | --- | --- | --- |
| Haldimann | Germany | Switzerland (Thun) | Workshop is in Thun |
| Sarpaneva | Switzerland | Finland (Helsinki) | Founded and based in Helsinki |
| Emmanuel Bouchet | United Kingdom | Switzerland (Les Bayards) | Workshop is in the Swiss Jura |
| Ateliers deMonaco | Japan | Monaco | Japan reflects its owner, Citizen |
| CVSTOS | Russia | Switzerland (Geneva) | Russia reflects its owner; the brand is Geneva-based |
| Qeelin | France | Hong Kong | France reflects its owner, Kering |

## Status

Version 3 is live (2026-11-28): all earlier Claude-written data was removed and replaced with the 689 brands from watch-rankings.com. The 177 brands in the top three ranks now have researched descriptions, founding years and cities where sources agreed, price ranges, and pros and cons. Research pass 2 added 189 Basic and Entry Luxury brands. 91 small or obscure brands in those ranks are still blank because no reliable information was found. Fake-spotting tips now cover 35 commonly faked brands. Research pass 3 added 78 brands in the Watches rank (147 obscure ones left blank) and fake tips for Apple, Casio, Seiko, Swatch and Daniel Wellington (40 brands in total). Every brand now has a 1–10 popularity score, Claude's estimate from name recognition, search interest, collector demand and resale activity; scores set in Edit brand details override it. New on the home page: a Popularity sort (also available inside each rank), a Rank column, and a Board view of the Ranking sort that shows each rank as a box of brand tiles. Models added (2026-12-20): 130 key watches across 44 brands, from Rolex, Omega, Patek Philippe and Audemars Piguet down to Seiko, Casio, Tissot and Swatch. Each has its year first made, reference number where one applies, the six spec columns and a short history. The best-known models also have pros and cons and fake-spotting points. Generations are filled in for the Submariner, Submariner Date, GMT-Master II, Daytona, Speedmaster, Nautilus and both Royal Oaks. All photo spots are empty and need your own or properly licensed images.

**Built**

- [x] Home list with name, year, country and ranking sorts, search and jump slider
- [x] Ranking sort using the site's six categories, with hearts-then-stars-then-A-to-Z order and other sorts inside each rank
- [x] Drag-and-drop between ranks in Edit mode (tap the handle to pick a rank instead)
- [x] Brand pages with pros and cons, watch table, search, name or year-first-made sort and jump slider
- [x] Fake-spotting pages by era, with photos and per-brand era years
- [x] Watch pages with specs, about, pros and cons, fake-spotting points, genuine-watch photo gallery and generations
- [x] Global search, Edit mode, add and delete everywhere, backup download

**Not yet checked**

- [ ] Photo uploads and drag-and-drop on the live page (tested only with stand-in data so far)

**Open questions**

- Decided 2026-11-28: ranks now use watch-rankings.com's six categories instead of the earlier seven (Consumer through Ultra luxury).
- Photos are added by hand. Starting photos would need to be your own or properly licensed images.

**Ideas for later**

- A wishlist or "owned" marker on watches
- Price history notes per watch
- Side-by-side comparison of two watches
