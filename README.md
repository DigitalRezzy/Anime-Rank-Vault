# Anime Rank Vault

A personal web application for ranking and grading anime and TV shows using weighted criteria or exact decimal scores.

## Features

- **Live Metadata & Cover Art:** Search anime titles and pull official cover art via the AniList GraphQL API.
- **Flexible Scoring (0–10):** Rate shows across Story (35%), Enjoyment (30%), Visuals (20%), and Soundtrack (15%), or enter an exact score override (e.g., `9.55`, `6.125`, `9.991`).
- **S–F Grading System:** Automatically assigns **S, A, B, C, D, or F** grade badges and sorts titles by rank (`#1` downward).
- **Search & Grade Filtering:** Filter your ranked list in real time by title or grade.
- **Persistent Storage:** Saves all rankings automatically in the browser using `localStorage`.

## Project Structure

- `index.html` — Page layout, ranking grid, and add/rate modal
- `style.css` — Dark-mode styling, card layout, and grade badges
- `api.js` — AniList API search and cover art selection
- `app.js` — Weighted scoring math, S–F grading, sorting, filtering, and `localStorage` persistence

## Getting Started

1. Clone or download this repository.
2. Open the folder in VS Code and run a local server (e.g., **Live Server** or `python -m http.server 8000`).
3. Open `http://localhost:8000` in your browser and click **+ Add Title** to begin.
