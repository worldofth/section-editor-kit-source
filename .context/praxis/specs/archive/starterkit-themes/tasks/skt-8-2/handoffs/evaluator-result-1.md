# Evaluator Result: skt-8-2

# Mechanical Results
status:
  typecheck: not-applicable
  lint: not-applicable
  test: not-applicable
  build: not-applicable
  php-test: not-applicable
  lint-config: not-applicable
  browser: passed
  overall: passed

# Docker pre-check + DB-read discipline

- `make ps SITE=free` — all four containers (`sek_free_mysql`, `sek_free_nginx`, `sek_free_php_cli`,
  `sek_free_php_fpm`) reported `Up` (~7 minutes at time of final check, confirming continuity across the
  evaluation session, not a fresh restart by this evaluator).
- `make isAccessible SITE=free` — `OK: https://free.sek.dev.tom-hopkins.com returned HTTP 200` (checked at
  both the start and the end of this evaluation).
- `docker/free-site/.env` — confirmed `DB_NAME=wordpress_free_showcase` (repointed as claimed).
- DB state read via `wp eval` + `$wpdb` inside `sek_free_php_cli` (not `wp db query`, per the TLS gotcha),
  discovering the page by `post_name = 'starterkit-showcase' AND post_type = 'page'` (not a hardcoded id):
  - `ID: 4 status: publish name: starterkit-showcase`
  - `_sek_data` postmeta present, length 7673 bytes, JSON body starting with
    `{"page_tabs":{"content_tab":{"content":[{"id":"hero-1","handle":"hero",...` — confirms real seeded
    section data, not an empty/placeholder value.

# Browser Checkpoints
browser_checkpoints:
  - description: "Log in via wp-login-flow (admin/admin) on https://free.sek.dev.tom-hopkins.com"
    status: passed
    screenshot: "n/a (no screenshot required for login step)"
  - description: "Navigate to /starterkit-showcase/ permalink; full-page capture; confirm all twelve sections render with real seeded content"
    status: passed
    screenshot: ".context/praxis/specs/starterkit-themes/tasks/skt-8-2/handoffs/screenshots/showcase-full.png"
  - description: "Enumerate main > section elements and their headings"
    status: passed
    screenshot: ".context/praxis/specs/starterkit-themes/tasks/skt-8-2/handoffs/screenshots/showcase-full.png"
  - description: "Showreel/gallery section: 4 real gallery images present, plus the documented raw-shortcode vimeo-link fallback"
    status: passed
    screenshot: ".context/praxis/specs/starterkit-themes/tasks/skt-8-2/handoffs/screenshots/showreel-section.png"
  - description: "Find-us section: network-free static-map card (address + lat/lon, pin icon, no iframe)"
    status: passed
    screenshot: ".context/praxis/specs/starterkit-themes/tasks/skt-8-2/handoffs/screenshots/find-us-section.png"
  - description: "No-build asset ship: theme's public/ CSS and JS return HTTP 200 (curl to app.css and app.js)"
    status: passed
    screenshot: ".context/praxis/specs/starterkit-themes/tasks/skt-8-2/handoffs/screenshots/showcase-full.png"
  - description: "A4 parity — Maps JS/key leak check: full network request log filtered for maps.googleapis/google.maps (zero hits), document.scripts audit (zero maps script src), rendered-HTML substring check for 'maps.googleapis'/'google.maps' (false)"
    status: passed
    screenshot: "n/a (network/eval audit, not a visual checkpoint)"
  - description: "No unresolved @@ remap tokens in rendered HTML"
    status: passed
    screenshot: "n/a (eval audit: document.documentElement.outerHTML.includes('@@') === false)"
  - description: "Left running: final make ps SITE=free + make isAccessible SITE=free after all verification steps"
    status: passed
    screenshot: "n/a (terminal confirmation, not a visual checkpoint)"

## Per-section render evidence (main > section, in document order)

All 12 `<section>` elements under `<main>` render with real seeded content, matching the generator's claim:

1. Hero — "We build WordPress sites that outlast their launch." + hero image (`hero-1536x864.jpg`), "See our work" CTA.
2. Feature highlights — "Design, build, and care" with three icon items (Design/Build/Care).
3. Showreel/gallery — 4 real gallery images (`gallery-01..04-150x150.jpg`) + the documented raw-shortcode
   vimeo-link fallback (`https://vimeo.com/000000000` rendered as literal text in the oversized media slot —
   matches generator Deviation #1, an intentional unregistered-shortcode-tag fallback, not a defect).
4. Testimonial — quote from "Priya Nandakumar, Ridgeline Coffee" with avatar (gravatar) and 5-star rating.
5. Team — "A small studio": Sam Ellery, Marco Reyes, Jen Okafor, each with a real photo, role, and contact links.
6. Pricing — "Three ways to work together": Starter (£2,400), Studio (£6,000, highlighted), Partner (Custom).
7. Job listing — "Front-end developer (Roots/Sage)" with salary band, contract type, skill tags, apply CTA.
8. Event — "Studio open house", Sep 12, with date card and "Add to calendar" link.
9. FAQ/process nav — "Process" section with Process/Tech/Handover in-page nav.
10. "From the studio" — three real post cards (titles: "Why we split concerns by section", "Config that lives
    in git", "Nothing gets lost on handover"), each tagged and attributed to a real author.
11. Find-us — "Fieldwork", address "Unit 4, Bench Works, Bristol BS1", contact details, and the static-map
    card showing address + lat/lon (51.4545, -2.5879) with a pin icon — confirmed zero `<iframe>` elements in
    this section (network-free, A4 parity).
12. CTA — "Start a project with us." with the newsletter-form raw-shortcode fallback text visible (matches
    generator Deviation #1 — same unregistered-tag behavior, intentional and documented).

No unresolved `@@` tokens found anywhere in the rendered HTML. No 404s on the theme's `public/css/app.css` or
`public/js/app.js` (both curl'd directly: HTTP 200). Page is fully styled per the full-page screenshot — no
unstyled/FOUC state.

## A4 parity — Maps-key leak check

Three independent checks, all clean:
- `agent-browser network requests --json` (full page-load network log, cleared then captured on reload):
  no `maps.googleapis` or `google.maps` URL present anywhere in the ~20 captured requests (fonts, theme
  CSS/JS, wp-includes assets, uploaded images/avatars only).
- `document.scripts` audit via `agent-browser eval`: script `src` list contains only `twemoji.js`,
  `wp-emoji.js`, `hoverintent-js.min.js`, `admin-bar.js`, and the theme's own `app.js` — zero Maps scripts.
- Rendered-HTML substring check via `agent-browser eval`:
  `document.documentElement.outerHTML.includes('maps.googleapis') || ...includes('google.maps')` → `false`.

# Screenshots

- `.context/praxis/specs/starterkit-themes/tasks/skt-8-2/handoffs/screenshots/showcase-full.png` — full-page
  capture of the live `starterkit-showcase` permalink, all twelve sections visible and styled.
- `.context/praxis/specs/starterkit-themes/tasks/skt-8-2/handoffs/screenshots/find-us-section.png` — scrolled
  crop of the find-us section: static-map card (address + lat/lon, pin icon), no map iframe.
- `.context/praxis/specs/starterkit-themes/tasks/skt-8-2/handoffs/screenshots/showreel-section.png` —
  scrolled crop of the showreel/gallery section: 4 real gallery photos + the documented raw-shortcode
  vimeo-link fallback text.

# "Left running" confirmation

Confirmed at the end of this evaluation session (independent of the generator's own final check):
- `make ps SITE=free` — all four containers `Up` (~7 minutes uptime, i.e. untouched by this evaluation).
- `make isAccessible SITE=free` — `OK: https://free.sek.dev.tom-hopkins.com returned HTTP 200`.
- `git status --short` — only handoff/process-reflection files for this task are new/modified; no source or
  infra changes, `docker/free-site/.env` (gitignored) not surfaced.
- The evaluator performed no teardown, no `make down`, and no destructive commands. The site remains up and
  seeded after this evaluation completes.

# Verdict
verdict: pass
iteration: 1
