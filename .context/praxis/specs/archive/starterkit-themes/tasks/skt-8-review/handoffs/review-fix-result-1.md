# Review-Fix Result — skt-8-review (Phase 8: Live starter-kit deployment + showcase)

**Step:** review-fix · **Iteration:** 1 · **Status:** complete · **Type:** review-fix

Scope executed per the human-decision handoff (`human-decision-result-1.md`): Decision 1
REQUEST_CHANGES "fix all" (L1 + L2), Decision 2 no lessons, Decision 3 approve T1. Progress
recorded as session-050 (`progress/session-050.md`).

## Findings Addressed

| Finding | Severity | Status | Notes |
|---------|----------|--------|-------|
| L1 — default `git log --follow` under-detects the two `style.css` renames (R049/R060) | Low | Accepted audit-trail cost (no history rewrite) | History-rewrite is the only genuine remediation and is unsupported/disallowed here; not attempted. History proven intact + recoverable. Carried forward to `skt-review-full`. |
| L2 — live showcase pages render literal raw-shortcode text (`[sek_newsletter_signup …]`) | Low | Fixed | Shipped a demo/fallback shortcode provider; both live sites re-verified via agent-browser, left running. |

### L2 fix — approach

Root cause: the callout section's `newsletterForm` (a `shortcode`-field value `{tag:
"sek_newsletter_signup", …}`) reaches `sek_text()` → `do_shortcode()` at render time; with no
plugin registering that tag, `do_shortcode()` returns it verbatim, so the "screenshot-ready"
page showed the literal `[sek_newsletter_signup …]…[/sek_newsletter_signup]` string.

Fix (the review's "register a form provider" option): a new `SEK\DemoShortcodes` service
registers `sek_newsletter_signup` and renders an inert, self-contained, `--sek-*`-token-styled
newsletter block (intro copy taken from the enclosing shortcode content + an email input +
Subscribe button). It is:
- **guarded** by `shortcode_exists()` and registered at a late `init` priority (20), so any real
  forms plugin that claims the tag always wins;
- **render-time only** — the stored `_sek_data` is untouched, so no disruptive live re-seed of the
  standing sites was needed (the fix went live on the bind-mounted plugin file on the next request);
- theme-agnostic (single provider, shared design tokens) so it renders natively in both the classic
  and Sage kits.

Why not the fixture: the `newsletterForm` value is stored in each site's already-seeded `_sek_data`;
changing the fixture would only affect *future* imports and would require a full remove+re-seed of
both standing deployments to take effect live — disruptive and unnecessary when a render-time
provider fixes it cleanly.

### Files changed

- **new** `site/web/app/plugins/section-editor-kit/includes/DemoShortcodes.php`
- `site/web/app/plugins/section-editor-kit/section-editor-kit.php` — instantiate + `add_action('init', [$demoShortcodes, 'register'], 20)`
- **new** `site/web/app/plugins/section-editor-kit/tests/DemoShortcodesTest.php` — 2 tests
- **new** `.context/praxis/templates/generator/provisioning-runbook.md` (Decision 3 / T1)
- `.context/praxis/templates/composition-diagram.md` — subsection + selection pointer + Template Reference entry

## Validation — closure gate set re-run (runtime plugin source changed)

Per the review-fix prompt's post-closure-audit discipline, because the fix touches runtime plugin
source I re-ran the full gate set the phase's closure covers rather than the three-gate default:

- **`make test` (BOTH suites) — PASS.** Free **546 tests / 1776 assertions** (1 pre-existing skip;
  +2 from `DemoShortcodesTest`), premium **257 tests / 1342 assertions**, exit 0.
- **`npm run lint:config` — PASS** (37/37 + 5/5, exit 0).
- Type-check / lint / build / Playwright — **N/A**: no TypeScript or JS bundle surface changed (the
  fix is server-side PHP rendered via `do_shortcode()` at request time).
- **agent-browser live re-verification — PASS on BOTH sites, LEFT RUNNING.** Free and premium
  `starterkit-showcase` pages: 0 literal `[sek_newsletter_signup`, `.sek-demo-newsletter` block
  renders intro + email input + Subscribe; both stacks confirmed still `Up` (4 containers each).
  Screenshots captured. agent-browser was the gate, NOT Playwright
  (`live-user-reproductions-belong-to-agent-browser-not-playwright`).

**No residual gate is delegated** — the full closure gate set (both PHP suites + lint:config + the
two live-site agent-browser renders) was re-run here and is green at HEAD.

### L1 — accepted audit-trail cost (recovery proven)

No code change. History is intact and recoverable:
- `git log --follow -M20% site/web/app/themes/starterkit-classic/style.css` chains fully:
  a309c5e4 → 745d901d (skt-6-1) → d798694e (skt-5-1) → b0dc95a1.
- `git log --follow site/web/app/themes/starterkit/style.css` (Sage, R060) chains under the default
  `--follow` → d798694e.

The audit-trail cost is that the default `--follow` on the *classic* `style.css` stops at the rename
commit; the recovery command is `git log --follow -M20%` (or `-C`). Carried forward to the full-spec
review's git-history audit.

## Lesson Changes Applied

None — Decision 2 recorded no lesson recommendations.

## Template Catalogue Changes Applied

- **T1 (approved)** — created `templates/generator/provisioning-runbook.md` codifying the
  eleven-step WordPress live-provisioning runbook both Phase 8 deployment tasks (skt-8-2, skt-8-3)
  hand-built by departing from `general.md`, including the commands.json Docker gotchas, the optional
  Sage/Vite BUILD leg (which folds in Rec 4's substance), the agent-browser screenshot invocation
  shape, and the "standing deployment IS the deliverable; no teardown" clause.
- **Composition diagram synced** — added the `### generator/provisioning-runbook.md` subsection under
  Generator Templates, a live-provisioning selection-guidance pointer in the `general.md` subsection,
  and the Template Reference list entry; verified subsection↔file existence and list↔subsection
  agreement.
- Section-3 Recs 2 (commands.json screenshot-flag), 3 (phase-review Git-History sharpening), and 4
  (build-leg facts) were **not** approved in Decision 3 (T1 only) and are not applied; Rec 4's
  substance is nonetheless embedded in T1's BUILD-leg section. Recs 2 and 3 are carried forward.

## Carry-forward to `skt-review-full` (Phase 999)

1. Three standing `COORDINATION-NOTE (open):` markers (session-021 ×2, session-023 ×1) — untouched.
2. L1 `git log --follow -M20%`/`-C` recovery note for the full-spec git-history audit.
3. The reel literal-URL (`https://vimeo.com/000000000`) marketing-capture decision — an `oembed`
   scalar in already-seeded `_sek_data` (not "raw shortcode text"; outside the human's L2 scope; live
   fix needs a re-seed). Register an oembed provider or re-seed with a real embed at capture time.
4. Remaining low template recs (Section 3 Rec 2 commands.json screenshot-flag entry; Rec 3
   phase-review Git-History audit sharpening).

Both live sites left running (fixture-isolation inversion holds). Recommend re-review to confirm.
