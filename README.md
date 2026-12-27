# Dinflow

**Build better days.** A personal-first life tracker covering gym, movement, Indian high-protein meals, development habits and money.

## Current MVP (v0.1)

- **Today:** daily check-ins, completion progress and contribution-style heatmaps
- **Gym:** six-day Push–Pull–Legs rotation, exercise lists and recovery day
- **Move:** manually entered step counts and running distance
- **Food:** Indian vegetarian/non-vegetarian recipes, kitchen-ingredient matching and a simple weekly meal rotation
- **Dev:** manual LeetCode/GitHub daily check-ins and a streak heatmap
- **Money:** monthly income, 50/30/20 reference budget and recurring expense calculator
- **Profile:** personal fitness goals and data backup import/export
- **PWA:** app manifest and offline cache service worker

## Try it

Visit the GitHub Pages URL after enabling Pages in repository Settings:

https://syntaxXayush.github.io/dinflow/

GitHub **Settings → Pages → Build and deployment → Deploy from a branch → main → /(root) → Save**.

Open that link in iPhone Safari and choose **Share → Add to Home Screen**.

For local development, clone the repository and run a static HTTP server in the project folder:

```bash
python -m http.server 5173
```

Then visit http://localhost:5173.

## Important limitations

This is an early, plain HTML/CSS/JavaScript MVP, **not** a completed production app.

- Data stays in the browser's `localStorage`; there are no user accounts or cross-device synchronization. Export backups regularly.
- AI assistant, push notifications, automatic Apple Health step sync, live financial-market agent and 3D exercise animations are **not implemented**.
- LeetCode and GitHub streak check-ins are manual; GitHub integrations are not yet used inside the app.
- Food protein estimates are illustrative, not nutritional or medical prescriptions.
- 50/30/20 is a budgeting guideline, **not** an investment recommendation.

## Roadmap

1. Improve responsive UI, onboarding and accessibility.
2. Introduce tested TypeScript components and durable structured storage.
3. Add a server-side AI cooking assistant without exposing API keys in browser code.
4. Add safe, opt-in notifications and reliable reminder scheduling.
5. Add curated exercise demos and, if a native iOS version is built, HealthKit integration.
6. Add optional accounts and end-to-end protected sync without weakening the personal-first privacy model.
