# Session 50: skt-8-review Review-Fix

**Task:** skt-8-review — review-fix step (Phase 8, live starter-kit deployment + showcase)

**Status:** passed

**Type:** review-fix

**Timestamp:** 2026-09-10

## Summary

Remediated both Low findings from the Phase 8 review (human decision: Decision 1 =
REQUEST_CHANGES "fix all" per `review-fix-all-scope`) and applied the approved
template-catalogue addition (Decision 3). Decision 2 had no lesson recommendations to apply.

- **L2 (raw-shortcode text)** was fixed by shipping a demo/fallback shortcode provider so the
  showcase's `sek_newsletter_signup` tag renders a real newsletter block instead of the literal
  `[sek_newsletter_signup …]…[/sek_newsletter_signup]` string. This is runtime plugin source, so
  the closure gate set (both PHPUnit suites + `lint:config`) was re-run, and both standing live
  sites were re-verified via `agent-browser` and left running.
- **L1 (git `--follow` under-detection)** required no code change: the only genuine remediation
  would be a git-history rewrite, which is not supported in this environment and was not
  attempted. It is recorded as an accepted audit-trail cost with the exact recovery command,
  proven intact, and carried forward to the full-spec review.
- **Decision 3 (T1)** created `templates/generator/provisioning-runbook.md` and updated
  `templates/composition-diagram.md` in the same pass.

## Findings Addressed

| Finding | Severity | Status | Notes |
|---------|----------|--------|-------|
| L1: default `git log --follow` under-detects the two `style.css` renames (R049/R060, same-commit header edits dropped similarity below git's 50% threshold) | Low | Accepted audit-trail cost (no history rewrite) | No non-rewrite code improvement exists; history is intact and recoverable. Recovery command proven (see Verification). Carried forward to `skt-review-full`. |
| L2: live "screenshot-ready" showcase pages render literal raw-shortcode text from the fixture's intentionally-unregistered `sek_newsletter_signup` tag | Low | Fixed | Shipped `SEK\DemoShortcodes` — a demo/fallback provider that registers `sek_newsletter_signup` (guarded by `shortcode_exists()` + late `init` priority so any real forms plugin wins) rendering a self-contained, token-styled newsletter block. The stored `_sek_data` is unchanged; the fix is at render time via `do_shortcode()`, so no live re-seed was needed. Both live sites now render a clean form (0 literal `[sek_newsletter_signup`), re-verified via agent-browser and left running. |

### Files changed

- `site/web/app/plugins/section-editor-kit/includes/DemoShortcodes.php` — **new**: `DemoShortcodes` class; `register()` (shortcode_exists-guarded) + `renderNewsletterSignup()` (inert, `--sek-*`-token-styled email-capture block; intro copy from the enclosing shortcode content).
- `site/web/app/plugins/section-editor-kit/section-editor-kit.php` — instantiate `$demoShortcodes` and `add_action('init', [$demoShortcodes, 'register'], 20)`.
- `site/web/app/plugins/section-editor-kit/tests/DemoShortcodesTest.php` — **new**: two tests (register+expand yields non-raw markup with intro + email input; yields to a pre-existing provider).
- `.context/praxis/templates/generator/provisioning-runbook.md` — **new** generator template (Decision 3 / T1).
- `.context/praxis/templates/composition-diagram.md` — added the `generator/provisioning-runbook.md` subsection under Generator Templates, a live-provisioning selection-guidance pointer in the `general.md` subsection, and the Template Reference list entry.

## Deferred / Not-in-scope Findings

- **L1** — no code fix applied (history-rewrite-only remediation is unsupported and disallowed);
  recorded as an accepted audit-trail cost and carried forward. This is the human-approved
  disposition, not a skipped Low.
- **Reel literal URL** (review L2's second illustration, `https://vimeo.com/000000000`): the
  human decision scoped L2 to "raw shortcode text"; the reel renders as a hyperlink, not raw
  shortcode text, and its value lives in the already-seeded `_sek_data` (an `oembed` scalar leaf
  with no token remap), so correcting it live would require a full remove+re-seed of both
  standing sites — disruptive and outside the stated scope. Left as-is and carried forward to the
  marketing-capture step as the review already flagged (a marketing-content decision: register an
  oembed provider or re-seed with a real embed URL). Not a skipped code fix — a scoped deferral.

## Verification

- **Closure gate set re-run (runtime plugin source changed) — GREEN.**
  - `make test` (both suites): free **546 tests / 1776 assertions** (1 pre-existing skip; +2 tests
    from the new `DemoShortcodesTest`), premium **257 tests / 1342 assertions**, exit 0. The
    `wp_is_block_theme` / deprecation notices are pre-existing WP-core noise, not from this change.
  - `npm run lint:config` — **37/37 + 5/5 files pass**, exit 0.
  - No TypeScript / bundle surface was touched (the fix is server-side PHP rendered via
    `do_shortcode()` at request time), so type-check / lint / build / Playwright do not apply.
- **L2 live re-verification via `agent-browser` (the gate; NOT Playwright) — both sites, left running.**
  - FREE (`free.sek.dev.tom-hopkins.com/starterkit-showcase/`): `.sek-demo-newsletter` block found,
    `document.body.innerText` contains **no** `[sek_newsletter_signup`, block renders "Get occasional
    notes on building sites that last." + email input + Subscribe button. Screenshot captured.
  - PREMIUM (`sek.dev.tom-hopkins.com/starterkit-showcase/`): identical clean render, no raw
    shortcode text. Screenshot captured.
  - Both sites confirmed **still `Up`** (4 containers each) after verification — the
    fixture-isolation inversion holds; the standing deployments are the deliverable and were not
    torn down.
- **L1 recovery command proven (history intact, no rewrite).**
  - `git log --follow site/web/app/themes/starterkit-classic/style.css` stops at the rename commit
    (a309c5e4) — the under-detection the finding names.
  - `git log --follow -M20% site/web/app/themes/starterkit-classic/style.css` chains fully back:
    a309c5e4 → 745d901d (skt-6-1) → d798694e (skt-5-1) → b0dc95a1. The Sage `starterkit/style.css`
    (R060) chains under the default `--follow` (→ d798694e). History is content-addressably
    preserved and recoverable; the audit-trail cost is the default-`--follow` chain stop on the one
    classic file, recoverable via `-M20%`/`-C`.

## Lesson Changes Applied

None. Decision 2 recorded no lesson recommendations in the review; nothing to apply, add, or
reweight.

## Template Catalogue Changes Applied

- **Rec 1 / T1 (approved)** — created `templates/generator/provisioning-runbook.md`: codifies the
  eleven-step WordPress live-provisioning runbook both Phase 8 deployment tasks hand-built by
  departing from `general.md` (fresh DB → repoint gitignored `.env` → recreate containers →
  `wp core install` → activate plugins/theme → flush permalinks → run importer via `docker cp` +
  `wp eval-file` → verify DB via `$wpdb` → verify live via `agent-browser` → leave running), the
  commands.json Docker gotchas, the optional Sage/Vite BUILD leg, the agent-browser screenshot
  invocation shape, and the "standing deployment IS the deliverable; no teardown" clause.
- **Composition diagram sync:** updated `templates/composition-diagram.md` — added the
  `### generator/provisioning-runbook.md` subsection (what-it-contains / suited-for / examples /
  selection guidance) under Generator Templates, a live-provisioning selection-guidance pointer in
  the `general.md` subsection, and the one-line Template Reference list entry. Verified: the new
  subsection points to a file that exists, and the Template Reference list and per-category
  subsections agree.
- The three low-priority Section 3 recommendations (Rec 2 commands.json screenshot-flag entry,
  Rec 3 phase-review Git-History audit sharpening, Rec 4 build-leg facts) were **not** approved in
  Decision 3 (only T1 was) and are not applied here. Rec 4's substance (php-cli-no-node host build +
  package-lock drift sweep) is nonetheless embedded in the new template's BUILD-leg section as part
  of T1's codification.

## Recommendation

Recommend the full-spec review (`skt-review-full`, Phase 999 — the next AND final spec-designated
trigger) confirm the remediation. Carry-forwards into it: (1) the three standing older
`COORDINATION-NOTE (open):` markers (session-021 ×2, session-023 ×1), untouched; (2) L1's
`git log --follow -M20%`/`-C` recovery note for its own git-history audit; (3) the reel literal-URL
marketing-capture decision; (4) the remaining low Section-3 template recommendations (Rec 2 / Rec 3).
Both live sites were left running.
