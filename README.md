# Telecom Data Growth & Churn Risk Analysis

This is a small static React app (Vite) that generates synthetic telecom usage data, analyzes per-customer usage trends (growth/decline), computes a simple churn-risk score, visualizes results, and suggests simple retention/upsell actions.

## What I set up
- Vite + React app at `telecom-analytics`
- Simple in-browser synthetic data generator, analysis and Plotly charts
- `netlify.toml` for easy Netlify deploy

## Run locally

1. Install dependencies

```bash
cd telecom-analytics
npm install
```

2. Run dev server

```bash
npm run dev
```

Open http://localhost:5173 in your browser.

3. Build for production

```bash
npm run build
```

## Deploy to Netlify

1. Create a new GitHub repository (or use an existing one). Example repo name: `telecom-analytics`.
2. Push this folder to GitHub (examples below).
3. In Netlify, choose "New site from Git" → connect your GitHub account → select the repo → set build command `npm run build` and publish directory `dist` → Deploy.

Alternatively, you can drag-and-drop the `dist` folder onto Netlify's deploy UI.

## Push to GitHub (example commands)

```bash
cd telecom-analytics
git init
git add .
git commit -m "Initial commit"
# create repo on GitHub named telecom-analytics (via web) or use GitHub CLI
# replace USERNAME below with your GitHub username
git remote add origin https://github.com/Gagan6398/telecom-analytics.git
git branch -M main
git push -u origin main
```

## Notes and next steps
- I generated synthetic data client-side; replace with your real CSV/DB as needed.
- If you want, I can help create a GitHub repo (requires your authorization/token) and connect Netlify automatically.
