# Valera — Real Estate Asset Management & Wealth Creation

Institutional real estate underwriting, geospatial asset discovery, ROI & bank EMI modeling, Sector 150 Sports City intelligence, and Lead CRM platform built with **Next.js 15**, **React 19**, **Tailwind CSS v4**, **Leaflet**, and **SQLite (`node:sqlite`)**.

## Key Features
- **Live Map & Deal Room (`/explore`)**: Interactive Leaflet Dark / Satellite / Street Atlas map with filtered corridors, ticket-size filters, Smart Budget Allocator, and 3-way Comparison Matrix.
- **Sector 150 Sports City Hub (`/sector-150`)**: Complete directory of 16 UP-RERA verified Sector 150 projects across Tata, Godrej, ATS, ACE, Prateek, Eldeco, Samridhi, Mahagun & Max, with 2019–2026 appreciation history and 2030 forecasts.
- **Project Deal Rooms (`/properties/[slug]`)**: 2D Floor Layouts, 3D Unit Cutaways, 3D Project Masterplan views, interactive ticket-size matrix, Valera Alpha Score, and live ROI/EMI simulator sync.
- **ROI & Bank EMI Lab (`/roi`)**: Compounding wealth engine (Conservative / Base / Bull scenarios, UP 7% Stamp Duty, Nifty 50 & FD benchmarks) + SBI/PNB/Kotak/HDFC/ICICI/Axis EMI comparison.
- **Investor Portfolio (`/portfolio`)**: Track active holdings, edit holding horizons, manage watchlist, and view 5-year blended wealth trajectory.
- **Lead Capture & Admin CRM (`/advisor`, `/admin`)**: Detailed inquiry capture with automatic intent scoring, CSV export, status pipeline management, and internal advisor notes.

## Quick Start

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser. The SQLite database (`data/valera.db`) is initialized and seeded automatically on first request.

## Demo Credentials
- **Investor Portal (`/portfolio` or `/auth`)**: `investor@valera.in` / `Valera@2026`
- **Admin CRM (`/admin`)**: `admin@valera.in` / `ValeraAdmin@2026`
