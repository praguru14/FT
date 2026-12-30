# Personal Finance Tracker — Frontend

Angular 19 frontend for a personal finance tracking dashboard. This repository contains the frontend source, not the API implementation.

## Stack

- Angular 19.2 and TypeScript
- npm
- Angular CLI

## Access

The application opens directly with no authentication. The backend is intentionally public; anyone who can reach it can read and modify ledger data. Do not put credentials or access tokens in this public frontend.

## Local development

    npm ci
    npm start

Open the development server URL shown by Angular (typically http://localhost:4200).

A backend is required for API-backed functionality. Review `proxy.conf.json` and the application configuration before connecting to a local or remote API. Use test data; do not commit personal financial records or credentials.

## Build and test

    npm run build
    npm test

## Layout

- `src/` — frontend source
- `public/` — static assets
- `proxy.conf.json` — development proxy configuration

The current frontend is the preferred starting point for continued finance tracker development. Older frontend experiments and generated deployment repositories are retained separately until their differences have been reviewed.

[Existing deployment](https://ft-snowy.vercel.app) (availability not revalidated).
