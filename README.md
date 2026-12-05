# Oireachtas Vote

Interactive voting dashboard for TDs in Dáil Éireann and senators in Seanad Éireann, built as a static React + Vite app and deployed to GitHub Pages.

Live site: [https://robmcelhinney.github.io/OireachtasVote/](https://robmcelhinney.github.io/OireachtasVote/)

## What It Does

- Browse current and historic Dáil sessions.
- On mobile, open the navigation menu using the grid icon in the header.
- Filter and sort voting records by member, party, constituency and participation. Filters are collapsed by default and show the number of active filters.
- Identify members who held the Ceann Comhairle or Cathaoirleach role and see eligible vote counts. Dáil chair participation is shown as N/A because those snapshots do not account for chairing periods.
- Browse current and historic Seanad voting records (22nd–26th Seanads where data is available) by senator, party and panel.
- Review snapshot dates and recorded data-quality issues on voting-record pages. The Data information page explains participation, checks and limitations.
- Switch between `Input` and `Slider` range filtering for `Percent` and `Votes`.
- Explore the 34th and 33rd Dáil constituencies on the voting participation map, ranked by average TD participation (excluding the Ceann Comhairle). The current Dáil is selected by default. Hover or focus on a constituency to preview its TDs, or select it for their records. Seanad panels, universities and nominations are not geographic constituencies; explore their participation ranking and senators instead.

## Data Source

Data is collected from the official Oireachtas Open Data API:

- [https://data.oireachtas.ie/](https://data.oireachtas.ie/)

The Python scripts generate static JSON used by the frontend, so no backend database is required.

Participation is the share of available recorded divisions in which a member voted, including recorded abstentions. It is not a measure of attendance or other parliamentary work. Missing votes in older records do not necessarily indicate absence.

Seanad snapshots exclude divisions with incomplete or inconsistent voter records and report excluded divisions, incomplete member fields and duplicate voter records. Dáil snapshots do not currently include these checks. For the Seanad, the recorded Cathaoirleach's term is excluded from eligible votes unless they cast a recorded vote; temporary chairs cannot be identified from the data.

### Constituency boundaries

The 34th Dáil map uses [Tailte Éireann's 2023 constituency boundaries](https://www.arcgis.com/home/item.html?id=a37ad6a3a6ff47e4a5a0ff313b418448), corresponding to the Electoral (Amendment) Act 2023 and used from the 2024 general election. © Tailte Éireann, licensed under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). The source geometry has been generalised to a 30-metre tolerance, projected to SVG, and shown with an enlarged Dublin detail; these adaptations are for visual reference only, not legal boundary determination. Offshore islands and small details may be simplified. The legacy 33rd Dáil map is a separate historical dataset and must not be used for current boundaries.

The empty Northern Ireland outline uses [geoBoundaries' simplified 2021 GBR ADM1 data](https://www.geoboundaries.org/api/current/gbOpen/GBR/ADM1/), sourced from Eurostat, licensed under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). It is projected and scaled to match the Dáil map. Regenerate it with `python3 python/convert_northern_ireland.py` (requires `pyproj`).

To regenerate the 34th Dáil geometry, run `python3 python/convert_constituencies_34.py` with network access. The script queries the Tailte Éireann feature service and writes `src/constituencies/34.json`.

## Tech Stack

- React 19 and React Router 7
- Material UI 9 and Emotion
- Vite 8
- GitHub Pages (static deploy)

## Project Structure

- `src/info.json`, `src/members.json`: current Dáil snapshot used by the homepage.
- `src/data/*info.json`, `src/data/*members.json`: historical Dáil session data.
- `src/seanad/info.json`, `src/seanad/members.json`: current Seanad snapshot.
- `src/seanad/history/`: available historical Seanad snapshots.
- `src/constituencies/33.json`, `src/constituencies/34.json`: historical and current constituency SVG paths.
- `python/OireachtasVoting.py`: current-session data builder.
- `python/OireachtasSeanad.py`: current Seanad data builder.
- `python/OireachtasVotingHistory.py`: historical Dáil data builder.

## Getting Started

Node.js 20.19.x or 22.12+ is required. Python 3 is only needed to regenerate data or boundaries.

```bash
git clone git@github.com:robmcelhinney/OireachtasVote.git
cd OireachtasVote
npm install
```

## Development

Run the app locally with Vite:

```bash
npm run dev
```

## Build And Preview

```bash
npm run build
npm run preview
```

## Deploy (GitHub Pages)

```bash
npm run deploy
```

This runs `predeploy` (`npm run build`) and publishes `dist/` to GitHub Pages.

## Refreshing The Data

Generate JSON from the Oireachtas API from the repository root. The Dáil scripts require the Python `requests` package; the Seanad script uses the standard library.

```bash
python3 -m pip install requests
```

Refresh the current Dáil and Seanad snapshots:

```bash
python3 python/OireachtasVoting.py
python3 python/OireachtasSeanad.py
```

To refresh historical Dáil snapshots:

```bash
python3 python/OireachtasVotingHistory.py
```

To refresh historic Seanad snapshots, run `python3 python/OireachtasSeanad.py --history`, or use `--term 26` for a single term. The command reports terms without usable voting data as unavailable.

Then run a fresh build:

```bash
npm run build
```

## Notes

- This project is static-first by design: fast to host, simple to maintain, no runtime server dependency.
- If you update generated JSON, commit those files so the deployed site reflects the latest dataset.
