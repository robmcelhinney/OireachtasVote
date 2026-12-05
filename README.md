# Oireachtas Vote

Interactive voting dashboard for TDs in Dáil Éireann and senators in Seanad Éireann, built as a static React + Vite app and deployed to GitHub Pages.

Live site: [https://robmcelhinney.github.io/OireachtasVote/](https://robmcelhinney.github.io/OireachtasVote/)

## What It Does

- Browse current and historic Dail sessions.
- Filter and sort TD voting records in a modern data table.
- Identify members who held the Ceann Comhairle or Cathaoirleach role, and see eligible vote counts for members with fewer available votes.
- Browse current and historic Seanad voting records (22nd–26th Seanads where data is available) by senator, party and panel. Participation is the share of recorded votes taken during a senator's membership, not a measure of attendance or other parliamentary work. Historic divisions with incomplete or inconsistent voter records are excluded and counted on the session page.
- Review snapshot dates and any recorded data-quality issues on voting-record pages. The Data information page explains participation, checks and limitations.
- Switch between `Input` and `Slider` range filtering for `Percent` and `Votes`.
- Explore the 33rd Dáil's constituencies on the voting participation map, ranked by average TD participation (excluding the Ceann Comhairle). Hover or focus on a constituency to preview its TDs, or select it for their records. Seanad panels, universities and nominations are not geographic constituencies; explore their participation ranking and senators instead.

## Data Source

Data is collected from the official Oireachtas Open Data API:

- [https://data.oireachtas.ie/](https://data.oireachtas.ie/)

The Python scripts generate static JSON used by the frontend, so no backend database is required.

## Tech Stack

- React
- React Router
- Vite
- GitHub Pages (static deploy)

## Project Structure

- `src/info.json`, `src/members.json`: current Dail snapshot used by the homepage.
- `src/data/*info.json`, `src/data/*members.json`: historical Dail session data.
- `src/seanad/info.json`, `src/seanad/members.json`: current Seanad snapshot.
- `src/seanad/history/`: available historical Seanad snapshots.
- `src/constituencies/33.json`: constituency SVG paths (includes Dublin detail map geometry).
- `python/OireachtasVoting.py`: current-session data builder.
- `python/OireachtasSeanad.py`: current Seanad data builder.
- `python/OireachtasVotingHistory.py`: historical data builder.

## Getting Started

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

Generate/update JSON from the Oireachtas API:

```bash
python3 python/OireachtasVoting.py
python3 python/OireachtasSeanad.py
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
