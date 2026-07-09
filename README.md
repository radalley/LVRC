# Lakeview Run Club (LVRC)

A responsive static website for Lakeview Run Club, a free community run club in Chicago's Lakeview neighborhood. I built this for a friend to give the club a polished home for weekly run information, community updates, event discovery, photos, merch interest, and contact details.

Live site: https://lakeview-run-club.vercel.app

## What It Includes

- Multi-page static website covering Home, About, Schedule, Events, Gallery, News, Merch, and Contact.
- Chicago flag-inspired visual system with shared buttons, cards, status badges, responsive grids, and mobile navigation.
- Weekly run schedule and Tuesday route map using Leaflet, OpenStreetMap tiles, and Strava-derived GPX coordinate data.
- Event tracker for races and volunteer opportunities in the Chicagoland area, including a rolling six-month event window, source priority board, status labels, and search/type filters.
- Gallery and merch pages designed as launch-ready placeholders that can be connected to real photo hosting and storefront tooling later.

## Event Tracker

The Events page is designed as a lightweight discovery workflow:

- `assets/events-data.js` stores event candidates, verified listings, volunteer opportunities, source priorities, and coverage rules.
- `assets/main.js` filters events to the next six months at runtime and powers event search, type filters, status filters, and source-board rendering.
- Source strategy prioritizes Chicagoland race and volunteer listings while excluding Wisconsin, Indiana, virtual-only, and far-away events by default.

Current source categories include:

- Primary race discovery: All Community Events, Running in the USA, Bank of America Chicago Distance Series.
- Registration and verification: RunSignup, Race Roster, CARA, official event pages.
- Volunteer discovery: Chicago Park District, VolunteerMatch, Chicago Cares, Forest Preserves of Cook County, Friends of the Parks.

## Tech Stack

- HTML
- CSS
- JavaScript
- Leaflet
- OpenStreetMap
- Vercel

No framework or build step is required for the current version. The site can be opened directly from `index.html` or deployed as a static site.

## Project Structure

```text
.
├── index.html
├── about.html
├── schedule.html
├── events.html
├── gallery.html
├── blog.html
├── merch.html
├── contact.html
└── assets/
    ├── style.css
    ├── main.js
    ├── events-data.js
    ├── route-tuesday.js
    └── gallery/
```

## Local Development

Because this is a static site, you can run it with any local static server:

```bash
python -m http.server 8787
```

Then visit:

```text
http://127.0.0.1:8787
```

You can also open `index.html` directly in a browser, though the hosted/static-server path is closer to production behavior.

## Roadmap

- Migrate repeated HTML into Astro components.
- Automate event source ingestion with a scheduled Vercel function or Astro endpoint.
- Add a reviewed event publishing workflow so scraped/imported listings do not go live until confirmed.
- Connect the gallery to real photo storage.
- Add real contact, merch notification, and optional membership/signup flows if the club wants them.

## Security Notes

This repo intentionally excludes local deployment metadata, credentials, and environment files. The Vercel project link in `.vercel/` is local-only and ignored by Git.
