# DX STUDIO homepage analytics and advertising

## First rollout
- Scope is the canonical homepage, https://dxstudio.dev/. Quote, LaunchDesk checkout/account, games pages, and all app integrations are untouched.
- Verify the GA4 web stream is for the canonical domain. Put its issued G- measurement ID into assets/web-monetization-config.js. Verify GA4 Enhanced Measurement and advertising data options are disabled for this intentionally page-view-only implementation. Use Tag Assistant and GA4 Realtime: before opt-in there must be no Google request; after consent, one sanitized page_view should arrive. Do not click live ad units. Check analytics again with a browser that blocks analytics.
- If review needs site ownership verification before ads may be displayed, put only the exact account-issued AdSense account verification meta tag in the homepage head when the account offers it. Keep ad tags and ads.txt out until the agreed approval stage.
- A blank GA4 ID leaves all new analytics controls hidden, writes no consent preference and contacts no Google analytics host.

## After AdSense approval
- Use Google Privacy & Messaging or another Google-certified CMP wherever required. Separately verify consent/eligible regional behavior for ads. The GA4 toggle is NOT an advertising CMP and cannot authorize ads.
- Prefer a single manually configured responsive display unit. Use the existing #homepage-ad aside after the product/process content and above the contact section. It is intentionally hidden until activation. The unit should be visibly labeled Advertisement, stand apart from links/buttons, and use reserved dimensions once eligible. Do not enable Auto ads, anchor, vignette/interstitial, or side-rail placements.
- Load AdSense once and only on the homepage. Use the verified publisher/client and manual slot supplied by AdSense. After approval, serve the exact account-provided ads.txt line at /ads.txt; do not change the existing app-ads.txt. Confirm HTTP 200, plain-text content, and an Authorized state in AdSense.
- Smoke-test mobile and desktop navigation, language changes, and footer, plus privacy/consent and an empty or blocked ad. Do not add ad scripts to purchase, quote, login, privacy, games, or other low-context pages.
