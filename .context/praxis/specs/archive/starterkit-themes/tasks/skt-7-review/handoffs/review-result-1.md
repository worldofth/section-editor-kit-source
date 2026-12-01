# Review Result — skt-7-review: Phase 7 (Demo-content importer)

**Verdict: APPROVE** (2 Low findings, both optional review-fix items)

Full report: `.context/praxis/specs/starterkit-themes/reviews/phase-7-review.md`

## What was reviewed

Phase 7 tasks skt-7-1 (`\SEK\DemoImporter` service + token fixtures + bundled demo images + media
sideload + recursive `_sek_data` token→ID remap) and skt-7-2 (`\SEK\DemoContentHandler` admin surface:
capability + nonce, idempotency-aware buttons, opt-in marker-scoped remove). Loaded both tasks' handoffs
(task-creation, generator, evaluator, documentation, process reflections), manifests, sessions 043/044,
the importer contract, the source (`DemoImporter.php`, `DemoContentHandler.php`, `AdminPages` panel,
`section-editor-kit.php` wiring, fixture JSON, both test suites), and `SectionRenderService::descendFields()`
for parity. Ran the open-coordination-note sweep and independent structural greps.

## Every Phase-7 focus area holds (all "What's Good")

1. **Recursive remap** — `remapFields()` mirrors `descendFields()` byte-for-byte on `sections`/`children`/`tabs`
   (orphan-skip, handle-match, values-nesting) + a documented additive `repeater` superset. NOT a flat
   scan. Live-exercised at nested depth: `callout.embeddedCta[0]`, `faq.detailTabs`, team `members[]`,
   `related-articles.articles[].post`. Evaluator grep of seeded `_sek_data` = 0 residual tokens.
2. **Single canonical write** — one `update_post_meta($pageId,'_sek_data',wp_slash(wp_json_encode($fixture)))`
   after remap; JSON string, `wp_slash`-wrapped, mirrors PostMeta line 47. Handoff records save() is
   `$_POST`-coupled / not reusable (the resolved open question), not omitted.
3. **Security** — both handlers: nonce-first then `manage_options`, consistently. Green PHPUnit rejection
   paths (missing/invalid/wrong-action nonce with `never()`-called service + unprivileged user) for both.
4. **Remove opt-in + marker-scoped** — single `->remove()` callsite (`handleRemove()`); no
   switch_theme/deactivation/uninstall hook; deletes only `_sek_demo_content`-marked entities; preserves
   the page (clears its `_sek_data`).
5. **Idempotency + media determinism** — slug/email/`_source_url` lookups before create; version-option
   guard; `isImported()` truthful; sideload from the plugin's own `demo-content/images/` (12 files,
   byte-identical to spec-assets), no spec-assets runtime dependency.
6. **Both themes + fixtures** — theme-neutral seed via shared ConfigLoader; A3 certifies byte-symmetric
   render; DemoImporterTest (fieldwork) + DemoImporterClassicThemeTest (classic) both green; block-12 uses
   `handle:'cta'`; envelope reproduced; static-map no-key parity (A4) survives (0 Maps refs in seed).
7. **Validations** — both `[php-test, browser]`, both suites (544 free + 257 premium), agent-browser (not
   Playwright), TS/lint-config correctly excluded, no red gate passed through (skt-7-1's curl fix).

## Findings (Decision 1)

- **Critical/High/Medium: none.**
- **L1** — nonce not `wp_unslash()`/`sanitize_text_field()`-wrapped before `wp_verify_nonce()`
  (DemoContentHandler.php:38, :71). Not exploitable; mirrors the pre-existing `ConfigFormHandler`
  convention. WPCS-idiom / array-input-robustness nit.
- **L2** — the created showcase page keeps its `_sek_demo_content` marker after `remove()`
  (DemoImporter.php:202); harmless residue (pages are never marker-queried). Optional: `delete_post_meta`
  the marker in `remove()`.

## Lessons (Decision 2)

- **Rec 1 (recommend Approve)**: sharpen `section-callsites-must-mirror-reconciliations-recursive-descent`
  (w5, keep weight) with the **write/seed-consumer + documented-additive-superset** application — the
  token→ID remap is the first write-consumer of the descend contract and legitimately opens `repeater`.
  skt-7-1 as reference. (This is the candidate the human-decision doc flagged.)
- **Rec 2 (recommend weigh / record as emerging)**: possible new low-weight (2) lesson — "mirror the
  canonical persistence write; do not call a `$_POST`-coupled saver programmatically." One instance so
  far; already captured in `deviation.md`. Promote only on a second occurrence.
- skt-7-1 prescribed lessons (recursive-descent w5, handoff-runtime-read w5) both genuinely applied +
  code-verified. skt-7-2 empty `lessons` array (noted, no invented alignment); handoff-runtime-read
  applied though unprescribed. skt-7-review empty array (noted).

## Template Catalogue (Decision 3)

- **Rec 1 (low)**: apply the recursive-descent lesson edit above (`lessons/index.yaml` entry +
  detail file).
- **Rec 2 (medium)**: add a `commands.json` docker/wp-cli note — plugin-bootstrap top-level globals
  (`$configLoader`) are NOT visible inside `wp eval`/`eval-file`; re-instantiate the service; prefer
  `docker cp` + `wp eval-file` over multi-line `wp eval CMD=`. Generator-suggested; cost a round-trip.
- Both manifests clean (standard-pipeline + general.md + deviation.md); no structural template deviations;
  the `importer-contract.md` static-context file was highly effective (preserve the pattern).

## Coordination notes

No new Phase-7 open notes. Two standing notes remain legitimately open and are **re-carried explicitly**
to the full-spec review: session-021 (skt-5-2, `useSvgSprite.tsx` icon-picker + manifest mismatch) and
session-023 (skt-5-4, sage `kitchen-sink.blade.php` `ksSwitch`). Both lie outside every remaining
implementation phase's edit scope; `skt-review-full` is their terminal sweep.

## Routing

- Decision 1 APPROVE → skip importer review-fix, go to documentation. (L1/L2 optional; "fix all" =
  `review-fix-all-scope` would include them.)
- Decision 2 / Decision 3 Approve-or-Modify entries → review-fix applies the lesson-index +
  `commands.json` edits inline even on the APPROVE code verdict.
- AVL: no new row closes (A1–A9 all Confirmed); the "canonical `_sek_data` writer?" open question is
  resolved (no reusable programmatic writer; importer mirrors PostMeta's write shape).
- Next AND final spec-designated trigger: **`skt-review-full`** (Phase 999). With Phase 7 approved, the
  spec is at closure.
