## Session 51 - 2026-09-10T00:00:00Z

### Task: skt-8-review - Phase 8 review — live starter-kit deployment + showcase
**Status**: passed
**Complexity**: 1hr

### Summary

Phase 8 review completed with **APPROVE** verdict and successful remediation. The three-task phase delivered the spec's first standing live deployments of both starter-kit themes (classic on the free site, Sage on the premium site), with complete rename closure, exhaustive cross-source consistency verification, and no Critical or High findings. Two Low findings were identified and remediated: L1 (git-history audit-trail nuance with recovery command provided) was accepted as an audit-trail accuracy cost; L2 (live showcase pages rendering raw-shortcode fallback text) was fixed via a new `DemoShortcodes` service provider. The review-fix step applied both remediation paths and re-verified both sites running, styled, and seeded before handing off to documentation.

### Review Findings

**Critical**: None.

**High**: None.

**Medium**: None.

**Low**:
- **L1** — Git-history preservation (post-commit) — Two `style.css` files (fieldwork-classic and Sage) committed at R049 and R060 similarity due to same-commit Theme Name + Text Domain header edits, placing them just below git's default 50% rename threshold. Result: default `git log --follow site/web/app/themes/starterkit-classic/style.css` stops at the rename commit. **Disposition: ACCEPTED.** History is fully intact and recoverable via `git log --follow -M20%` (recovery command recorded); the audit-trail cost is that default `--follow` under-detects. Carried forward to full-spec review's git-history audit.

- **L2** — Live showcase raw-shortcode rendering — The "screenshot-ready" showcase pages rendered literal raw-shortcode text (`[sek_newsletter_signup ...]` and a literal Vimeo URL) from the fixture's intentionally-unregistered shortcode tags. This is documented, expected WordPress `do_shortcode()` fallback behaviour, correct as an engine-capability demonstration. **Disposition: FIXED.** Review-fix shipped a `SEK\DemoShortcodes` service registering `sek_newsletter_signup` at late init priority (20), rendering an inert, styled, self-contained newsletter form block. Both sites re-verified live via agent-browser; both now render the demo form, left running.

### Human Decisions

**Decision 1 — Code Findings** (REQUEST_CHANGES, "fix all"):
- L1 and L2 both routed to review-fix for remediation.

**Decision 2 — Lessons** (No recommendations, APPROVE):
- No new lessons recommended by the review. All four prescribed lessons (cross-source-schema-parity w5, enumerate-then-reconcile w3, handoff-runtime-read w5, live-user-reproductions-belong-to-agent-browser w4) were applied and confirmed by code/live evidence across the three phase tasks.

**Decision 3 — Template Catalogue** (T1 APPROVE):
- Approved creation of `templates/generator/provisioning-runbook.md`: Both skt-8-2 and skt-8-3 departed from `general.md` toward the same uncodified provisioning-runbook shape and explicitly proposed this template. Codifies the eleven-step WordPress live-provisioning ops/runbook, including commands.json Docker gotchas, optional Sage/Vite BUILD leg, agent-browser screenshot flag shape, and the "standing deployment IS the deliverable; no teardown" clause.

### Remediation Applied

**L2 fix** — `SEK\DemoShortcodes` provider (review-fix iteration 1):
- **New files**: `site/web/app/plugins/section-editor-kit/includes/DemoShortcodes.php` (render-time fallback provider); `site/web/app/plugins/section-editor-kit/tests/DemoShortcodesTest.php` (2 tests).
- **Modified files**: `site/web/app/plugins/section-editor-kit/section-editor-kit.php` — instantiated `DemoShortcodes` and registered at `init` priority 20 via `add_action()`, guarded by `shortcode_exists()` so any real forms plugin claiming the tag always wins.
- **Approach**: Render-time only. The stored `_sek_data` was untouched, so no disruptive live re-seed of standing sites needed; fix went live on next request via bind-mounted plugin file.
- **Validation**: `make test` (both suites) re-run green: Free 546 tests / 1776 assertions (+2 from DemoShortcodesTest), premium 257 tests / 1342 assertions, exit 0. Agent-browser live re-verification on both sites: free and premium `starterkit-showcase` pages now render `.sek-demo-newsletter` form block (intro + email input + Subscribe); both stacks confirmed `Up` (4 containers each); screenshots captured.

**L1 disposition** — Accepted audit-trail cost:
- **No code change.** History recoverable via `git log --follow -M20%`:
  - `git log --follow -M20% site/web/app/themes/starterkit-classic/style.css` chains fully: a309c5e4 → 745d901d (skt-6-1) → d798694e (skt-5-1) → b0dc95a1.
  - `git log --follow site/web/app/themes/starterkit/style.css` (Sage, R060) chains under default `--follow`.
- **Recovery note** (for full-spec review): The default `--follow` on classic `style.css` stops at the rename commit; recovery command is `git log --follow -M20%` or `-C`. This is a post-commit rename-detection artifact of editing a tiny header-only file in the rename commit, not a history-loss defect.

**T1 approval** — Template catalogue addition (review-fix iteration 1):
- **New file**: `.context/praxis/templates/generator/provisioning-runbook.md` — codifies the eleven-step WordPress live-provisioning runbook (create fresh DB → repoint `.env` → recreate containers → install WP → activate plugins/theme → permalinks → run importer → verify DB → verify live → leave running), with Docker gotchas (TLS `wp db query`, `wp-eval-bootstrap-globals`, container-name-via-make), optional BUILD-leg (verify THEME_DIR, build on host over bind-mount, npm install housekeeping), and agent-browser screenshot flag shape.
- **Updated file**: `.context/praxis/templates/composition-diagram.md` — added `### generator/provisioning-runbook.md` subsection under Generator Templates, updated `general.md` subsection with live-provisioning selection-guidance pointer, added Template Reference list entry. Verified subsection↔file existence and list↔subsection agreement.
- **Not approved** (carried forward): Section 3 Recs 2 (commands.json screenshot-flag entry), 3 (phase-review Git-History audit sharpening), 4 (build-leg facts pre-statement) — these were not in Decision 3's T1 scope.

**Validation — closure gate set re-run** (because review-fix touched runtime plugin source):
- **`make test` (both suites)**: PASS — Free 546 tests / 1776 assertions (1 pre-existing skip; +2 from DemoShortcodesTest), premium 257 tests / 1342 assertions, exit 0.
- **`npm run lint:config`**: PASS — exit 0.
- **Type-check / lint / build / Playwright**: N/A — no TypeScript/JS bundle surface changed.
- **Agent-browser live re-verification (both sites)**: PASS — free and premium `starterkit-showcase` pages; 0 literal `[sek_newsletter_signup`, `.sek-demo-newsletter` block renders; both stacks `Up`; screenshots captured. Both sites left running.

**No residual gate delegated** — full closure gate set (both PHP suites + lint:config + two live-site agent-browser renders) re-run and green at HEAD.

### Assumption Validation Log Audit

The spec's Assumption Validation Log (Phase 8 / spec.md Assumption Validation Log, rows A1–A9) closes **no new rows** this phase. Phase 8 closes NO assumptions; however, Phase 8 delivered the first STANDING live deployments of both kits, corroborating assumptions on paper:

- **A3** (dual-engine parity) — both themes render showcase identically, verified live (12 sections each, same data structure).
- **A4** (static-map no-key) — both sites confirmed zero `maps.googleapis` / `google.maps` in live HTML; A4 holds live across both engines.
- **A5** (build-optional classic assets) — classic theme's pre-compiled `public/css/app.css` / `public/js/app.js` shipped and committed; classic site runs with zero build step required.

These corroborations reinforce A3/A4/A5 standing but do not trigger row-status flips (rows remain Confirmed as they were from earlier phases). **Disposition: No row closes; notes added to session for full-spec review context.**

### Carry-forward to Full-Spec Review (skt-review-full, Phase 999)

1. **Three open `COORDINATION-NOTE (open):` markers** — session-021 ×2 (skt-5-2 — plugin `src/hooks/useSvgSprite.tsx` icon-picker sprite-path 404 + picker/manifest overlap) and session-023 ×1 (skt-5-4 — sage `kitchen-sink.blade.php` `ksSwitch` PHP-truthy-unsafe check). Legitimately deferred; targets outside Phase 8 scope. Phase 8 added zero new open markers.

2. **L1 git-history recovery note** — default `git log --follow` under-detection on classic `style.css`; recovery via `git log --follow -M20%`/`-C`.

3. **L2 oembed reel literal-URL decision** — `https://vimeo.com/000000000` rendering from already-seeded `_sek_data` oembed scalar (outside human's L2 shortcode-text scope). Register an oembed provider or re-seed with real embed at marketing-capture time.

4. **Remaining template recommendations** — Section 3 Recs 2 (commands.json screenshot-flag), 3 (phase-review Git-History audit sharpening), 4 (build-leg facts pre-statement).

### Lessons Applied

All prescribed lessons confirmed by evidence; no new lessons. The four prescribed lessons for Phase 8 tasks were applied and demonstrated:

- **cross-source-schema-parity** (w5) — skt-8-1's inventory-independent distinct-token sweep + row-by-row reconciliation confirmed mutual consistency across themes, fixture, constants, tests, config. Both PHPUnit suites green is the cross-runner proof.
- **enumerate-then-reconcile-for-completeness-contracts** (w3) — skt-8-1's rename ledger established the exit criterion; every surviving `fieldwork*` in product code/config is a documented Class 1, Class 2, or reasoned carve-out. Zero forward-looking theme-slug/dir references remain.
- **handoff-runtime-read** (w5) — skt-8-3 read both skt-8-1 (landed slugs) and skt-8-2 (proven runbook) and re-confirmed against live source rather than trusting prose. Premium runbook mirrored proven sequence.
- **live-user-reproductions-belong-to-agent-browser-not-playwright** (w4) — Both skt-8-2 and skt-8-3 used agent-browser as sole browser gate (no Playwright spec authored). Review-fix used agent-browser for live re-verification, not Playwright.

### Findings Recommendations Disposition

**Section 2 (Lessons)** — No new lessons, no weight changes.

**Section 3 (Template Catalogue)** — Recommendation 1 (provisioning-runbook) approved and applied. Recommendations 2–4 not approved in Decision 3; carried forward to full-spec review.

### Process Notes

- Rename discipline was exhaustive and auditable (skt-8-1 ran inventory-independent sweep, reconciled row-by-row, confirmed mutually consistent via both PHPUnit suites green + lint:config green).
- Cross-source mutual consistency confirmed end-to-end (theme dirs, style.css Theme Name/Text Domain pairs, composer.json, SHOWCASE_PAGE_SLUG/FIXTURE_PATH, fixture filename + internal source, importer tests, all agree).
- Handoff-runtime-read chained cleanly across two predecessors (skt-8-3 read skt-8-1 and skt-8-2, re-confirmed against live source).
- Both live deployments verified standing at review time and left running (free: 32-min uptime; premium: 18-min uptime, both surviving reviewer's `make test` run).

### Next Action

Phase 8 passes. All eight phase reviews now complete. The full-spec review (`skt-review-full`, Phase 999) is the next and final spec-designated trigger. Next task is `skt-review-full`.

---
