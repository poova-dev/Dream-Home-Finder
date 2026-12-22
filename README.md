# Dream Home Finder — Trichy Real Estate Channel Partner

Official web platform for **Dream Home Finder**, established in **2021** by **AR. Narayanasamy** (`DECE, BCA, MBA`) — Founder & Director, Trichy Main Branch, Tamil Nadu.

## Architecture & Tech Stack
- **Frontend**: HTML5, Tailwind CSS v4, Modular ES6 JavaScript, Vite multi-page build
- **Bilingual**: Full English (`en`) & Tamil (`ta`) switcher with persisted preference (`localStorage`) and `Noto Sans Tamil` typography
- **Backend**: Firebase Authentication, Cloud Firestore (`firestore.rules`), Firebase Storage (`storage.rules`), Cloud Functions (`functions/index.js`), and Cloudinary media upload support
- **Deployment**: Ready for **Cloudflare Pages** (`public/_redirects`) or **Vercel** (`vercel.json`)

## Official Logo
A vector emblem is included at `public/assets/images/logo.svg`. To use a raster official brand logo file, replace or update the logo asset in `public/assets/images/` and reference it in `src/js/components/layout.js`.

## Setup
1. Copy `.env.example` to `.env` and fill in your Firebase Web SDK and optional Cloudinary credentials:
   ```bash
   cp .env.example .env
   ```
2. Install & run locally:
   ```bash
   npm install
   npm run dev
   ```
3. Build for production (`dist/`):
   ```bash
   npm run build
   ```

## Security & Draft Data Policy
- All unconfirmed project listings remain in `draft` status (`isDemo: true`) until verified details are supplied.
- Confidential developer contacts, exact internal coordinates, and private brochures are stored under `projects/{id}/confidential` and `/brochures/` Storage paths, protected by `firestore.rules`, `storage.rules`, and Cloud Functions (`getAuthorizedBrochureUrl`).
# Dream-Home-Finder
