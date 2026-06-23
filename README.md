# 🚕 DaDa Taxi

**Premium Ride-Hailing Service Platform** — Aggregates Uber API with subscription-based access.

## Features

- **Uber API Integration** — Real-time ride booking, price estimates, driver matching
- **Subscription System** — $1/mo, $2.60/3mo, $5/6mo, $10/yr via Stripe
- **Multi-Language** — 20+ languages with real-time translation
- **Voice Input** — Web Speech API + auto-translation
- **Stripe KYC** — Identity verification via Stripe Identity
- **Luxury UI** — Gold & black premium design

## Quick Start

```bash
# Install dependencies
npm install

# Copy & configure environment
cp .env.example .env

# Start server
npm start
```

Open **http://localhost:3000** in your browser.

## API Routes

| Route | Description |
|-------|-------------|
| `/api/auth/*` | Register, login, Google OAuth |
| `/api/uber/*` | Product search, pricing, ride requests |
| `/api/stripe/*` | Subscriptions, payments, KYC verification |
| `/api/translate/*` | Text translation, voice, batch |

## Deploy

[![Deploy on Vercel](https://vercel.com/button)](https://vercel.com/new)
[![Deploy on Railway](https://railway.app/button.svg)](https://railway.app)

## Architecture

```
dada-taxi/
├── index.html          # Frontend SPA
├── server/
│   ├── index.js        # Express server
│   └── routes/
│       ├── auth.js     # Authentication
│       ├── uber.js     # Uber API proxy
│       ├── stripe.js   # Payments & KYC
│       └── translate.js# Translation
└── .env.example        # Config template
```

## Tech Stack

- **Frontend**: HTML/CSS/JS SPA
- **Backend**: Node.js + Express
- **Payments**: Stripe (subscriptions + KYC)
- **API**: Uber v1.2
- **Translation**: LibreTranslate + local fallback
