# Rushi Job Radar

Automated OPT-friendly job tracker dashboard that finds 50+ analyst jobs every 2-3 hours.

## Live Dashboard

**[rushi-job-radar.netlify.app](https://rushi-job-radar.netlify.app)**

## How It Works

1. **Scheduled Task** runs every 2-3 hours via Claude Code Cloud
2. Searches 19+ job platforms and 100+ company career pages
3. Finds 50+ analyst jobs per scan with match scoring
4. Pushes results as JSON to `public/data/` in this repo
5. GitHub push triggers **Netlify auto-deploy** within 60 seconds
6. Dashboard loads all scan data and renders it live

## Features

- **18 job data columns** with full sorting and pagination
- **12 filters**: search, location, OPT status, freshness, source, work type, H-1B wage level, match score, pipeline stage, bookmarked, connection, scan session
- **Application Pipeline Tracker**: Applied > Response > Interview with date tracking
- **Match Scoring**: Best/Strong/Neutral based on skill match, OPT status, freshness, competition
- **Stats Panel**: Real-time counts for applications, responses, interviews, bookmarks
- **Session Log**: View and filter by individual scan sessions
- **Dark Bloomberg-style UI** with Geist font

## Tech Stack

- React + Vite
- Tailwind CSS
- No backend — JSON files + localStorage
- Netlify (auto-deploy on push)

## Local Development

```bash
npm install
npm run dev
```

## Data Format

Scan files are stored in `public/data/scan-YYYY-MM-DD-HHmm.json`. See `SCHEDULED-TASK-PROMPT.md` for the full JSON schema and automation details.

## Modifying

- **Dashboard UI**: Edit files in `src/components/`
- **Match scoring**: Edit `src/utils/matchScore.js`
- **Known sponsors**: Edit `src/utils/constants.js`
- **Scheduled task behavior**: Edit `SCHEDULED-TASK-PROMPT.md`
