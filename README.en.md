# How many minutes is Istanbul?

[Türkçe](README.md)

Maps show distance. This one shows minutes: a 3D, browser-only map of Istanbul built on measured hourly traffic speeds. The interface is in English and Turkish.

![Istanbul redrawn so that distance from Taksim means driving minutes](site/en/cover.jpg)

**Example:** one person works in Levent, the other in Kozyatağı; both drive and want at most 45 minutes each way. Neighbourhoods that suit both, then the route from the one you pick:

![Two workplaces are typed in, neighbourhoods that suit both are ranked, and the route from the chosen one opens on the map](gorsel/example.gif)

**Bend the city:** with minutes as distance, the city shrinks at night and swells in the evening.

![The city over one day: it shrinks at night and swells in the evening](gorsel/bend.gif)

## What it does

- **Where could two of us live?** Each person gets a destination, mode, arrival and departure time, days a week and travel limit. Areas that fit both are ranked by least total travel, shortest longest trip, or balance. If nothing fits, it says which condition to change and by how much.
- **How many hours a year would moving save?** Daily, weekly and yearly travel time, current home against a new place. Places you enter are not stored and never leave the page.
- **Known places:** 801 neighbourhoods in 36 districts, plus 179 squares, piers, malls, parks, museums, stadiums and universities. Type a name or pick from a list. The meeting-point question suggests these places.
- **Isochrones by hour:** how far you get in 15, 30, 45 and 60 minutes, for each hour of the day, and how many people live within half an hour: from Taksim, about 9.8 million at 4 am and 2.0 million at 6 pm.
- **Bend the city:** an animated cartogram where distance means minutes, not kilometres. The city shrinks at night and swells at rush hour.
- **Car vs. public transport:** door-to-door times over 1,223 bus route directions and 27 rail, metrobus and ferry lines, with up to four rides.
- **When to leave:** the latest departure that typically still arrives on time on nine days out of ten. Late on about 4% of real weekdays across 146 test routes; for the worst route and hour 19% in 2024 and 26% in 2023, which was not used for tuning. A real day differs from the average day by under 2 minutes on half of the days and under 6 on nine out of ten, reaching about 13 on the longest trips; this does not include error in the speed measurements themselves. Tested without the TomTom adjustment.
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

Compared with the [TomTom Traffic Index](https://www.tomtom.com/traffic-index/city/istanbul/), evening trips off the motorways came out too fast. One likely reason is that İBB publishes a single average per cell for both directions. Delay on those roads is therefore scaled hour by hour between 06:00 and midnight so that the averages for the centre and for the whole metropolitan area come close to TomTom’s, with separate factors for the area around Taksim and the outer districts (`veri/ayar.mjs`). “Motorway” here means OpenStreetMap’s `motorway` class, so expressways such as the E-5 (D-100) are adjusted; TomTom does not publish its definition.

Weekdays, 2024 (`test/tomtom.mjs`):

| Minutes per 10 km | TomTom | Before | After |
|:--|--:|--:|--:|
| Whole area, 18:00 (fitted) | 27.2 | 23.8 | 26.9 |
| City centre, 08:00 (fitted) | 24.2 | 23.7 | 24.2 |
| City centre, 18:00 (fitted) | 31.3 | 27.7 | 31.7 |
| Centre, off motorways, 18:00 | 31.4 | 28.0 | 32.1 |
| Whole area, off motorways, 18:00 | 29.9 | 24.6 | 28.3 |
| Motorways, 18:00 (not adjusted) | 16.0 | 18.5 | 19.0 |

Measured on pairs of neighbourhoods that were not used in the fit; the figures by road type were not used either. Most roads are shared and the source is the same, so this is a consistency check rather than independent validation. In the centre the average hourly error fell from 7% to 3%. What remains: the map is 6–16% too slow in the centre at night, 4–13% on weekend mornings and 10–21% on motorways in rush hour. The centre is taken as 8 km around Taksim; between 5 and 10 km the error is 3–7%. Ramadan and the snowstorm use the weekday factors, 8 March the Friday ones and the lockdown the weekend ones; these could not be checked. Neighbourhoods could not be checked. TomTom’s hourly values are for 2025, converted to 2024 with its own yearly change. Read in December 2026.

## Limits

- Minutes are estimates: no parking search, turn bans or side streets, so door to door may take longer.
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

Traffic: Istanbul Metropolitan Municipality Open Data, curated by [Mazlum, Y. (2026), Zenodo](https://doi.org/10.5281/zenodo.24531129), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/), averaged by cell and hour. Contains public sector information under the Istanbul Metropolitan Municipality Open Data Licence. Index: [hourly feed](https://github.com/mveyseldelibas/ibb-trafik-indeks), [2015–2024 daily copy](https://www.kaggle.com/datasets/fatihardazengin/istanbul-traffic-index). Accidents: [trafik-nabzi](https://github.com/mveyseldelibas/trafik-nabzi). Buses and timetables: [Metro-Istanbul-General-City-Map](https://github.com/Hero4mohamed/Metro-Istanbul-General-City-Map), iett.istanbul, metro.istanbul. Roads, buildings, coast: © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright) ([ODbL](https://opendatacommons.org/licenses/odbl/); the derived road and building data in `yol-paket.json`, `bina-paket.json`, and `nufus.json`, stay under it), [Overture Maps](https://overturemaps.org). Population: [WorldPop](https://www.worldpop.org) R2025A (2025), CC BY 4.0, modified; district totals from TÜİK (Turkish Statistical Institute) 2025, [compiled here](https://www.nufusu.com/il/istanbul-nufusu); district boundaries from [geoBoundaries](https://www.geoboundaries.org), ODbL. Elevation: Terrain Tiles. Snowfall: ERA5, Copernicus Climate Change Service. Travel-time adjustment and comparison: [TomTom Traffic Index](https://www.tomtom.com/traffic-index/city/istanbul/), © TomTom International BV, read in December 2026; [non-commercial use only](https://www.tomtom.com/traffic-index/press/), with attribution. TomTom is not affiliated with this project. Idea: [Bangkok, 99 cameras](https://github.com/fournarin/bkk-cctv-dsde) by Narinthon Yangngam; code and calculations written from scratch.

## Licence

Code: [MIT](LICENSE). Figures and images taken from or computed with the TomTom Traffic Index are not covered by MIT and must not be used commercially without TomTom’s permission; [NOTICE](NOTICE) lists the files and the steps to run the map without them. No separate written permission has been obtained for publishing the adapted figures. Data files keep the licences of their sources, listed above.
