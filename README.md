# Screen Archive

A lightweight movie watchlist + review web app built with **Node.js**, **Express**, **Handlebars**, and **SQLite**. Users can create an account, search movies via **TMDB**, save movies to a personal watchlist, and leave short reviews. An admin user can access admin-only routes.

## Features

- Account system (login/register) using Express sessions
- Movie search powered by The Movie Database (TMDB)
- Personal watchlist stored in SQLite
- Add and view reviews
- Admin-only routes (basic role check)

## Tech stack

- Node.js + Express
- express-handlebars (server-side rendering)
- sqlite3
- express-session
- node-fetch

## Getting started

### 1) Install dependencies

```bash
npm install
```

### 2) Configure environment variables

This app expects a TMDB API key.

**Windows (PowerShell):**
```powershell
$env:TMDB_API_KEY = "YOUR_KEY_HERE"
$env:SESSION_SECRET = "change-me"
```

**macOS/Linux (bash/zsh):**
```bash
export TMDB_API_KEY="YOUR_KEY_HERE"
export SESSION_SECRET="change-me"
```

> If `SESSION_SECRET` is not set, the app falls back to a development-only default.

### 3) Start the server

```bash
npm start
```

Open:
- http://localhost:3000

## Database

SQLite is used for users, watchlists, and reviews.

- The database file is created at `db/movies.db`.
- Tables are created automatically on server start (via `db/setup.js`).

### Default admin account

- **username:** `admin`
- **password:** `secret1`

## Project structure

- `server.js` – app entry point
- `routes/` – route handlers (auth/admin/watchlist/reviews)
- `db/setup.js` – SQLite schema + default admin user
- `views/` – Handlebars templates
- `public/` – static assets (CSS, favicon)

## Notes for production hardening (not implemented)

- Hash passwords (bcrypt/argon2)
- Move secrets to `.env` (dotenv) or your hosting provider’s secret manager
- Add CSRF protection, input validation, rate limiting
- Use secure cookies + HTTPS
