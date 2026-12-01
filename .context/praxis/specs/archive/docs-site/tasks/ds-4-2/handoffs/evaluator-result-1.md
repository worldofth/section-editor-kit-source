# Evaluator Result: ds-4-2

Task: First capture pass against both showcase stacks (agent-browser, reduced-motion first,
absolute paths). `validations: [browser]` confirmed against
`.context/praxis/specs/docs-site/tasks/index.yaml` — legitimate for this shape (the browser
gate is verified in Phase Br against generator-recorded evidence, not re-run). No
docs-build/docs-test gate applies (additive PNG assets only); root TS/PHP suites
not-applicable (no source touched). No mechanical build run, per the task's own prompt.

# Mechanical Results
status:
  typecheck: not-applicable
  lint: not-applicable
  test: not-applicable
  build: not-applicable
  browser: passed
  overall: failed

## Phase S — Structural Verification

1. `ls -l docs-site/src/assets/screenshots/*.png` — 21 PNGs present, sizes 71KB–1.1MB, all
   non-trivial (no 0-byte/tiny file). Matches generator's claim of 21 captured.
2. `git status --porcelain` — new files are exactly: 21 PNGs under
   `docs-site/src/assets/screenshots/`, `handoffs/generator-result-1.md`,
   `handoffs/process-reflection-generator.md`, `handoffs/validation-evidence.md`, plus a
   modified `handoffs/index.yaml` (pipeline step-registration bookkeeping, not a manual
   generator edit — registers the generator step's completion). No committed showcase-theme
   fixture (`site/web/app/themes/starterkit-classic/**`, `.../starterkit/**`), no
   page/sidebar/skin edit, no `*.spec.ts` Playwright spec. Confirmed via a targeted `git
   status` grep for `spec\.ts|starterkit-classic|themes/starterkit` — zero hits. **Pass.**

## Phase Br — Browser Road-Test Evidence Verification (VERIFY, not re-run)

1. **The road-test happened.** `validation-evidence.md` records real bring-up
   (`make up SITE=free`/`SITE=premium`, `make ps`, `make isAccessible` → HTTP 200,
   `make permalinks`), a real demo-seed confirmation (Import/Re-import demo content button,
   `wp post list` confirming page id 4 "Fieldwork" / slug `starterkit-showcase`), and per
   capture the navigation URL and the `agent-browser screenshot` command with its resulting
   file size and a verified visual description. This is actual-tense reporting ("→ 155k
   PNG. Verified: …"), not "would capture" language. **Pass.**
2. **Determinism recorded.** `set media reduced-motion` and `set viewport 1920 1080` are set
   once at session start; the log states they persist across the session and are
   "re-confirmed after each `agent-browser close`/restart" (the Stack 2 bring-up explicitly
   opens with `agent-browser close` before `make up SITE=premium`). This is a session-level
   determinism claim rather than a per-capture restatement, but it covers every capture in
   both stacks — accepted as satisfying the reduced-motion requirement. **Pass.**
3. **Two-way manifest reconciliation.** Read `docs-site/src/assets/screenshots/manifest.yaml`
   (23 `id` entries) and cross-checked against the 21 on-disk PNGs:
   - All 21 non-deferred manifest entries (`editor-empty-state`,
     `editor-section-list-populated`, `editor-section-expanded-fields`,
     `editor-drag-handle-reorder`, `editor-duplicate-remove-confirm`,
     `editor-add-section-picker`, `editor-nesting-children`, `editor-nesting-tabs`,
     `editor-nesting-repeater`, `field-ux-post-object`, `field-ux-wysiwyg`,
     `field-ux-select`, `editor-source-json-view`, `editor-undo-redo-toolbar`,
     `editor-live-preview-split-pane`, `config-editor-section-list`,
     `config-editor-field-tabs-content-options`, `premium-section-usage-list`,
     `premium-mass-migration-admin`, `frontend-render-free-hero`,
     `frontend-render-premium-cta`) each resolve to a present, non-empty PNG at the
     manifest's recorded `path`.
   - The 2 remaining entries (`editor-inactive-fields-panel`, `premium-global-sections-list`)
     have no PNG — both are explicitly deferred-and-logged (see below).
   - Every one of the 21 on-disk PNGs maps to exactly one of the above manifest ids — no
     orphan images. **Pass.**
4. **Deferred shots logged.** Both deferred entries appear in `validation-evidence.md`
   ("Deferred shots (logged, not silently omitted)") and in `generator-result-1.md`
   (deviations 5–6) with a concrete reason and what a top-up pass needs
   (`editor-inactive-fields-panel`: demo has no orphaned values, needs an importer/dev-tool
   change to manufacture one; `premium-global-sections-list`: page unregistered because no
   `global.yaml` exists in the seeded showcase, needs a `global.yaml` + seeded
   `wp_sek_global_sections` rows). Both deferrals are `pre_approved: true` per the task's
   Deferred-shots clause. **Pass on the logging requirement** — see Phase Q for a content
   problem with the second deferral's wording.

## Phase Q — Qualitative Review

- **Recipe fidelity.** Spot-checked: `config-editor-field-tabs-content-options` — the
  manifest's stale `admin.php?page=sek-config&section=hero` URL was correctly identified as
  inert; the generator captured the real field-editor URL
  (`admin.php?page=sek-config-edit&type=section&path=hero.yaml`) and explicitly flagged the
  discrepancy as an ACTION FOR ds-4-1, rather than silently patching the manifest itself.
  Same pattern for the focused-viewport-vs-`selector: full` reconciliation on the editor
  detail shots. Correct behaviour, properly recorded. **Pass.**
- **consumedBy/description coherence.** Spot-checked several descriptions against the
  evidence's "Verified:" notes (e.g. `editor-nesting-tabs` → FAQ's Detail Tabs field;
  `editor-live-preview-split-pane` → 40/60 grid confirmed via `eval`). No gross mismatches.
  **Pass.**
- **Premium tier discipline — FAILS.** Ran the prescribed sweep:
  ```
  rg -in 'build-profile|feature.flag|global\.yaml|licen|activation|cross-plugin' \
    .context/praxis/specs/docs-site/tasks/ds-4-2/handoffs/validation-evidence.md
  ```
  This returns 3 hits (not a clean zero-match — `SWEEP_DONE exit=0`, not the required
  `exit=1`). The hits are real tier-mechanics exposition, not incidental noise:

  `handoffs/validation-evidence.md:200-205` (the `premium-global-sections-list` deferral):
  > "the Global Sections admin pages are GATED on a valid `global.yaml`
  > (`AdminPages::registerMenu()`: registered only when `$globalConfig !== null`)."

  The identical exposition is duplicated in `handoffs/generator-result-1.md:82-85`
  (deviation 6):
  > "Global Sections admin pages are gated on a valid `global.yaml`
  > (`AdminPages::registerMenu()`), which is absent in the seeded premium showcase."

  This directly violates the generator's own prompt (`generator/prompt.md` § Tier
  discipline): "do NOT annotate images or the evidence log with build flags, feature-flag
  groups, `global.yaml` gating, cross-plugin mechanics, or a licensing layer." Naming the
  specific config file and the specific gating class/method
  (`AdminPages::registerMenu()`/`$globalConfig !== null`) is exactly the tier-mechanics
  exposition the rule forbids — this is the same class of issue ds-2-2/ds-2-review treated
  as a High-severity gate (there, hits were acceptable only inside developer-facing code
  comments restating the constraint, never in reported/visible prose describing how the gate
  actually works). The deferral reason is a legitimate thing to log (the page is unavailable
  in this pass), but it must be stated without exposing the gating mechanism, e.g. "the
  Global Sections admin page is not available in the seeded premium showcase this pass" —
  no config-file name, no class/method, no `!== null` condition.

  **High finding — unresolved. Blocks `pass` per this task's verdict rules.**

## Phase Po — Skipped (per task prompt)

Project-bound capture-run evidence (this project's own showcase URLs, container names,
selectors) is the capture's legitimate subject, not portability leakage. Task exempt from
`three-layered-portability-discipline`. Recorded per instruction — no grep run.

# Qualitative Feedback

feedback:
  - issue: "Tier-mechanics leak: the `premium-global-sections-list` deferral reason in both `handoffs/validation-evidence.md` (lines 199-207) and `handoffs/generator-result-1.md` (deviation 6, lines 81-86) names the specific gating file (`global.yaml`) and the specific gating implementation (`AdminPages::registerMenu()`, `$globalConfig !== null`)."
    why: "Directly violates this task's own generator prompt's Tier-discipline clause ('do NOT annotate ... the evidence log with build flags, feature-flag groups, global.yaml gating, cross-plugin mechanics, or a licensing layer') and the project-wide product-tier-label-only convention established in ds-2-2/ds-2-review and reused by ds-3-2/ds-4-1. The mechanical sweep this task itself prescribes confirms it: `rg -in 'build-profile|feature.flag|global\\.yaml|licen|activation|cross-plugin' handoffs/validation-evidence.md` returns 3 hits (`SWEEP_DONE exit=0`), not the required clean `exit=1`."
    suggestion: "Rewrite the `premium-global-sections-list` deferral reason in both handoff files to state only that the Global Sections admin page/data is not available/seeded in this premium showcase pass, without naming `global.yaml`, `AdminPages::registerMenu()`, or the `$globalConfig !== null` condition. Re-run the sweep after editing and confirm it exits 1 (zero matches)."
    files: [".context/praxis/specs/docs-site/tasks/ds-4-2/handoffs/validation-evidence.md", ".context/praxis/specs/docs-site/tasks/ds-4-2/handoffs/generator-result-1.md"]

# Verdict
verdict: iterate
iteration: 1
next_step: generator
