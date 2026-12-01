# REST Security Hardening — future spec plan

**Status:** Deferred to its own spec (out of scope for the docs-site image/global-sections/opt-in phase that surfaced it).
**Origin:** Security audit of the SEK `sek/v1` REST surface, run 2026-09-15 while scoping docs-site Phase 10. The docs-site phase removes the app-internal REST *reference docs*; this plan captures the *code* hardening that phase deliberately does not do.

## Executive summary

The `sek/v1` REST surface is **moderate risk, not critical**. There are **zero unauthenticated routes** — every endpoint requires at least the `edit_posts` capability, so the "anonymous DDoS" scenario does not exist. The real exposure is twofold:

1. **Low-privilege DoS.** `edit_posts` is held by the default **Contributor** role. Several endpoints do full-table aggregations or filesystem/config work **per call, uncached, with no rate limiting**. Any Contributor (or a site with open registration) can hammer them.
2. **Low-privilege data tampering.** Global-sections create/update/delete are gated only at `edit_posts`, yet they mutate **site-wide** content. A Contributor can create/alter/delete global sections that render across the whole site.

No unauthenticated RCE/DoS was found. Nonces (used by the free controller) provide CSRF protection only — **not** rate/replay protection (a nonce is reusable for its full 12–24h lifetime).

Controllers audited:
- Free: `site/web/app/plugins/section-editor-kit/includes/RestController.php`
- Pro: `site/web/app/plugins/section-editor-kit-pro/includes/RestController.php`
- Non-REST rewrite endpoint: `site/web/app/plugins/section-editor-kit/includes/PreviewController.php`

## Prioritized findings

### HIGH-1 — DoS: `GET /usage/sections-ranked` (uncached full-table aggregation at `edit_posts`)
`pro RestController.php:203` → handler ~1073-1169. Runs **two full GROUP BY aggregations** over `sek_section_usage` JOIN `posts`, merged/sorted in PHP, on **every** call, no cache. Top DoS vector.
**Fix:** add short-TTL transient caching (invalidated on usage reindex) and/or per-user rate limiting; consider raising the capability to `edit_others_posts`/`manage_options`.

### HIGH-2 — Data tampering: global-sections write routes at `edit_posts`
`pro RestController.php:477` (POST create), `:571` (PATCH/PUT/POST update), `:617` (DELETE). Site-wide content mutable by Contributors.
**Fix:** raise `permission_callback` above `edit_posts` (e.g. `edit_others_posts`, `publish_pages`, or `manage_options`), matching the reasoning already applied to the migrations write routes. Read/list routes may stay at `edit_posts`.

### HIGH-3 — Amplification: `POST /global-sections/resolve` (unbounded `ids[]`)
`pro RestController.php:534-553`. One DB `find()` per element of a caller-supplied `ids[]` array with **no maximum length** → N DB round-trips per request.
**Fix:** enforce a max array length (e.g. 100) in the `validate_callback`.

### MEDIUM-1 — DoS: other uncached per-call DB/disk endpoints at `edit_posts`
- `GET /sections/{handle}/usage` — `pro RestController.php:237` (usage-table query per call)
- `GET /usage/content-types-ranked` — `pro RestController.php:222` (parses YAML config off disk per call)
- `GET /global-sections/{id}/usage` — `pro RestController.php:639` (find + affected-pages per call)
**Fix:** caching and/or basic per-user throttling.

### MEDIUM-2 — Unbounded admin operations (no batching)
- `GET /migrations/preview` (content-type scope) — `pro RestController.php` ~1427-1432: `get_posts(posts_per_page = -1)` loads ALL published posts of the type, decodes `_sek_data`, runs the migration Runner per post, unbatched.
- `POST /migrations/apply-all` — handler ~2068-2190: writes `_sek_data` to ALL affected posts + reindexes each, unbatched.
Admin-only (`manage_options`) limits blast radius, but on a large site a single call can exhaust memory / hit `max_execution_time`. Note the asymmetry: `POST /usage/rebuild` is already correctly batched (offset + batch_size clamped 1–200).
**Fix:** introduce the same offset/batch pagination the rebuild endpoint already uses.

### LOW-1 — No rate limiting anywhere
There is no throttle on any `sek/v1` route. Consider a shared per-user token-bucket for all reads. (Nonces are not a substitute.)

### LOW-2 — Minor info disclosure
`GET /usage/content-types-ranked` leaks YAML config stem names at `edit_posts`. `/migrations/preview` payloads expose Blade `templatePath` strings and post values (all `manage_options`-gated). No absolute paths or secrets reflected. Acceptable; noted for completeness.

## What is already good (do not regress)
- No `__return_true` / unauthenticated routes anywhere.
- `POST /usage/rebuild` (`pro RestController.php:162`) correctly requires `manage_options` (explicit "MUST be manage_options — NOT edit_posts" guard) **and** is batched — the best-hardened endpoint; use it as the template.
- `POST /render-content/{postId}` and the `PreviewController` use per-post `edit_post($id)` capability checks (plus nonce on preview), not a blanket `edit_posts`.
- Input validation/sanitization is generally present (absint, sanitize_text_field, route regex masks, object-shape checks).

## Suggested spec shape (when picked up)
1. Introduce a small shared throttle/cache helper (transient-backed) usable by all read endpoints.
2. HIGH-1/2/3 first (DoS + tampering + amplification), each with a regression test.
3. MEDIUM caching + admin-op batching.
4. LOW rate-limit backstop.
Every capability raise needs a matching check against the React app's real caller role (the app runs in wp-admin as an editor/admin, so raising global-sections writes to `edit_others_posts` should not break it — verify).
