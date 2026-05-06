# MacroTracker

A full-stack macro and calorie tracking web app inspired by MyFitnessPal. Built with React + Vite on the frontend and Express + SQLite on the backend.

---

## Features

- **Dashboard** — Animated calorie progress ring, macro bars (protein/carbs/fat), meal breakdown, and water intake tracker
- **Food Log** — Search 61 seeded foods, adjust serving size with a live macro preview, log to any meal slot, delete entries
- **Goals** — Set calorie, macro, water, and weight targets; live warning when macro calories don't match your calorie goal
- **Weekly Progress** — 7-day bar charts for calories and protein via Recharts, plus average and best-day stats
- **Custom Foods** — Add your own foods to the database from the Food Log page

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18, Vite 5, React Router v6, Recharts, CSS Modules |
| Backend | Node.js, Express, better-sqlite3 |
| Database | SQLite (local file at `server/data/tracker.db`) |
| Fonts | Outfit (display), DM Sans (body) — Google Fonts |

---

## Getting Started

### Prerequisites

- Node.js 20+ (v24 confirmed working)
- npm

### Install

```bash
# Install backend dependencies
npm install

# Install frontend dependencies
npm --prefix client install
```

### Run

```bash
npm run dev
```

This starts both servers concurrently:
- **Backend** → `http://localhost:3001`
- **Frontend** → `http://localhost:5173`

Open `http://localhost:5173` in your browser.

---

## Project Structure

```
MacroTracker/
├── package.json              # Root scripts + backend deps
├── server/
│   ├── index.js              # Express entry point
│   ├── db.js                 # SQLite setup, schema, and seed (61 foods)
│   └── routes/
│       ├── goals.js          # GET/PUT /api/goals
│       ├── foodLog.js        # GET/POST/DELETE /api/food-log/:date
│       ├── foods.js          # GET /api/foods/search, POST /api/foods/custom
│       └── progress.js       # GET /api/progress/weekly
└── client/
    ├── vite.config.js        # Proxies /api → localhost:3001
    └── src/
        ├── api/index.js      # Axios helpers for all endpoints
        ├── components/
        │   ├── Layout.jsx        # Sidebar (desktop) + bottom tabs (mobile)
        │   ├── ProgressRing.jsx  # Animated SVG calorie ring
        │   ├── MacroBar.jsx      # Animated macro progress bar
        │   └── WaterTracker.jsx  # Water intake widget
        └── pages/
            ├── Dashboard.jsx
            ├── FoodLog.jsx
            ├── Goals.jsx
            └── Progress.jsx
```

---

## API Reference

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/api/goals` | Fetch user goals |
| `PUT` | `/api/goals` | Update user goals |
| `GET` | `/api/food-log/:date` | Get log for a date (YYYY-MM-DD) |
| `POST` | `/api/food-log/:date` | Add entry `{food_id, meal, servings}` |
| `DELETE` | `/api/food-log/:date/:id` | Remove a log entry |
| `GET` | `/api/food-log/:date/water` | Get water intake for a date |
| `PUT` | `/api/food-log/:date/water` | Update water intake |
| `GET` | `/api/foods/search?q=` | Search food database |
| `POST` | `/api/foods/custom` | Add a custom food |
| `GET` | `/api/progress/weekly` | Last 7 days of calorie/macro data |

---

## Notes

- **Single-user, no authentication** — all data is stored locally in `server/data/tracker.db`
- **better-sqlite3 v12+** is required for Node 24 compatibility; earlier versions lack prebuilt binaries for Node 24 and will fail to compile on Windows without build tools
- The database is seeded automatically on first launch if empty
