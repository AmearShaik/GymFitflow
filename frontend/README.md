# FitFlow Frontend Ecosystem

Tagline: **Your Gym. Your Fitness. Your Flow.**

This directory contains all five FitFlow frontend experiences built with illustrative mock data (no backend APIs or payment processors connected).

## Directory Structure

- `web/` — Next.js (App Router), React, TypeScript, Tailwind CSS, Framer Motion, Recharts, React Hook Form + Zod, Lucide React
  - Public Landing Website (`/`, `/features`, `/pricing`, `/about`, `/contact`)
  - Authentication (`/login`, `/register`)
  - Super Admin Dashboard (`/dashboard/super-admin`)
  - Gym Owner Dashboard (`/dashboard/gym-owner`)
  - Reception Desk Dashboard (`/dashboard/reception`)
- `mobile/member_app/` — Flutter Material 3 dark-theme Member Mobile App UI (30 screens)
- `mobile/trainer_app/` — Flutter Material 3 dark-theme Trainer Mobile App UI (18 screens)

## Running the Web Frontend

```bash
cd frontend/web
npm install
npm run dev
```

## Running the Flutter Apps

```bash
cd frontend/mobile/member_app
flutter pub get
flutter run
```

```bash
cd frontend/mobile/trainer_app
flutter pub get
flutter run
```

