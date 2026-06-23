# DaDa Taxi - Premium Ride-Hailing App

## Objective
Design and build a comprehensive ride-hailing mobile web app called DaDa Taxi that integrates with Uber API, featuring subscription-based access, multi-language support, and premium gold/black UI design.

## Key Features Implemented

### Design System
- **Colors**: Gold (#D4AF37) for text/accents, Black (#000) for buttons, Dark Gray (#1a1a1a) backgrounds
- **Typography**: Playfair Display (headings), Inter (body)
- **Layout**: Mobile-first, 430px max-width container

### Authentication
- Email/password login
- Google OAuth button (ready for integration)
- Registration with hidden VIP invite code (VIP888)
- VIP888 grants permanent free subscription

### Core Pages
1. **Home**: Ride type selection (Economy/Premium/Truck), pickup/dropoff inputs, region selector
2. **Orders**: Active/Completed/Cancelled tabs, order cards with actions
3. **Messages**: Chat list, real-time messaging modal
4. **Safety**: Live GPS tracking, emergency features, verified driver info
5. **Subscription**: 4 pricing tiers ($1/mo, $2.60/3mo, $5/6mo, $10/yr) with Stripe links
6. **Profile**: User info, Stripe KYC integration, settings menu
7. **Support**: Uber support, live chat, email, FAQ
8. **Privacy Policy**: Complete GDPR-style policy document

### Navigation
- **Left sidebar**: Full menu with all pages
- **Bottom nav**: 5 quick-access items (Home, Orders, Chat, Safety, Profile)

### Integrations
- **Uber API Key**: UeCfAJrsCTVY1uWX-eGTS_VLZoheVnQv (embedded, ready for backend)
- **Stripe Payments**: All 4 subscription links integrated
- **Stripe KYC**: Identity verification flow

### Multi-Language
- English (primary)
- Chinese (Simplified)
- 8 more languages available for translation

### Monetization
- Ad banner placeholders on every page
- Subscription revenue model
- No Uber ads (independent platform)

## Technical Notes
- Single-file HTML/CSS/JS (no build required)
- LocalStorage for session management
- Responsive mobile-first design
- All buttons functional with simulated responses

## Files
- `/dada-taxi/index.html` - Complete app (103KB)
