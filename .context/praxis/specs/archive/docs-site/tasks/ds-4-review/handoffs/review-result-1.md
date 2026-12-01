# Code Review: docs-site - Phase 4: Screenshot manifest + capture

## Summary

Phase 4 makes the docs site's screenshots a first-class, drift-resistant deliverable. Two tasks:

- **ds-4-1** authored `docs-site/src/assets/screenshots/manifest.yaml` (a 23-record two-way capture
  index) and `RECIPE.md` (the reproducible capture procedure). No images; a YAML+markdown contract.
  `validations: []` (no mechanical gate — the YAML-parse check lives inside the evaluator's Phase S).
- **ds-4-2** ran the first end-to-end capture pass against both live showcase stacks (free
  `starterkit-classic`, premium `starterkit`) via `agent-browser` with reduced-motion determinism and
  absolute output paths, producing 21 non-empty PNGs, deferring 2 shots with logged reasons, and
  recording a road-test evidence log. `validations: [browser]`, realised as a generator-recorded
  road-test the evaluator VERIFIES rather than re-runs (correct for this asset shape).

The phase's core contracts all hold: the manifest parses with every record carrying all six fields; the
recipe leads with both load-bearing reproducibility guards; the manifest reconciles two-ways against the
on-disk PNGs (21 present, 2 deferred-and-logged, zero orphans); captures were driven with agent-browser
(no Playwright spec); no committed showcase-theme fixture was edited; premium prose is tier-label-only;
and assets live outside the routed content collection. Findings are limited to one Medium (a recipe
reconciliation surfaced at capture time was recorded but not carried forward via the coordination-note
register, leaving one manifest URL known-wrong) and two Lows (a stale draft header, and an untracked
cosmetic deprecation-banner blemish on the admin shots). No Critical or High findings.

## Changes Overview

| File | Changes | Assessment |
|------|---------|------------|
| docs-site/src/assets/screenshots/manifest.yaml | +364 (new) | PASS (see M1: one record's URL not reconciled; L1: stale header) |
| docs-site/src/assets/screenshots/RECIPE.md | +151 (new) | PASS |
| docs-site/src/assets/screenshots/*.png | +21 new PNGs (71 KB–1.1 MB) | PASS |
| ds-4-1 handoffs + progress/session-012.md + index bookkeeping | new | PASS |
| ds-4-2 handoffs (+ validation-evidence.md) + progress/session-013.md + index bookkeeping | new | PASS |

Git scope is clean: the two phase commits (`4e281008` ds-4-1, `07ec5b86` ds-4-2) touch only the manifest,
recipe, PNGs, task handoffs, progress sessions, and index bookkeeping. No source, page, sidebar, skin,
fixture, or `*.spec.ts` file was touched. Working tree is clean at review time.

## Validation Results

Phase 4's gates differ from the base template's mechanical gates; irrelevant rows are marked N/A rather
than emitted as spurious PASS/FAIL.

| Check | Status | Notes |
|-------|--------|-------|
| Type-check | N/A | ds-4-1/ds-4-2 touch no source; nothing to type-check |
| Lint | N/A | no source touched |
| Tests | N/A | no source touched |
| Build | N/A | no source touched |
| docs-build | N/A | no built page imports the manifest or the PNGs yet (assets are additive; consumed only when content phases embed them) |
| docs-test | N/A | same rationale as docs-build |
| browser (ds-4-2) | PASS | Verified from recorded evidence, not re-run (see Appendix A). `validation-evidence.md` records `set media reduced-motion` + `set viewport 1920 1080` at session start, re-confirmed after each `agent-browser close`; per-capture URL/command/result recorded; 21 present non-empty PNGs; 2 deferred-and-logged; zero orphans. Evaluator passed iteration 2. |
| ds-4-1 mechanical gate | N/A | `validations: []`; YAML-parse verified independently at review time (Appendix A) — 23 records, all six fields, unique ids, `reducedMotion: true` on every record |

## What's Good

- **Two-way reconciliation is clean and independently confirmed.** All 23 manifest ids map to either a
  present non-empty PNG (21) or an explicitly deferred-and-logged entry (2); every on-disk PNG maps back
  to a manifest id; no orphans (Appendix A). This is the phase's acceptance contract and it holds.
- **Both load-bearing reproducibility guards lead the recipe.** RECIPE.md carries the determinism rule
  (`set media reduced-motion` first, §"Determinism rule — first, load-bearing") and the absolute-path /
  `--full`-before-path discipline with the explicit "`--full-page` silently fails" warning (§"Screenshot
  command"), plus `snapshot -i`/`-s` scoping, one-stack-at-a-time, and a "To add a new record" convention.
- **Honest capture reporting.** The evidence log records real captures in actual tense with per-shot
  navigation, command, and a verified-content note — not "would capture" prose. Client-side edits
  (headline, post-object re-select, synthetic drag, remove→cancel) were each undone or discarded on
  reload; nothing was saved to the DB, upholding fixture isolation via the browser path.
- **Deferrals and data gaps were surfaced, not buried.** Both un-captured shots carry a concrete reason
  and a top-up-pass description, are recorded as pre-approved deviations in `tasks/index.yaml`, and
  survive as a `COORDINATION-NOTE (open)`. The premium usage-index data gap (empty ranked table) was
  diagnosed to the REST layer and carried forward against `UsageIndexer.php` rather than passed off as a
  UI bug.
- **The manifest-recipe discrepancy was recorded, not silently applied** — exactly the discipline the
  task asked for (live UI authoritative; discrepancy recorded for ds-4-1 reconciliation). The only gap is
  in the carry-forward mechanism, not the discipline (M1).
- **Tier discipline held under an evaluator catch.** Iteration 1 found a High tier-mechanics leak in the
  `premium-global-sections-list` deferral prose (named `global.yaml` + a registration method + gate
  condition); the generator rewrote it to surface-name-and-reachability only, and the re-run sweep went
  clean. The adapted evaluator earned its keep.

---

## Section 1: Code Findings

### Critical (C)

None.

### High (H)

None.

### Medium (M)

**M1 — A capture-time recipe discrepancy was recorded but not carried forward via the coordination-note
register, leaving one manifest `source.url` known-wrong and unowned.**
`docs-site/src/assets/screenshots/manifest.yaml:283` — `config-editor-field-tabs-content-options` records
`source.url: …/admin.php?page=sek-config&section=hero`. At capture time ds-4-2 discovered this URL is
inert — the `section=` param just re-renders the section list; the real field-editor URL is
`…/admin.php?page=sek-config-edit&type=section&path=hero.yaml` (`validation-evidence.md:54-65`). Per the
task design (live UI authoritative; discrepancy recorded, not silently applied), ds-4-2 correctly did NOT
edit the manifest — but it filed the correction only as prose ("ACTION FOR ds-4-1") in the evidence log.
ds-4-1 is already closed, so that action has no owner, and no `COORDINATION-NOTE (open)` carries it
forward. The manifest therefore ships a URL that does not reproduce its own captured shot — a direct
degradation of the spec's "every capture is reproducible from its recorded recipe" thesis for that entry.
The same class of un-carried-forward drift affects the softer `selector` reconciliations recorded at
`validation-evidence.md:118-124,213-215`: several editor-detail entries record `selector: full` but were
captured as focused viewport frames, and the two premium entries with CSS selectors
(`#sek-section-usage-list`, `#sek-mass-migration-admin`) were captured full-page because
`agent-browser screenshot` cannot scope to a selector — so those `source.selector` values do not describe
how the shot was actually taken. **Failure scenario:** a future reshoot (ds-9-1 top-up, or a redesign)
that trusts the manifest opens `page=sek-config&section=hero`, lands on the section list instead of the
field editor, and cannot reproduce `config-editor-field-tabs-content-options` from its recorded recipe;
the correction is recoverable only by reading a closed task's evidence log. **Fix (route to review-fix):**
either apply the reconciliations to the manifest now (update the one URL; adjust the drifted `selector`
values to `full` where a full-page shot is what was taken, or note the tool constraint inline), or emit a
`COORDINATION-NOTE (open)` naming ds-9-1 as the owner so the register carries the correction the way it
carries the two deferred shots. The base template's coordination-note register exists precisely so a
deferred cross-scope correction cannot be silently lost across phases.

### Low (L)

**L1 — Manifest header comment is stale after the capture pass.**
`docs-site/src/assets/screenshots/manifest.yaml:17-23` still reads "This is a DRAFT manifest (task
ds-4-1). No images have been captured yet — ds-4-2 runs the first capture pass…". After ds-4-2, 21 of the
23 images exist. ds-4-2 correctly did not edit ds-4-1's deliverable, so this is expected residue rather
than a mistake — but the comment now misleads a reader. Fold the header refresh into the same ds-9-1
reconciliation pass that resolves M1 (drop the "DRAFT / no images captured yet" framing; note the two
deferred entries).

**L2 — The PHP-deprecation banner on ~17 admin captures is noted in prose but not carried forward as a
tracked top-up item.** `validation-evidence.md:18-24` records that every wp-admin capture (both stacks)
carries 2–3 PHP 8 `Deprecated:` notices at the top of the frame from `WP_DEBUG_DISPLAY` being on in the
dev Bedrock env (not an SEK bug), and flags a production-quality re-capture with
`WP_DEBUG_DISPLAY=false`. That is the right call, but unlike the two deferred shots and the usage-index
gap it is not registered as a `tasks/index.yaml` deviation or a `COORDINATION-NOTE (open)` — so the
eventual production re-capture (ds-9-1) has no register entry prompting it to re-shoot the admin surfaces
cleanly. Add a one-line carry-forward so the cosmetic blemish is not silently inherited by the content
phases that embed these shots. (Cosmetic only; the first-pass images remain usable.)

### Process Observations

#### Common Friction Points

- **`agent-browser screenshot` has no CSS-selector scoping** (full-page or viewport only), unlike
  `snapshot -s`. This forced element-selector manifest entries (`#sek-…`) to be captured full-page and
  detail shots to be framed via `eval(scrollIntoView)` + viewport capture
  (`process-reflection-generator.md:20-23`). This is the root cause of the `selector` drift folded into
  M1 — the manifest's `selector` field can encode a scoping the tool cannot honour.
- **Premium theme build path is broken in this environment** (`make npm SITE=premium run build` →
  `npm: command not found` in `sek_premium_php_cli`, and the Makefile's `THEME_DIR=sage` ≠ the active
  `starterkit` theme). The generator correctly confirmed the committed vite build already renders and
  touched no theme files (`validation-evidence.md:97-106`). A real Makefile defect, out of scope for a
  docs capture pass but worth a plugin-side follow-up.
- **`agent-browser drag` is atomic** (no mid-drag frame); the drag-handle shot required dispatching
  synthetic PointerEvents to hold the drop-target state, then verifying the drag did not commit. Fiddly
  but handled cleanly.

#### Effective Patterns

- One-stack-at-a-time bring-up (`make up/ps/isAccessible/permalinks SITE=<site>`) avoided the shared-docker
  race exactly as RECIPE.md prescribes; the idempotent admin Import-Demo button seeded both stacks without
  guessing post ids.
- Session-level determinism/viewport set once and re-confirmed after each `close` — a low-ceremony way to
  guarantee every shot in the session inherits reduced-motion.
- Diagnosing the usage-index gap via the page's own localized REST nonce (after `wp db query` hit a
  self-signed-cert TLS error) turned a dead end into a precise root-cause carry-forward.

#### Prompt Improvement Recommendations

- The capture-pass generator/documentation prompt should require emitting a `COORDINATION-NOTE (open)`
  for any manifest-recipe discrepancy surfaced-but-not-applied, symmetrically with the existing
  deferred-shot carry-forward requirement. The prompt currently guards deferred shots with the register
  but leaves recipe reconciliations as free-prose "ACTION FOR ds-4-1", which is how M1 arose. See Section 3
  Recommendation 2.

---

## Section 2: Lesson Recommendations

### Prescribed vs Applied Analysis

- **ds-4-2 — `live-user-reproductions-belong-to-agent-browser-not-playwright` (weight 4, prescribed).**
  Three-step verification:
  1. *Prescribed*: present in `tasks/index.yaml` ds-4-2 `lessons`.
  2. *Self-reported*: `progress/session-013.md:41` and the generator handoff both claim the entire
     21-capture pass ran through agent-browser with no Playwright spec authored.
  3. *Code evidence*: 21 PNGs added via `agent-browser screenshot`; `git status`/commit diff shows no
     `*.spec.ts` anywhere in the phase; determinism set with `agent-browser set media reduced-motion`.
  **Confirmed — genuinely applied, no contradiction.** The lesson was load-bearing preventively: a live
  two-showcase capture is exactly the "wrong-tool drift toward Playwright" shape the lesson names, and the
  task closed it structurally (the `# MAIN-THREAD EXECUTION` block keeps the capture inline so
  agent-browser is not auto-denied).
- **ds-4-2 — `fixture-isolation-for-round-trip-tests` (weight 5, browser-path clause; applied though not
  in the `lessons` array).** `session-013.md:42-43` and the evaluator's Phase S both assert no committed
  showcase-theme fixture (`site/web/app/themes/starterkit-classic/**`, `.../starterkit/**`) was edited;
  the review's own `git status` fixture-edit sweep returned zero. **Confirmed effective** — the generator
  even abandoned the Inactive-Fields shot rather than manufacture orphaned state through a fixture edit.
- **ds-4-1 / ds-4-2 — `test-failures-never-out-of-scope` (weight 5, load-bearing, not in either array).**
  For ds-4-1 it drove the YAML-parse-must-be-green gate (session-012.md:62-64); for ds-4-2 it drove
  logging the premium data gaps and the broken `make npm` as deviations/findings rather than passing them
  through (session-013.md:45). Effective in preventive mode.

### Suggested Actions

- **New lesson (recommend): `capture-evidence-verified-not-re-run-for-asset-gates` (weight 2, category
  testing).** Summary candidate: "When a `[browser]`-gated task's deliverable is a set of captured assets
  (PNGs) rather than code, the browser gate is the generator's recorded road-test evidence that the
  evaluator and reviewer VERIFY — determinism recorded, two-way manifest↔on-disk reconciliation, deferred
  shots logged — not a re-run; docker/agent-browser are not assumed available at evaluator/review time."
  **Rationale to recommend now:** this shape recurs immediately — ds-5-1 (getting-started walkthrough,
  `browser`) and ds-9-1 (deploy verification + top-up capture, `browser`) both carry the same gate, and
  ds-9-1 will re-run this exact manifest↔image reconciliation. Capturing the discipline as a lesson lets
  those tasks cite it rather than re-derive it. (Closely related to the Section 3 template note; the
  lesson is the execution discipline, the template note is where it lives in the evaluator prompt.)
- **No new lesson for the two-way-index-as-drift-resistance idea.** It is a sound architectural choice but
  spec-local (this manifest's `consumedBy` field), not a recurring cross-spec discipline; a template
  observation in Section 3 is the better home. Recording here so the candidate is dispositioned, not
  dropped.
- No weight adjustments, summary rewrites, deprecations, or merges warranted this phase.

---

## Section 3: Template Catalogue Recommendations

### Task Design Assessment

- **ds-4-1** (`generator/general.md` as manifest-schema + recipe brief; `evaluator/prompt-markdown-only.md`;
  `documentation/standard.md`). *Prompt effectiveness*: high — the six-field record schema was stated
  verbatim in the prompt and the draft set was read at runtime from plan §6 + research §2, so the
  generator did not reverse-engineer either; the output covers all ten plan families and all three
  confirmed premium surfaces. *Prompt issues*: one benign iterate — iteration 1 left a dangling
  cross-reference (manifest comment pointed at a "topped up per-type" convention RECIPE.md did not yet
  document); iteration 2 added the "Field UX representative set" section. Low-cost, correct catch.
  *Template usage*: `prompt-markdown-only.md` fit; the standalone YAML-parse check folded into Phase S was
  the right home for a `validations: []` deliverable that must still parse. *Validations accuracy*:
  `[]` is correct (no built page imports the file yet); parse-verification-in-evaluator is the right
  substitute.
- **ds-4-2** (`generator/general.md` as a capture-orchestration brief with a staged
  `capture-environment.md`; `evaluator/prompt-markdown-with-browser-roadtest.md` adapted to a PNG-asset
  deliverable; `documentation/deviation.md`). *Prompt effectiveness*: high — the prompt read the manifest
  at runtime as the authoritative list, treated live UI as authoritative over stale recipe, and enforced
  the three silent-failure guards (absolute path, `--full`-before-path, reduced-motion-first) plus
  fixture-isolation and deferred-shot logging. The `# MAIN-THREAD EXECUTION` structural convention
  correctly pre-empted the agent-browser-auto-deny trap. *Prompt issues*: the one gap that produced M1 —
  the prompt guards *deferred shots* with a `COORDINATION-NOTE (open)` carry-forward but does not extend
  the same guard to *recipe discrepancies surfaced-but-not-applied*, so the config-editor URL reconciliation
  fell through as free prose. *Template usage*: the roadtest evaluator adaptation fit well (see below).
  *Validations accuracy*: `[browser]` (a `tasks/index.yaml` convention, not a commands.json token),
  realised as verify-not-re-run, was correct and the evaluator dispositioned the inapplicable base phases
  (Phase P, Behavioural-S) as N/A rather than dropping them.

### Manifest Summary

| Task | Base Pipeline | Customisations | Template Deviations |
|------|--------------|----------------|---------------------|
| ds-4-1 | generator/general.md + evaluator/prompt-markdown-only.md + documentation/standard.md | schema embedded verbatim in prompt; draft set read at runtime from plan §6 + research §2; YAML-parse check folded into Phase S; Phase Po skipped (project-bound) | None structural; one benign iterate (dangling cross-ref, fixed iter 2) |
| ds-4-2 | generator/general.md (capture-orchestration) + evaluator/prompt-markdown-with-browser-roadtest.md + documentation/deviation.md | evaluator adapted from SKILL-edit origin to PNG-asset capture (Phase Br two-way reconcile, VERIFY-not-re-run); Phase P + Behavioural-S marked N/A; `# MAIN-THREAD EXECUTION` block on the generator step; `capture-environment.md` static context | Deviations recorded: 1 data-gap (premium usage index) + 2 deferred shots (all pre-approved except the data gap) |

### Pattern Observations

- **Customisation candidates**: The `evaluator/prompt-markdown-with-browser-roadtest.md` template was
  adapted (not used as-is) for ds-4-2 — the only capture/asset task this phase. Not yet a 2+-task pattern,
  but ds-9-1's top-up capture will re-adapt the same template, so it is a near-term candidate (see
  Recommendation 1).
- **Context removal candidates**: none — `capture-environment.md` was actively used (bring-up, seed,
  container names, command surface all consolidated from four sources per the generator reflection).
- **Optional step candidates**: none this phase.
- **Handoff format candidates**: `validation-evidence.md`'s per-capture log was parseable and load-bearing
  for the evaluator's Phase Br; the only weakness is that recipe-reconciliation actions were recorded as
  free prose rather than as a structured carry-forward (root of M1) — a format hardening, not a rewrite
  (see Recommendation 2).

### Specific Recommendations

**Recommendation 1** (priority: medium)
- **Template**: `.context/praxis/templates/evaluator/prompt-markdown-with-browser-roadtest.md` §
  (add a new subsection, e.g. `## Adaptation: PNG / captured-asset deliverables`)
- **Change**: Document the PNG-asset-capture adaptation this phase proved: Phase Br reconciles the
  capture manifest two ways against the on-disk assets (every manifest id → present non-empty file or a
  logged deferral; every file → a manifest id; non-empty = non-zero size to catch silent
  repo-relative/`--full-page` write failures), verifies determinism evidence + deferred-shot logging, and
  VERIFIES rather than re-runs; Phase P and Phase Behavioural-S are marked N/A with a one-line rationale
  (no prose/SKILL surface to audit) rather than dropped.
- **Evidence**: ds-4-2 adapted the template ad hoc and it worked — the two-way reconciliation confirmed
  the 21/2/0 split independently and Phase Q caught the iteration-1 tier-mechanics leak that a plain
  markdown evaluator would have passed. ds-9-1 (deploy verification + capture top-up, `browser`) will need
  the same adaptation.
- **Rationale**: Codifying the adaptation lets ds-9-1 mirror rather than re-derive it, and gives future
  capture/asset-producing tasks in other specs a named home. Pairs with the Section 2 lesson candidate.

**Recommendation 2** (priority: medium)
- **Template**: `.context/praxis/templates/documentation/deviation.md` § "Coordination-Note
  Carry-Forward Register" (and the capture-pass generator brief that ds-4-2 used)
- **Change**: Require that any *recipe/source discrepancy surfaced at capture time but deliberately not
  applied* (because the manifest is a predecessor task's deliverable, outside the capture task's edit
  boundary) be emitted as a `COORDINATION-NOTE (open)` with a named owner — symmetrically with the
  existing deferred-shot carry-forward requirement. State it explicitly so a reconciliation cannot be
  filed as free prose ("ACTION FOR <closed-task>").
- **Evidence**: ds-4-2 correctly recorded the `config-editor-field-tabs-content-options` URL discrepancy
  as "ACTION FOR ds-4-1", but ds-4-1 was already closed and no register entry carried it forward, leaving
  `manifest.yaml:283` shipping a URL that does not reproduce its shot (finding M1). The deferred-shots
  path used the register correctly; the recipe-reconciliation path did not, because the template only
  guards the former.
- **Rationale**: The coordination-note register exists precisely so a deferred cross-scope correction
  survives across phases; extending it to recipe reconciliations closes the exact gap that produced M1.

---

## Phase 4-Specific Analyses

### Appendix A — Capture-Reproducibility Verification

Evidence + on-disk verification, run independently at review time. Not a live re-capture (docker /
agent-browser not assumed available; the phase's VERIFY-not-re-run discipline carries here).

**A.1 Manifest parses + record completeness — PASS.**
```
cd docs-site && node -e 'const y=require("yaml"),fs=require("fs");
  const d=y.parse(fs.readFileSync("src/assets/screenshots/manifest.yaml","utf8"));
  … assert each record has id/description/source{url,viewport,selector,reducedMotion}/path/consumedBy'
→ records: 23 | unique ids: true | bad fields: 0
```
All 23 records carry the six fields; every `source.reducedMotion` is `true`; ids are unique. (Reproduces
focus area 1's completeness check independently of the generator's count.)

**A.2 Two-way reconciliation — PASS.**
```
ls -l docs-site/src/assets/screenshots/*.png   → 21 PNGs, 70,926 B (premium-section-usage-list)
                                                  … 1,138,355 B (frontend-render-premium-cta); none 0/tiny
rg '^\s*- id:' … manifest.yaml                  → 23 ids
```
- Every manifest id → a present non-empty PNG at its recorded `path`, **except** the two explicitly
  deferred-and-logged entries: `editor-inactive-fields-panel` (no orphaned values seedable without a
  fixture edit) and `premium-global-sections-list` (admin page not reachable in the seeded showcase;
  error-page PNG was deleted, not left masquerading).
- Every on-disk PNG → a manifest id. **Zero orphan images.**
- Non-empty confirmed by non-zero size (guards the silent `--full-page`/repo-relative write failure).

**A.3 Determinism evidence + recipe↔manifest match — PASS (with M1 caveat).**
- `validation-evidence.md:11-16` records `agent-browser set media reduced-motion` + `set viewport
  1920 1080` at session start, re-confirmed after each `close` — covers every capture in both stacks.
- Sampled `frontend-render-free-hero`: evidence url `/starterkit-showcase/`, full, matches manifest
  `source`. Sampled `premium-section-usage-list`: evidence `admin.php?page=sek-pro-section-usage`,
  matches manifest.
- **Caveat (M1):** `config-editor-field-tabs-content-options` — manifest `source.url`
  (`page=sek-config&section=hero`) does NOT match the URL actually used
  (`page=sek-config-edit&type=section&path=hero.yaml`); the discrepancy is recorded in the evidence log
  but not reconciled into the manifest nor carried forward. Several `selector: full` values and the two
  `#sek-…` selectors also drift from the actual capture method (tool cannot scope to a selector).

**A.4 Deferred-shot disposition — all open notes dispositioned:**
| Open note (source) | Disposition |
|---|---|
| `[ds-4-2] manifest.yaml — editor-inactive-fields-panel + premium-global-sections-list deferred` (session-013.md:56) | **Re-carry (accept as ds-9-1 top-up carry-forward).** Both are deferred-and-logged with pre-approved status and concrete top-up requirements (importer must seed orphaned value; premium showcase must be seeded so Global Sections is reachable). Legitimately deferred to a not-yet-run phase; survives to the next review's sweep. |
| `[ds-4-2] UsageIndexer.php — usage-detection format vs showcase _sek_data mismatch` (session-013.md:62) | **Re-carry explicitly.** Points at `site/web/app/plugins/sek/src/UsageIndexer.php` — plugin source entirely outside the docs-site spec's edit boundary. Not fixable in this phase; the two premium usage surfaces are usable as empty-state first-pass images. Remains open for a plugin-side task / ds-9-1 top-up. |

No planned family was dropped without a deferral note (focus area 4 clean): all ten plan §6 families and
all three confirmed premium surfaces have manifest entries; the two un-captured ones are the deferrals
above.

**A.5 Tier-discipline sweep — clean (see note).**
```
rg -in 'build-profile|feature.flag|global\.yaml|licen|activation|cross-plugin' \
   docs-site/src/assets/screenshots/ …/ds-4-2/handoffs/validation-evidence.md
→ 2 hits, both RECIPE.md:30-31
```
The two hits are the guardrail rule text itself (RECIPE.md's "To add a new record" clause *listing* the
forbidden mechanics as the prohibition), not a tier-mechanics explanation. `validation-evidence.md` and
the ds-4-2 handoffs return zero — matching the evaluator's iteration-2 clean sweep. No leak.

**A.6 git status / tool discipline — PASS.**
- `git status --porcelain` → clean (all committed). Phase commits `4e281008`/`07ec5b86` add only the
  manifest, recipe, 21 PNGs, handoffs, progress sessions, and index bookkeeping.
- No `*.spec.ts` anywhere in the phase (agent-browser, not Playwright — lesson honoured).
- No committed edit under `site/web/app/themes/starterkit-classic/**` or `.../starterkit/**` (fixture
  isolation intact).
- Placement (focus area 9): manifest + PNGs live under `docs-site/src/assets/screenshots/`, OUTSIDE the
  routed `docs-site/src/content/docs/` collection. **PASS.**

**Assumption Validation Log (reviewed, no row changes for Phase 4).** Phase 4 closes no AVL row: A1 is
ds-3-1's (Confirmed), A2/A3/A5 are other-phase concerns, and A4 (getting-started reproduces against
`starterkit-classic`) is owned by ds-5-1. `session-013.md:47-49` explicitly states no AVL rows are scoped
to close in ds-4-2 and does NOT credit A4 to the capture pass — no over-claim (focus area / AVL section
clean).

---

## Recommendation: APPROVE

The phase's load-bearing contracts all hold under independent verification: the manifest parses with full
six-field completeness, the recipe leads with both silent-failure guards, the manifest reconciles two-ways
against the on-disk PNGs with zero orphans and two properly-logged deferrals, captures were driven with
agent-browser (no Playwright), no fixture was corrupted, premium prose is tier-label-only, and assets sit
outside the routed content collection. There are no Critical or High findings.

The one Medium (M1) is a real reproducibility defect in a single manifest record plus the process gap that
let it through, but it is recoverable (the correct URL is recorded in the evidence log) and naturally
belongs to the ds-9-1 reconciliation/top-up pass that already owns the two deferred shots and the
selector drift. The two Lows are cosmetic/bookkeeping. None block the phase.

Recommend **APPROVE**, with M1 + L1 + L2 routed to the ds-9-1 top-up pass (or a light review-fix if the
manifest is to be corrected before then), and the two Section 3 template recommendations applied so the
recipe-reconciliation carry-forward gap does not recur in ds-9-1.
