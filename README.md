# Miss Ona Cooking Services

Private home cooking, personal chef services, and bespoke event catering website for **Miss Ona Cooking Services**.

## Features

- **Showcase Pages**: Home, About Miss Ona, Services (Home Cooking & Event Catering), Categorized Menu (`GH₵` sample pricing), Gallery with Lightbox, Events Planner, Contact & Booking, and Customer Profile.
- **Responsive Navigation**: Desktop 3-zone top navigation and a fixed 5-tab Mobile Bottom Navigation bar (`Home`, `Services`, elevated `Book Now`, `Gallery`, `Profile`) with safe-area inset support.
- **Administrator Studio**: Accessible via the footer (`Administrator Studio`) to manage menu items, update chef credentials/biography, curate gallery entries, and track bookings.
- **Dual Hosting Support**: Runs with Express + JSON persistence (`server.ts`) on Node.js hosts, and uses browser `localStorage` when hosted statically on GitHub Pages.

## Local Development

```bash
npm install
npm run dev
```

Open `http://localhost:3000`.

## Deploying to GitHub Pages

1. Push this repository to GitHub with `main` as the deployment branch.
2. In the repository, open **Settings → Pages** and set **Build and deployment → Source** to **GitHub Actions**.
3. Push to `main` (or manually run the **Deploy to GitHub Pages** workflow under **Actions**). The workflow installs the locked dependencies, builds the static site, and publishes it.

GitHub Pages hosts only the frontend. Accounts, bookings, and Administrator Studio edits in this static version are stored in the individual visitor's browser; they are not sent to Miss Ona, shared across visitors, or backed up. Do not use the Pages deployment to collect real customer data. For shared bookings and persistent administration, deploy the Node.js server instead.

## Full-Stack Node.js Production Build

```bash
npm run build
npm start
```
