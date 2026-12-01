# Evaluator Result: skt-8-3

## Mechanical Results

```yaml
status:
  typecheck: not-applicable
  lint: not-applicable
  test: not-applicable
  build: not-applicable
  php-test: not-applicable
  lint-config: not-applicable
  browser: passed
  overall: passed
```

No mechanical checks apply per the task's `validations: [browser]` array — this is a live standing
STYLED deployment, verified entirely through independent re-derivation against the real front end.

## Docker + DB-read discipline (independently re-verified)

- `make ps SITE=premium` — `sek_premium_mysql`, `sek_premium_nginx`, `sek_premium_php_cli`,
  `sek_premium_php_fpm` all `Up` (~10 min uptime at evaluation time).
- `make isAccessible SITE=premium` — `OK: https://sek.dev.tom-hopkins.com returned HTTP 200`.
- `docker/premium-site/.env` — `DB_NAME=wordpress_premium_showcase` confirmed.
- `wp plugin list` — `section-editor-kit` and `section-editor-kit-pro` both `status: active`
  (contact-form-7, wordpress-seo inactive; bedrock-autoloader must-use, as expected).
- `wp theme list` — `starterkit` `status: active`; `sage`, `starterkit-classic`, `twentytwentyfive`
  all `inactive`.
- DB read via `wp eval-file` against a re-instantiated `$wpdb` script (not `wp db query`, per the
  TLS gotcha; the multi-line `wp eval` CMD= form was tried first and failed on nested-quote
  escaping exactly as the `wp-eval-bootstrap-globals` lesson predicts — switched to the
  `docker cp` + `eval-file` pattern, which worked cleanly): page `ID=4`, `post_status=publish`,
  `post_name=starterkit-showcase`; `_sek_data` postmeta present, **7622 bytes**, JSON opening with
  `page_tabs.content_tab.content[...]` — matches the generator's claimed byte count and page id
  exactly.

## Build-freshness check (the premium differentiator)

- Confirmed `Makefile` line 55 pins `THEME_DIR = web/app/themes/sage` — the `composer-theme`/`npm`
  targets are unusable against `starterkit`, exactly as the generator's deviation log states.
- `site/web/app/themes/starterkit/public/build/manifest.json` exists, timestamped today
  (session-fresh), mapping `resources/css/app.css` → `assets/app-CxKT2VwT.css` and
  `resources/js/app.js` → `assets/app-l0sNRNKZ.js` (plus editor.css/editor.js entries).
- The live page's loaded `<link rel=stylesheet>` and `<script>` tags reference these exact hashed
  filenames (`app-CxKT2VwT.css`, `app-l0sNRNKZ.js`) at `/app/themes/starterkit/public/build/assets/`
  — not stale/cached names. Both return HTTP 200 via direct `curl` (CSS 68782 bytes transferred,
  JS 301 bytes transferred per `performance.getEntriesByType('resource')`).
- Investigated one apparent anomaly: `app-l0sNRNKZ.js` is only 1 byte on disk. Traced to source —
  `resources/js/app.js` contains only an `import.meta.glob` asset-scan call and a documented
  no-op comment block explaining none of the twelve Starterkit blocks currently register
  `sekInit`/`sekDestroy` hooks. This is legitimate, not a broken build; the compiled CSS (68KB,
  Tailwind output) is the load-bearing styling artefact and is fully populated.
- Verdict: build is fresh and correctly wired to the live render. No finding.

## Browser Verification (agent-browser)

Logged in via `wp-login-flow` (`admin`/`admin`) at `https://sek.dev.tom-hopkins.com`, navigated to
`/starterkit-showcase/`.

```yaml
browser_checkpoints:
  - description: "Login via wp-login-flow, navigate to starterkit-showcase permalink"
    status: passed
  - description: "Styled asset load — stylesheet/script URLs match build manifest hashes, HTTP 200, no 404s"
    status: passed
  - description: "Computed styling applied (not raw HTML) — body font resolves to Manrope, sans-serif; Tailwind/brand classes visibly rendered in screenshot"
    status: passed
    screenshot: ".context/praxis/specs/starterkit-themes/tasks/skt-8-3/handoffs/screenshots/skt-8-3-showcase-full.png"
  - description: "All twelve sections render with real seeded content: hero, feature-highlights (Design/Build/Care), showreel gallery (4 Picsum photos + raw-shortcode vimeo fallback), testimonial, team (3 members), pricing (3 tiers, Studio 'Most popular'), job listing (salary slider), event card (Studio open house, Sep 12), Process/Tech/Handover detail nav, 'From the studio' (3 post cards), find-us, closing CTA (raw-shortcode newsletter fallback) — no unresolved @@ tokens"
    status: passed
    screenshot: ".context/praxis/specs/starterkit-themes/tasks/skt-8-3/handoffs/screenshots/skt-8-3-showcase-full.png"
  - description: "A4 — find-us static-map card renders network-free"
    status: passed
    screenshot: ".context/praxis/specs/starterkit-themes/tasks/skt-8-3/handoffs/screenshots/skt-8-3-find-us.png"
```

A4 detail: checked both `document.scripts`/DOM markup and the full
`performance.getEntriesByType('resource')` network log (20 resource entries) for
`maps.googleapis.com`, `maps.google.com`, or `google.maps` — **zero hits**. (One regex false
positive during investigation: `fonts.googleapis.com`, the Bitter/Manrope webfont CSS, matched a
broad `googleapis` substring check; re-scoped the pattern to the Maps-specific domains and
confirmed it is unrelated to Google Maps — not a leak.) The find-us card renders address text
("Unit 4, Bench Works, Bristol BS1") and lat/lon ("51.4545, -2.5879") inside a static styled card,
no `<iframe>`, confirmed visually in the crop screenshot.

The newsletter-form and vimeo-link raw-shortcode renders (`[sek_newsletter_signup ...]`,
`https://vimeo.com/000000000` as literal text) are present exactly as the generator described —
re-confirmed as the documented `do_shortcode()` fallback behavior for unregistered tags in the
fixture, not a defect introduced by this deployment.

## Final state confirmation (re-checked independently, post-browser-test)

- `make ps SITE=premium` — all four containers still `Up`.
- `make isAccessible SITE=premium` — `OK: HTTP 200`.
- `git status --short` — only task-folder handoff artefacts (`handoffs/index.yaml`,
  `generator-result-1.md`, `process-reflection-generator.md`, `handoffs/screenshots/`); no
  source/infra drift. `docker/premium-site/.env` and the theme's `public/`/`vendor`/`node_modules`
  are confirmed gitignored and do not appear.

## Screenshots

- `.context/praxis/specs/starterkit-themes/tasks/skt-8-3/handoffs/screenshots/skt-8-3-showcase-full.png`
  — full-page capture, all twelve styled sections.
- `.context/praxis/specs/starterkit-themes/tasks/skt-8-3/handoffs/screenshots/skt-8-3-find-us.png`
  — viewport crop of the find-us network-free static-map card, event card, and detail nav.

## Verdict

```yaml
verdict: pass
iteration: 1
```

No findings. Site is up and left running, free + pro plugins and `starterkit` theme are active,
the Sage theme is built with fresh compiled assets matching the live render (no asset 404s), the
`starterkit-showcase` page is seeded with non-empty `_sek_data`, all twelve sections render with
real content and no unresolved tokens, and no Maps JS/key leak was found. Every claim in the
generator's handoff was independently re-derived (not merely trusted) and matched exactly.
