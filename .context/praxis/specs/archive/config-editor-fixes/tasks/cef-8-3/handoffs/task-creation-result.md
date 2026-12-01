# Task Creation Result — cef-8-3

## Task overview

cef-8-3 is the headline task of Phase 8: the first time in this spec that a section fixture is authored through the WCE config-editor UI rather than by hand-editing YAML. The generator creates a `kitchen-sink-arc-b.yaml` covering every field type from the Arc-A `kitchen-sink.yaml`, routes every field authoring through the config editor's forms, saves via the PHP YAML writer, and produces `arc-b-authoring-notes.md` documenting which fields authored cleanly, which blocked, which bugs surfaced, and how the new YAML compares structurally to the Arc-A reference. This task is the direct validation that the config-editor surface the whole spec was created to fix actually works end-to-end.

## Template catalogue patterns referenced

The generator prompt adapts `.claude/templates/generator/audit.md` as the structural spine — auditor framing, single-deliverable discipline, no-fix discipline for bugs surfaced outside scope, log-bugs-don't-fix behaviour, scope-containment via `git diff`. The DEPARTURE is that this task actively AUTHORS a YAML fixture; it is not pure audit. This is a catalogue-departure worth naming: `generator/ui-authoring-audit.md` would codify this shape (author-through-UI, log-bugs-surfaced, no-fix-for-surfaced-bugs, deliverable + fixture as dual output). Flagged in Concerns as a template catalogue recommendation for the Phase 8 review.

The paired runbook is `generator/authoring-procedure.md`, inspired by `generator/audit-procedure-template.md` but reshaped for the authoring flow: Step 0 prereqs, Step 1 coverage checklist derivation from Arc A, Step 2 open config-editor, Step 3 section-level meta, Step 4 per-field authoring (including the common-options coverage requirement — populate ≥ 3 field types with ≥ 1 common-option each), Step 5 Save, Step 6 structural comparison against Arc A, Step 7 main.yaml registration (conditional), Step 8 close browser, Step 9 verify scope containment, Step 10 write deliverable, Step 11 self-check. The deliverable structure doc (`generator/deliverable-structure.md`) names the required sections including the formal Recommendations-for-cef-8-4-and-cef-8-5+ handoff and the Arc-B success criteria checklist.

The evaluator is heavily adapted from `.claude/templates/evaluator/prompt.md`. Phase 1 mechanical checks are all `not-applicable` because the task's validations contain only `browser`. Phase 1 (of the adapted prompt) is the scope-containment hard gate — directory-targeted `git diff` checks cover the Arc-A fixture, the Arc-A Blade, the field-type YAMLs, `src/`, and the plugin includes. Phase 2 is deliverable completeness — structure check, Per-Field Authoring Log row count cross-reference against the saved YAML, common-options coverage verification, screenshot existence. Phase 3 is qualitative review — structural-comparison accuracy (the evaluator runs its own diff between the two YAMLs), coverage completeness, bug-surfacing discipline, recommendations actionability, no-fix discipline check (the generator's handoff must say "surfaced" not "fixed"), main.yaml registration check, and an OPTIONAL browser sanity-check (Phase 3g) that re-opens the new section in the config editor to confirm re-hydration works.

The documentation prompt uses `.claude/templates/documentation/deviation.md` as the default — cef-8-3 almost always has something novel to document (bug counts, interaction quirks, structural divergence). No downgrade path is provided because the authoring-notes deliverable ALWAYS records either bugs or divergences (or at minimum, the Arc-B vs Arc-A structural comparison, which is a novel observation).

## Validations rationale

The task's `validations: [browser]` matches the index entry. Rationale:

- `type-check`, `lint`, `test`, `build` — excluded because the task does not modify any TypeScript source. The save-side YAML writer is PHP (in-production code), not TypeScript. If the generator accidentally modifies a `.ts`/`.tsx` file, the evaluator's Phase 1 scope-containment catches it.
- `php-test` — excluded because the task does not modify PHP source. The save path is exercised by the browser round-trip (Save action via the config editor invokes `ConfigFormHandler` → `Yaml::dump` → filesystem write), but the evaluator does not run php-test separately; any PHP-side failure manifests as a Save failure that blocks the task's completion entirely.
- `lint-config` / `lint-config-field-types` — excluded even though the task CREATES a new section YAML. The config-editor's Save action is responsible for emitting a lintable YAML; if the output fails lint-config, that is a finding for cef-8-5+ (the save path has a bug). The evaluator could optionally run `npm run lint:config` in Phase 3 as a spot-check, but it is not in the canonical validations array.
- `browser` — REQUIRED. The task is defined by the browser-driven authoring flow. Without browser validation, nothing is exercised. The evaluator's Phase 3g re-opens the new section to verify re-hydration as the final smoke test.

This validations array is identical to cef-7-7's (the Arc-A verification pass), which mirrors cef-7-3's — the pattern is "browser-only validation for visible UX features that mechanical checks cannot assess".

## Prompt design choices

The generator prompt is optimised for **faithful Arc-A coverage + rigorous bug-surfacing discipline + explicit no-fix for surfaced bugs**. Three specific risk patterns:

1. **Silent fix of a surfaced bug.** The generator hits a form defect during authoring and is tempted to `git edit` the React component. The prompt's allowed-files list names every acceptable file by path; the evaluator's Phase 1 `git diff src/` hard-gate catches any React edit. The generator is explicitly told to "log the bug in authoring-notes and continue" — this is reinforced by the paired `generator/authoring-procedure.md` Step 4's bug-handling sub-procedure.

2. **Incomplete Arc-A coverage.** The generator authors a subset of Arc-A fields and claims success. The prompt instructs the generator to derive the coverage checklist from reading Arc-A's YAML directly (not from a hardcoded list in the prompt) and to enumerate every handle. The evaluator's Phase 2 row-count check cross-references the Per-Field Authoring Log against the Arc-A YAML.

3. **Structural-equivalence over-optimism.** The generator reports "structurally equivalent" when in fact multiple compound fields lost sub-keys. The evaluator's Phase 3a runs its own comparison between the two YAMLs, not taking the generator's claim at face value.

Two static context files (paired-procedure + deliverable-structure) follow the cef-7-1/cef-8-1 precedent. No other static context needed — Arc-A fixture, cef-8-1's audit deliverable, and cef-8-2's fix result are all runtime-read (handoff-runtime-read).

Predecessor Output names cef-7-8, cef-7-9, and cef-7-2's deviations so the generator correctly attributes current config-editor behaviour to those fixes rather than misclassifying them as new behaviours.

The `fixture-isolation-for-round-trip-tests` lesson is prescribed and named prominently — the prompt lists `kitchen-sink.yaml`, `kitchen-sink.blade.php`, `showcase.yaml`, and `content-22.yaml` by name as protected files. The `out-of-scope-validation` lesson governs the no-fix discipline for surfaced bugs.

The evaluator prompt is optimised for **scope-containment rigor + dual-deliverable verification**. The hard-gate is the `git diff` against the Arc-A fixture; a single byte of drift there is a fail. The deliverable is dual (YAML + markdown) and Phase 2 cross-references them. Phase 3 includes the evaluator's own structural comparison so the generator's claim can be independently verified — this is the most novel sub-phase and the one most likely to catch silent over-optimism.

The browser sanity-check (Phase 3g) is OPTIONAL by design. If Docker is running the evaluator should do it (re-hydration is the true final smoke-test), but if Docker is unreachable or agent-browser is unstable the evaluator can skip it without failing the task — the scope-containment + deliverable-completeness phases provide sufficient signal.

## Concerns and risks

- **`generator/audit.md` adapted for authoring is a known departure.** The catalogue does not currently have a `generator/ui-authoring-audit.md` pattern. If this task runs cleanly through Phase 8 review, flag as a template catalogue recommendation: promote the authoring-procedure + deliverable-structure + audit-template-with-active-YAML-creation shape to a first-class catalogue entry. The departure is documented in the manifest's customisations section.

- **Coverage-driven authoring may fail for ~35 field types in one session.** Authoring every Arc-A field through the config-editor UI is a long session: ~35 field types × (add field + populate ~5 sub-keys on average + 3 common-options on some) may hit agent-browser session instability. The procedure's Step 4 instructs reload + skip-and-continue on failure, and the authoring-notes "Fields blocked" section absorbs gaps. But if more than 5 fields are blocked, Arc B may be insufficient coverage for cef-8-4's verification to catch systemic save-path defects. Mitigation: the Summary section surfaces blocker count; if > 5, the human may decide to retry after cef-8-5+ fixes land.

- **Compound-field sub-key exhaustion.** `tabs`, `repeater`, `children`, `sections`, `block-padding`, `address`, `link`, `location`, `map` all have compound shapes. The generator must populate "enough" sub-keys to exercise the save path for each. "Enough" is judgement-call; the prompt says "enough to exercise the stored shape" but does not exhaustively enumerate. Risk: a compound field saves with fewer sub-keys than Arc A, falsely appearing structurally equivalent. Mitigation: the evaluator's Phase 3a structural comparison catches missing sub-keys.

- **main.yaml registration decision is author-discretion.** The prompt says "verify requirement before editing" but does not pre-determine whether registration is needed. If cef-8-3 skips registration and cef-8-4 cannot reach the section in the content-edit flow, cef-8-4 stalls. Mitigation: cef-8-3's authoring-notes Recommendations section MUST state whether registration is needed and, if registered, what was added; cef-8-4 reads this before starting.

- **Common-options coverage is "≥ 3 field types" — soft floor.** A generator that populates only 3 fields' common-options (the minimum) gives cef-8-4 thin coverage. The plan does not specify a harder floor. Trust the generator's Recommendations section to identify which common-options matter most for cef-8-4.

- **Save path idempotency unknown.** If the generator performs multiple Save actions (e.g., save-and-re-open during authoring), the YAML may accumulate state from multiple sessions. The procedure says "Save once at the end" but an accidental mid-session Save would not be caught mechanically. Mitigation: the authoring-notes Method section should state "Save was clicked exactly once at end-of-session"; the evaluator's qualitative review should spot-check this assertion.

- **cef-8-5+ tasks are not pre-authored.** Phase 8's rule-37 explicitly states cef-8-5+ fix tasks are authored AFTER cef-8-3 and cef-8-4 land by re-running `/create-tasks`. If cef-8-3 surfaces 6+ bugs, the human will need to decompose cef-8-5+ into a batch. The Recommendations section gives them the aggregate complexity to make that call.

- **Browser environment flakiness.** agent-browser sessions are brittle for long authoring flows. Session crashes, stale snapshot refs after scroll, and Radix combobox interaction quirks are well-known (cef-7-7 process reflections). The authoring-notes process reflection captures friction for future template improvements.

- **Thin validation coverage.** `validations: [browser]` means no type-check or build gate. A subtle bug in the saved YAML (e.g., invalid YAML syntax that slips past the PHP writer) would not be caught until cef-8-4 tries to load it. Acceptable risk: cef-8-4 IS the downstream validation. Mitigated post-phase-review by H1 (see Revisions below).

## Revisions applied post-phase-review

- **H1 (YAML validity gate in evaluator)**: Added a "YAML validity of the new fixture" subsection to the evaluator's Phase 2 Deliverable Completeness. Runs `npm run lint:config` (which walks every blocks YAML including the new kitchen-sink-arc-b.yaml) before Phase 3. Malformed YAML now fails cef-8-3 directly rather than silently breaking cef-8-4. Pre-existing unrelated lint errors are captured as out-of-scope observations.
- **L2 (failure recovery)**: Added a "Failure Recovery" section to the generator prompt distinguishing (a) pre-Save browser crashes (reload and re-author from scratch; no disk state), (b) post-Save session crashes with two recovery options (continue from saved state via admin edit URL, or `rm` and start over), (c) config-editor bugs that block a specific field (log as B-N, skip, continue). The generator records the recovery action in the authoring-notes Method section.
