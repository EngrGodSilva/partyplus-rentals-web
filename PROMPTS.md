# PartyPlus Rentals — Build & Refinement Prompts

This document compiles the chronological prompts used during this session to design, build, and refine the **PartyPlus Rentals** website and connected **Owner Operations Dashboard**. Casual messages, retry prompts, and sensitive credentials (such as live API tokens) have been omitted or redacted.

---

## Prompt 1: Initial Website Build

> Build a responsive, editorial-grade, single-page business website for "PartyPlus Rentals", an event equipment rental company located in Aduwawa, Benin City, Edo State, Nigeria, owned and managed by Mr. Ehi Osayande.
>
> BRAND IDENTITY & VISUAL DIRECTION:
> - Color Palette: Deep Royal Emerald (#0B3B2E) as the primary dark tone, Warm Ivory / Cream (#FAF7F2) as the clean background surface, Champagne Gold (#C8963E) for accents and primary CTAs, Charcoal Slate (#1E2421) for body typography, and Soft Sage Tint (#EBF2EE) for subtle cards and highlights.
> - Typography: Use 'Playfair Display' (or 'Cormorant Garamond') for refined serif headings and 'Plus Jakarta Sans' (or 'Inter') for clean, readable body copy and UI controls.
> - Tone & Positioning: Trustworthy, punctual, upscale yet accessible local Benin City event rental specialists serving weddings, birthdays, burials, church programmes, and corporate events across Benin City (including Aduwawa, GRA, Ugbowo, Sapele Road, Airport Road, and Ikpoba Hill).
>
> UPLOADED MEDIA ASSETS (USE THESE EXACT ATTACHED FILES):
> - Hero Video: hero-video.mp4 (autoplaying, muted, looped background video with hero-poster.jpg as the fallback poster image and subtle dark emerald gradient overlay so headline text stays crisp and legible).
> - Hero Fallback / Poster Image: hero-poster.jpg
> - Service Card 1 Image: service-chairs.jpg
> - Service Card 2 Image: service-canopies-tables.jpg
> - Service Card 3 Image: service-generator.jpg
>
> PAGE STRUCTURE & SECTIONS:
>
> 1. STICKY NAVIGATION BAR:
> - Left: "PartyPlus Rentals" logo lockup with a subtle gold emblem…
>
> *(Note: Remainder of this initial prompt was compacted in earlier session history; included the Hero, Services, How It Works, About / Service Areas, Enquiry Form, FAQ, Footer, and Botpress Webchat placeholder specifications.)*

---

## Prompt 2: Interactive Equipment Estimator & Operational Upgrades

> Update the existing PartyPlus Rentals website—preserving all current branding (Deep Royal Emerald #0B3B2E, Warm Ivory #FAF7F2, Champagne Gold #C8963E), layout, and uploaded media assets (hero-video.mp4, hero-poster.jpg, service-chairs.jpg, service-canopies-tables.jpg, service-generator.jpg)—by adding the following four operational features:
>
> 1. INTERACTIVE EVENT PACKAGE & EQUIPMENT ESTIMATOR:
> - Add a clean, interactive "Event Equipment Estimator" section right below the 3 Service Cards.
> - Allow users to select their Event Type (Wedding Reception, Burial / Thanksgiving, Church Programme, Birthday / Private Party, Corporate Event) and adjust a Guest Count slider or preset buttons (50, 100, 250, 500, 1,000+ guests).
> - Automatically calculate and display recommended quantities of Banquet Chairs, Heavy-Duty Canopies, Event Tables, and Soundproof Generator capacity (do NOT display fixed automated prices—keep pricing quote-based).
> - Include a "Load Estimate into Enquiry Form" CTA button that automatically populates those recommended items and quantities into the PartyPlus Rentals Enquiry Form.
>
> 2. ONE-TAP TELEGRAM ENQUIRY HAND-OFF (ON FORM CONFIRMATION):
> - Update the Enquiry Form confirmation card so that after a user submits their booking enquiry, alongside the existing confirmation message (stating that Mr. Ehi Osayande coordinates delivery schedules directly with driver Musa without automated time promises), it displays:
>   - A "Send Summary via Telegram to Mr. Ehi" button (using a clean `https://t.me/share/url?...` or `tg://msg?text=...` deep link…
>
> *(Note: Remainder of this prompt was compacted in earlier session history; included Copy Enquiry Summary, Urgent 48-Hour Priority Flag, and the Benin City Neighborhood & Venue Setup Guide.)*

---

## Prompt 3: PIN-Protected Owner & Dispatch Dashboard

> Add a clean, PIN-protected "Owner & Dispatch Dashboard" accessible via a subtle "Owner Portal" link in the footer (default demo PIN: 2026, clearly noted on the login modal for demo review) that shares live data with the website's Enquiry Form.
>
> DASHBOARD FEATURES FOR MR. EHI OSAYANDE & DRIVER MUSA:
> 1. Top KPI Summary Cards:
>    - Total Enquiries, Pending Quotes, Confirmed Bookings, and Urgent (Next-Day) Requests.
> 2. Live Enquiries & Dispatch Table (synced with all submissions from the homepage Enquiry Form, pre-populated with 3 realistic Benin City sample records in Aduwawa, GRA, and Ugbowo):
>    - Columns: Customer Name & Phone, Event Date, Benin City Area, Equipment Requested, Status badge (New Enquiry / Quoted / Confirmed with Musa / Completed), and Assigned Dispatch Notes.
> 3. Dispatch Coordination Drawer / Modal (Enforcing the Delivery Rule):
>    - Allows Mr. Ehi Osayande to update order status, enter a custom quote amount (₦), and log manual delivery schedule notes after confirming with dispatch driver Musa (no automated time promises).
> 4. Inventory Availability Tracker:
>    - Quick stock overview for Banquet Chairs, Chiavari Chairs, Heavy-Duty Canopies, Event Tables, and Soundproof Generators so Mr. Ehi can check stock at a glance before approving orders.
> 5. One-Click CSV Export:
>    - Export all enquiries and dispatch schedules to a downloadable CSV file for Mr. Ehi's records.

---

## Prompt 4: Multi-Page Navigation & De-Cluttering Upgrade

> Update the existing PartyPlus Rentals website AND its connected Owner Dashboard—keeping the brand name strictly as "PartyPlus Rentals" (owned and managed by Mr. Ehi Osayande in Aduwawa, Benin City, Edo State, Nigeria), preserving all uploaded media assets (hero-poster.jpg, hero-video.mp4, service-chairs.jpg, service-canopies-tables.jpg, service-generator.jpg), and keeping all core operational features (Equipment Estimator, Built-in Enquiry Form, One-Tap Telegram Hand-Off, Urgent 48-Hour Priority Flag, Benin City Neighborhood Guide, FAQ Accordion, and Silva Botpress Webchat placeholder)—with the following strict architectural, de-cluttering, color balance, and brand animation upgrades:
>
> 1. CLEAN SEPARATE PAGES (MULTI-PAGE NAVIGATION — DO NOT PUT EVERYTHING ON ONE LONG PAGE):
> - Convert the website from a long single-page layout into clean, separate views/pages switched smoothly via the top navigation bar (and mobile menu) so each button opens its OWN distinct, focused page:
>   - Home
>   - Browse Rentals
>   - How It Works
>   - Packages
>   - About
>   - FAQ
> - Home Page Design (Clean & Uncluttered): Must remain minimal and breathable—feature ONLY a big editorial headline, short concise intro text, primary CTA buttons ("Enquire / Book Now" and "Browse Rentals"), and one clean hero media frame (using hero-poster.jpg / hero-video.mp4 without dark overlays). Do NOT stack other sections onto the Home page.
> - Dedicated Page Contents:
>   - Browse Rentals Page: The 3 Rental Service cards (service-chairs.jpg, service-canopies-tables.jpg, service-generator.jpg)…
>
> *(Note: Remainder of this prompt was compacted in earlier session history; included dedicated page layouts, smooth page transitions, Owner Dashboard streamlining, and single-use mention constraints.)*

---

## Prompt 5: Owner Dashboard Header Title Update

> use "OWNER OPERATIONS DASHBOARD" instead
>
> *(Applied to the Owner Operations Dashboard header title label.)*

---

## Prompt 6: Restore Darker Palette & Landing Page Composition

> i need the darker colours again like it was used before. my landing page should carry all the images with the details of rental as it was before while the hero video and image should be used like it was before with the animations:
> BRAND IDENTITY & VISUAL DIRECTION:
> Color Palette: Deep Royal Emerald (#0B3B2E) as the primary dark tone, Warm Ivory / Cream (#FAF7F2) as the clean background surface, Champagne Gold (#C8963E) for accents and primary CTAs, Charcoal Slate (#1E2421) for body typography, and Soft Sage Tint (#EBF2EE) for subtle cards and highlights.
> Typography: Use 'Playfair Display' (or 'Cormorant Garamond') for refined serif headings and 'Plus Jakarta Sans' (or 'Inter') for clean, readable body copy and UI controls.
> Tone & Positioning: Trustworthy, punctual, upscale yet accessible local Benin City event rental specialists serving weddings, birthdays, burials, church programmes, and corporate events across Benin City (including Aduwawa, GRA, Ugbowo, Sapele Road, Airport Road, and Ikpoba Hill).

---

## Prompt 7: Hide Admin Login PIN for Security

> also i dont want the pin "2026" to be on display in the admin dashboard login page for security reasons

---

## Prompt 8: Update Chair Service Image

> you used the wrong chair image. update with the above image
>
> *(Submitted with attached `service-chairs.jpg`.)*

---

## Prompt 9: Replace Royal Emerald with Restrained Orange-Red

> lets replace royal emerald completely with orange red, but, it shouldnt be all over the place like the previous royal emerald colour.

---

## Prompt 10: Targeted Chair Image Replacement

> replace this image with the one i will be providing, make sure the change reflect on the service chair in the rentals page. leave other details untouched
>
> *(Targeted at the Banquet & Event Chairs card image element on the Home and Browse Rentals pages.)*

---

## Prompt 11: Embed Live Botpress Webchat ("Silva") & Final Compliance Check

> Finalize the PartyPlus Rentals website (Aduwawa, Benin City, Edo State) by embedding our live Botpress Webchat assistant ("Silva") and ensuring full compliance with all layout and mobile requirements:
>
> 1. EMBED BOTPRESS WEBCHAT ("SILVA"):
> Insert these exact two Botpress Webchat scripts into `index.html` right before the closing `</body>` tag so the floating chat launcher bubble appears cleanly in the bottom-right corner on both desktop and mobile without overlapping any buttons, modals, or navigation controls:
>
> `<script src="https://cdn.botpress.cloud/webchat/v3.7/inject.js"></script>`
> `<script src="https://files.bpcontent.cloud/2026/12/03/01/20261203011459-BFB4F5E0.js" defer></script>`
>
> 2. FINAL COMPLIANCE & POLISH CHECK:
> - Verify the top hero section clearly states what PartyPlus Rentals does in one crisp line ("Reliable Chairs, Canopies & Power for Every Benin City Celebration").
> - Keep all required sections intact: Services (Chairs, Canopies, Tables, Soundproof Generators), Packages Estimator, Gallery (with zero claims that showcase visuals are photos of past client work), Location/Service Areas (Aduwawa & Benin City), and the "Enquire / Book" button opening the Enquiry modal.
> - Ensure zero "lorem ipsum" placeholder text exists anywhere in the app.
> - Ensure clean mobile responsiveness across all sections, modals, and the bottom-right Botpress chat launcher.

---

## Prompt 12: Update Botpress Webchat Script URL

> Do NOT redesign or change any existing sections, layout, or features of the PartyPlus Rentals website.
>
> Open `index.html`, locate the previous Botpress Webchat `<script>` tags right before the closing `</body>` tag, and replace ONLY those two `<script>` lines with these exact corrected scripts:
>
> `<script src="https://cdn.botpress.cloud/webchat/v3.7/inject.js"></script>`
> `<script src="https://files.bpcontent.cloud/2026/12/03/01/20261203011459-8LA8L47O.js" defer></script>`
>
> Keep the bottom-right floating launcher positioning clean and unobstructed on both desktop and mobile.

---

## Prompt 13: Outgoing Telegram Bot API Booking Notifications

> Do NOT change any existing layout, visual styling, sections, or Botpress Webchat scripts on the PartyPlus Rentals website.
>
> Update ONLY the "Enquire / Book" form submission handler so that when a customer submits an enquiry, it sends an outgoing formatted booking summary directly to Mr. Ehi Osayande's Telegram using the Telegram Bot API `sendMessage` endpoint (`https://api.telegram.org/bot<REDACTED_TELEGRAM_BOT_TOKEN>/sendMessage`):
>
> - Bot Token: `<REDACTED_TELEGRAM_BOT_TOKEN>`
> - Chat ID: `<REDACTED_TELEGRAM_CHAT_ID>`
>
> Format the Telegram message cleanly with:
> - Customer Name & Phone/WhatsApp Number
> - Event Date & Event Location in Benin City
> - Selected Equipment / Package Quantities
> - Urgent Booking Flag (if event is less than 48 hours away)
> - Additional Notes
>
> After sending, show a clear confirmation message on the site letting the customer know their booking enquiry has been forwarded to Mr. Ehi Osayande, with a fallback WhatsApp/call option if the network fails. Do NOT call `getUpdates` or `setWebhook` from the website.

---

## Prompt 14: Executive HTML Dispatch Brief & Inline WhatsApp Button

> Do NOT change any existing layout, visual styling, sections, Botpress Webchat scripts, or the existing Telegram Bot Token and Chat ID already configured in the app.
>
> Upgrade ONLY the Telegram `sendMessage` payload in the "Enquire / Book" form handler so the notification sent to Mr. Ehi Osayande looks like a clean, executive dispatch brief:
>
> 1. Use `parse_mode: "HTML"` in the `sendMessage` JSON payload and escape any dynamic user input (`&`, `<`, `>`) so HTML parsing never fails.
> 2. Structure the message cleanly using `<b>`, `<code>`, `<i>`, and `<blockquote>` tags with crisp visual hierarchy and zero messy raw symbols:
>    - Header: `<b>PARTYPLUS RENTALS — DISPATCH BRIEF</b>`
>    - Reference & Priority line: `<b>Ref:</b> <code>[REFERENCE_ID]</code>  |  <b>Status:</b> [🔴 URGENT (<48h) or 🟢 STANDARD]`
>    - Section 1 (`<b>CLIENT DETAILS</b>`): Name, Phone/WhatsApp in `<code>...</code>`, and Email (or "Not provided" if blank)
>    - Section 2 (`<b>EVENT LOGISTICS</b>`): Formatted Event Date and Event Location in Benin City
>    - Section 3 (`<b>REQUESTED INVENTORY</b>`): Put the selected equipment items, quantities, and customer notes inside a clean `<blockquote>...</blockquote>` block
>    - Footer: `<i>Action: Verify stock and confirm delivery window with client.</i>`
> 3. Add a `reply_markup` with a single `inline_keyboard` URL button labeled `"💬 Reply via WhatsApp"` that converts the customer's Nigerian phone number (e.g., replacing leading `0` with `234`) into `https://wa.me/234...` so Mr. Ehi can message the client in one tap.
> 4. Keep the fallback confirmation on the website clean and intact.

---

## Prompt 15: Vercel Telegram Delivery & HTML Escaping Fix

> Do NOT change any existing layout, visual styling, sections, or Botpress Webchat scripts on the PartyPlus Rentals website.
>
> Fix the Telegram `sendMessage` integration on the "Enquire / Book" form submission handler so it reliably sends to Telegram on Vercel:
>
> 1. Ensure the Telegram Bot Token and Chat ID already used in the previous working version of this project are directly configured in the client-side `sendMessage` request (do NOT rely on missing `import.meta.env` variables that are undefined on Vercel).
> 2. Fix any HTML parsing errors in `parse_mode: "HTML"` — specifically, NEVER put raw `<` or `>` characters (such as `<48h`) inside HTML strings; use `(<48h)` or `"Under 48h"` instead, and properly escape `&`, `<`, and `>` in all user-entered fields.
> 3. Make sure the `fetch("https://api.telegram.org/bot<TOKEN>/sendMessage", ...)` call is awaited BEFORE resetting the form state, and log the exact Telegram API JSON response (`ok`, `description`) to `console.log` / `console.error` so we can verify delivery.
> 4. Keep the executive dispatch brief layout (`<b>`, `<code>`, `<blockquote>`) and the inline `"💬 Reply via WhatsApp"` button intact.
