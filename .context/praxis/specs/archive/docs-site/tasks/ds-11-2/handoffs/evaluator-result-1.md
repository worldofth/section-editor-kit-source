# Evaluator Result: ds-11-2

Template: `evaluator/prompt-markdown-with-browser-roadtest.md`, "Adaptation: PNG / captured-asset
deliverables". VERIFY-do-not-re-run discipline applied per
`capture-evidence-verified-not-re-run-for-asset-gates`; fixture isolation independently confirmed
clean by the orchestrator (`git status --porcelain -- site/ docker/` empty) before this pass began.

# Mechanical Results
status:
  typecheck: not-applicable
  lint: not-applicable
  test: not-applicable
  build: passed
  browser: passed
  overall: passed

- **build** = `docs-build` (`cd docs-site && npm run build`). Re-ran live (not trusted from the
  handoff): exit 0, `32 page(s) built`, `29/29` manifest images optimized (26 pre-existing + 3
  new — matches the reconcile-script count below). Only the two pre-existing baseline warnings
  present, unchanged by this diff: `@astrojs/sitemap` `site` option unset; `Entry docs → 404 was
  not found`. Both are documented as pre-existing in the ds-10-review documentation handoff
  (docs-build was already green at 32 pages before this task; this task adds images, not pages).
  Per `test-failures-never-out-of-scope`, confirmed genuinely green, not passed through.
- **browser** = Phase Br (capture-manifest two-way reconciliation), detailed below — evidence
  VERIFIED, not re-run (docker/agent-browser not assumed available at evaluator time).

Phase P (Pattern-Parity) and Phase Behavioural-S (Behavioural-Evidence Audit) are **N/A** — this
is a PNG/manifest deliverable with no prose/SKILL surface to pattern-parity-check or
quote-source-audit against.

## Phase Br — Capture-manifest two-way reconciliation (VERIFY, not re-run)

1. **Four-state completeness — CONFIRMED.** All four named UI states are covered by the 3 new
   shots per the states→shots mapping table in `handoffs/generator-result-1.md`:
   - Scope/operation picker → `premium-mass-migration-scope-and-preview` (Section/Post Type tabs,
     section-handle selector, Preview Migrations button all in frame).
   - Populated preview diff → same shot (Post/Rule/Current Value/Shape/Actions/Status table with
     1 real pending row).
   - Per-row actions → `premium-mass-migration-per-row-actions` (Manually Edit inline editor open
     + Accept/Delete Value/Preview buttons visible).
   - Apply All → `premium-mass-migration-apply-all-result` ("Apply All complete. Processed: 1,
     Failed: 0." banner).
   Shot 1 legitimately double-covers two adjacent states (scope picker + preview diff), consistent
   with the task's explicit allowance cited in the handoff; no state is left without a shot.

2. **Real migration targets, not empty-state — CONFIRMED.** The evidence log records a non-empty
   preview ("1 pending change(s) for section:mass-migration-test", row detail visible) grounded
   in two independent `wp eval`/`wp post meta` reads taken *before* capture (post-publish
   `_sek_data` showing the pre-migration `heading`-filled/`title`-empty shape; a live
   `sek_section_usage` row for post 26) and a third read taken *after* Apply All confirming the
   migration actually executed (`heading` key gone, `title` populated, `lostValues: []`).
   Cross-checked against source, not taken on faith:
   - `tests/e2e/fixtures/sections/mass-migration-test.yaml` — read directly; its
     `migrations: [{from: heading, to: title}]` and Heading/Title/Body field shape byte-match
     the handoff's description of the seeded scenario.
   - The ds-10-review M1 UsageIndexer fix citation — read `handoffs/review-fix-result-1.md` and
     `handoffs/review-result-1.md` directly; the `__kind`-agnostic `collectSectionArrays()`
     rewrite and its "editor-saved posts previously indexed zero rows" root cause match the
     handoff's framing of "the M1 fix in action."
   No empty-state preview shot is used as a stand-in.

3. **New records present + embedded + wired — CONFIRMED.**
   ```
   rg -n 'assets/screenshots/.*\.png' docs-site/src/content/docs/schema-evolution/mass-migration.mdx
   ```
   returns exactly 4 embeds: the pre-existing `premium-mass-migration-admin` (untouched, still
   present) plus the 3 new records, each followed by one explanatory prose sentence.

4. **Non-zero size — CONFIRMED.** `ls -l` on all 3 new PNGs: 35K–39K each (35148/39169/38155-ish
   range), none 0/near-zero bytes.

5. **Two-way index clean — CONFIRMED via independent script**, not the handoff's own count:
   - `29` total manifest records, `missing/empty paths: []` (every record's `path` resolves to a
     present, non-empty file).
   - Ran a full site-wide two-way check (every `.mdx` embed → manifest record, every
     `consumedBy: [schema-evolution/mass-migration]` entry → actually embedded in that page):
     `total problems: 0` — no orphans, no under/over-wiring, matching the handoff's "0 problems"
     claim independently.

6. **Product-tier discipline — CONFIRMED clean.** Re-grepped the manifest diff and the mdx diff
   for gating exposition (`feature-flag`, `build flag`, `licens(e/ing)`, `unlocks premium`,
   `gating mechanism`, `global.yaml`): zero hits in both. All 4 embedded descriptions/prose
   sentences name only what the image shows, ending "a premium-download feature" where tier is
   relevant — matches the established pattern.

7. **Determinism + fixture isolation — CONFIRMED.**
   - `agent-browser set media reduced-motion` recorded immediately before the first
     screenshot-taking navigation (Shot 1); the earlier login/seed sequence takes no screenshots,
     so determinism there is not load-bearing.
   - Final `git status --porcelain -- site/ docker/` re-run live: **empty**.
   - `git status --porcelain -- tests/e2e/fixtures/` re-run live: **empty** — committed e2e
     fixtures genuinely untouched.
   - Explicit DB teardown recorded and distinct from the git-status check: `wp post delete 26
     --force` ("Success: Deleted post 26.") + a `wp eval` `$wpdb->delete` on
     `wp_sek_section_usage` ("deleted rows: 1"), with both re-confirmed gone
     (`wp post exists` / a follow-up `SELECT` returning `array(0) {}`).
   - No leftover temp PNGs: `find docs-site/src/assets/screenshots -iname "tmp-*"` → empty.
   - The wrong-theme false start (Deviation 1, `sage` theme) was reverted before the correct
     `starterkit` seeding began, independently confirmed via
     `git status --porcelain -- site/web/app/themes/sage/` and
     `.../starterkit/` → both empty now.

No Critical or High findings. No Medium findings.

# Verdict
verdict: pass
iteration: 1
