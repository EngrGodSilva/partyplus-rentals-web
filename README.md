# PartyPlus Rentals — Benin City Event Equipment & Dispatch Platform

Official web platform, booking estimator, and embedded **Ehi** Botpress Webchat assistant for **PartyPlus Rentals** (Aduwawa, Benin City, Edo State), coordinated by **Mr. Ehi Osayande** and driver **Musa**.

## Core Features
- **Equipment Showcase & Verified Count Protocol:** Mobile-first catalog for Chairs (sash-free champagne-gold Chiavari & washed plastic), Heavy-Duty Canopies, Event Tables, and Soundproof Generators across Benin City service zones, complete with delivery and return inspection checklists.
- **Unified Botpress Assistant ("Ehi"):** Embedded Botpress Webchat v3.7 (`clientId: e6986a68-ff06-45b0-b8be-06aedcfc509b`, toggle trigger `#ask-ehi-chat-trigger`) supporting Mr. Ehi Osayande and driver Musa.
- **Supabase Cloud Sync & Booking Tracking:** Cloud-synced `bookings` persistence with `PP-XXXXXXXX` live customer tracking and an automatic browser backup fallback when cloud environment variables are unavailable.
- **Executive Telegram Dispatch Alerts:** HTML-formatted booking briefs forwarded via `/api/enquiries/telegram` with one-tap WhatsApp client reply links.
- **WordPress & Standalone Deep Links:** Supports direct links (`/?page=packages`, `/?action=enquire`, `/?track=PP-XXXXXXXX`, `/rentals`, `/packages`, `#packages-estimator`) and clean iframe embedding alongside `/public/` media assets.
- **PIN-Protected Owner Operations Dashboard:** Live enquiry filtering, Naira (₦) quoting, driver Musa dispatch notes, Verified Count tracking, and CSV export.
