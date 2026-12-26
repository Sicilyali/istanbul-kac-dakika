# How many minutes is Istanbul?

[Türkçe](README.md)

Maps show distance. This one shows minutes: a 3D, browser-only map of Istanbul built on measured hourly traffic speeds. The interface is in English and Turkish.

![Istanbul redrawn so that distance from Taksim means driving minutes](site/en/cover.jpg)

![The city over one day: it shrinks at night and swells in the evening](gorsel/sehri-buk.gif)

## What it does

- **Isochrones by hour:** how far you get in 15, 30, 45 and 60 minutes, for each hour of the day, and how many people live within half an hour: from Taksim, about 9.9 million at 4 am and 2.7 million at 6 pm (the evening figure is optimistic, see below).
- **Bend the city:** a live cartogram where distance means minutes, not kilometres. The city shrinks at night and swells at rush hour.
- **Car vs. public transport:** door-to-door times over 1,223 bus route directions and 27 rail, metrobus and ferry lines, with up to four rides.
- **When to leave:** the latest departure that typically still arrives on time on nine days out of ten. Late on about 4% of real weekdays across 146 test routes; on the worst route 18% in 2024 and 25% in 2023, which was not used for tuning.
- **What if a bridge closes?** Reroutes the city with up to three of the four Bosphorus crossings closed.
- **Where should I live?** Neighbourhoods that fit your commute limit, for one or two workplaces.
- **Last four weeks and right now:** 2024 cell-level speeds scaled with the city-wide traffic index that is still published. A GitHub Action refreshes the index weekly.

## How it works

| Part | Approach |
|:--|:--|
| Rendering | three.js, custom GLSL; one 3D texture per day type (74 × 92 cells × 24 hours) |
| Driving times | Shortest paths in the browser over the road graph, one speed set per hour |
| Public transport | Round-based search (RAPTOR style) with a walking limit |
| Index to speed | Linear fit on 2022–23, checked on 220 days of 2024: 1.3% mean error for daily, city-wide travel time |
| Population | WorldPop 2025 at 100 m, scaled to official district totals (largest gap before scaling: 15%), attached to the nearest road node |
| Build step | None. Python scripts prepare the data, the site is static files |

## How accurate?

Weekday minutes per 10 km, hour by hour, in three areas from the centre to the whole map, against the [TomTom Traffic Index 2025](https://www.tomtom.com/traffic-index/city/istanbul/): the shape of the day matches (correlation 0.98), but this map is **16–29% shorter between 16:00 and 19:00**, depending on the area compared, and 3–20% shorter over 24 hours. The gap is smallest within 8 km of Taksim and largest over the whole map. At TomTom’s evening speed, about 1.6 million people would live within half an hour of Taksim at 6 pm, not 2.7 million. TomTom does not publish the exact boundary of its city area (`test/tomtom.mjs`). Read in December 2026.

## Limits

- Minutes are estimates and lean optimistic: no junction delay, parking search or turn bans.
- One speed per cell of about 900 × 600 m, both directions together.
- The "last four weeks" and "right now" views are estimates, not measurements; they cannot see a change in a single neighbourhood.
- Bus times have not been checked against real arrivals yet: İETT's archive of completed trips answers only from Turkey. `veri/sefer.py` and `test/otobus-olcum.mjs` run the comparison. No minibuses, no weekend timetable.
- Accident spots count announcements, not risk.

## Run it

```bash
node sun.mjs
```

Then open `http://localhost:8080`. Run `npm test` for the calculation tests; for the page tests run `npm install && npx playwright install chromium`, then `npm run test:sayfa`. Tests are in `test/` and run on GitHub whenever the site changes; data scripts are in `veri/`.

## Sources

Traffic: Istanbul Metropolitan Municipality Open Data, curated by [Mazlum, Y. (2026), Zenodo](https://doi.org/10.5281/zenodo.24531129), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/), averaged by cell and hour. Contains public sector information under the Istanbul Metropolitan Municipality Open Data Licence. Index: [hourly feed](https://github.com/mveyseldelibas/ibb-trafik-indeks), [2015–2024 daily copy](https://www.kaggle.com/datasets/fatihardazengin/istanbul-traffic-index). Accidents: [trafik-nabzi](https://github.com/mveyseldelibas/trafik-nabzi). Buses and timetables: [Metro-Istanbul-General-City-Map](https://github.com/Hero4mohamed/Metro-Istanbul-General-City-Map), iett.istanbul, metro.istanbul. Roads, buildings, coast: © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright) ([ODbL](https://opendatacommons.org/licenses/odbl/); the derived road and building data in `veri-paket.json`, and `nufus.json`, stay under it), [Overture Maps](https://overturemaps.org). Population: [WorldPop](https://www.worldpop.org) R2025A (2025), CC BY 4.0, modified; district totals from TÜİK (Turkish Statistical Institute) 2025, [compiled here](https://www.nufusu.com/il/istanbul-nufusu); district boundaries from [geoBoundaries](https://www.geoboundaries.org), ODbL. Elevation: Terrain Tiles. Snowfall: ERA5, Copernicus Climate Change Service. Idea: [Bangkok, 99 cameras](https://github.com/fournarin/bkk-cctv-dsde) by Narinthon Yangngam; code and calculations written from scratch.

## Licence

Code: [MIT](LICENSE). Data files keep the licences of their sources, listed above.
