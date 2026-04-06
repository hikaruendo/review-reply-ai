# Review Reply AI - Chrome Extension Spec

## Goal
Add an "AI Reply" button directly inside Google Business Profile (GBP) review management UI, so business owners can generate and paste review replies without leaving Google.

## User Flow
1. Business owner opens GBP review management (business.google.com or Google Maps > Manage reviews)
2. Extension detects review cards on the page
3. Each review card gets an "AI Reply" button injected next to the existing "Reply" button
4. Click "AI Reply" → extension reads the selected review text and rating at click time
5. Popup shows 3 AI-generated reply options (Professional / Friendly / Empathetic)
6. User clicks "Copy" on preferred reply → clipboard
7. User pastes into Google's native reply box

## Technical Architecture

### Content Script (`content.js`)
- Detects GBP review pages (URL pattern: `business.google.com/*` and Google Maps business management)
- Uses MutationObserver to detect dynamically loaded review cards
- Injects "AI Reply" button into each review card
- Reads only the selected review text and rating when the user clicks the injected button
- Communicates with popup/background via Chrome messaging

### Popup (`popup.html` + `popup.js`)
- Shows when "AI Reply" button is clicked
- Displays the review text being replied to
- Shows 3 generated reply options
- "Copy" button for each reply
- Loading state while API call is in progress
- Free tier: 10 uses/month (tracked in chrome.storage.local)
- Pro badge / upgrade CTA

### Background Script (`background.js`)
- Handles API calls to Review Reply AI backend
- Endpoint: `POST https://review-reply.kando1.com/api/generate`
- Request body: `{ review, industry, tone, rating, language }`
- Manages usage counting

### Manifest (`manifest.json`)
- Manifest V3
- Permissions: `storage`, `clipboardWrite`
- Host permissions: `*://business.google.com/*`, `*://www.google.com/maps/*`, `https://review-reply.kando1.com/*`
- Content scripts match: GBP URLs

## UI Design
- Button style: Match Google's material design (subtle, professional)
- Button text: "AI Reply ✨" (small, non-intrusive)
- Popup: Clean card layout, same visual style as main site (slate/coral palette)
- Width: 400px, auto-height

## Usage Limits
- Free: 10 generations/month (stored locally)
- Pro: Unlimited (validated via API key or Supabase auth token)
- Show remaining count in popup footer

## API Integration
- Reuse existing `/api/generate` endpoint from the Next.js app
- Add CORS header for chrome-extension:// origin
- No new backend code needed initially

## File Structure
```
extensions/chrome/
├── manifest.json
├── content.js          # Injects buttons into GBP pages
├── content.css         # Button styling
├── background.js       # API calls, usage tracking
├── popup.html          # Reply selection UI
├── popup.js            # Popup logic
├── popup.css           # Popup styling
├── icons/
│   ├── icon-16.png
│   ├── icon-48.png
│   └── icon-128.png
└── SPEC.md             # This file
```

## Edge Cases
- Review cards load dynamically (infinite scroll) → MutationObserver handles this
- Multiple languages → Detect review language, generate reply in same language
- Long reviews → Truncate display in popup, send full text to API
- API errors → Show retry button with error message
- Offline → Show "No connection" state

## MVP Scope (Week 1)
- [x] Spec
- [ ] Manifest V3 setup
- [ ] Content script: detect reviews + inject button on business.google.com
- [ ] Popup: show 3 replies, copy button
- [ ] Background: API call to existing endpoint
- [ ] Usage tracking (5 free/month)
- [ ] Basic icons (use AI logo)
- [ ] CORS fix on API endpoint
- [ ] Test on real GBP account
- [ ] Package for Chrome Web Store submission

## Future (Post-MVP)
- Brand voice memory (store per-business reply preferences)
- One-click paste into Google's reply box (not just clipboard)
- Auto-detect industry from business category
- Analytics dashboard
- Firefox/Edge ports
