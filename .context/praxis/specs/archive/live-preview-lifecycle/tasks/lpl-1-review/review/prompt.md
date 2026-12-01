# Review — lpl-1-review: Phase 1, Free-tier enablement

Conduct a single-phase code review of Phase 1 of the `live-preview-lifecycle` spec. Phase 1 is one
implementation task, `lpl-1-1`: flip `features.live-preview` to `true` in `build-profiles/free.yaml`,
flip the free-profile manifest assertion in `vite-plugins/feature-flags.test.ts`, and add a Yoast
debounce-rider test to `src/integrations/yoast/index.test.ts` (500ms window when the flag is true).
Produce a structured review report as the handoff artifact.

This prompt adapts the canonical phase-review methodology
(`.context/praxis/templates/review/phase-review.md`). The three-section spine and the pre-spine
headers below are the structural contract — honour them verbatim. The phase-specific focus areas in
"Phase 1 Focus" layer ON TOP of the spine (as Section 1 subsections or as the appendix); they do not
replace or flatten it.

## The three-section spine — non-negotiable

The report has three equally prominent sections, in this order, followed by the final decision:

1. **Section 1 — Code Findings** (severity-categorised: Critical `C{n}` / High `H{n}` / Medium `M{n}`
   / Low `L{n}`)
2. **Section 2 — Lesson Recommendations** (new lessons, weight adjustments, summary rewrites,
   deprecations, merges — or "no new lessons recommended" with rationale; the section still appears)
3. **Section 3 — Template Catalogue Recommendations** (template additions, modifications, or
   selection-guidance updates)

Do not collapse these into a flat numbered list, do not subordinate Section 2 or 3 under Section 1,
and do not omit a section because it is empty (an empty section keeps its heading and states the null
result). Section 2 must carry its two sub-headers (`### Prescribed vs Applied Analysis`,
`### Suggested Actions`); Section 3 must carry its four (`### Task Design Assessment`,
`### Manifest Summary` with the table, `### Pattern Observations`, `### Specific Recommendations`).

The pre-spine headers, in order before Section 1, are also mandatory: `## Summary`,
`## Changes Overview` (file table), `## Validation Results` (check table), `## What's Good`.
Findings use the severity-prefix-and-number scheme (`C1`, `H1`, `M1`, `L1`), never a continuous
`F-1, F-2…` scheme.

## Context loading

1. `tasks/index.yaml` — the `lpl-1-1` entry (status, complexity, `deviations`, `lessons`:
   `config-enablement`).
2. `progress/index.yaml` — filter for `lpl-1-1` sessions; read every matching `session-*.md` for the
   narrative (deviations, retries, lessons-applied).
3. `tasks/lpl-1-1/handoffs/task-creation-result.md` — the task author's intent (template combination,
   validations rationale, three named concerns) to assess against actual execution.
4. `tasks/lpl-1-1/handoffs/` — the generator-result, evaluator-result, and `process-reflection-*.md`
   files for what was implemented, what validated, and any friction.
5. `tasks/lpl-1-1/manifest.yaml` — template provenance for the Manifest Summary.
6. `spec.md` — Problem Statement, FR1 (free-tier enablement; the accepted Yoast 500ms tightening),
   Acceptance Criteria (the free-build criterion is this phase's), and the Assumption Validation Log
   (NO row is scoped to Phase 1 — see the premature-edit check below).
7. `project-plan.md` — the Phase 1 task description and its three gotchas (inert runtime manifest,
   flag-AND-per-post-type requirement, accepted debounce change).
8. `.context/praxis/research/live-preview-lifecycle/free-tier-surface.md` — the enablement inventory
   the task was authored against; use it to verify the change list was complete.
9. `.context/praxis/templates/composition-diagram.md` — the catalogue, to assess template usage.
10. `lessons/index.yaml` plus the detail file for `config-enablement`.
11. `config/commands.json` — validation commands.
12. Git: `git log --oneline` to find Phase 1's commit(s); `git diff <phase-start>..HEAD` for the
    changes (scope to remediation commits if this is a re-review and a prior report exists in
    `reviews/`).

## How to work

Review the diff across the standard dimensions (correctness, pattern consistency, test coverage —
security and performance are near-vacuous for a flag flip, but say so rather than skipping silently).
Run the validation gate from `config/commands.json` and record results in the Validation Results
table: `npm run type-check`, `npm run lint`, `npm run test`, `npm run build:free`,
`npm run build:premium`, `make test`, `npm run lint:config`. A red gate is a finding, never a pass,
regardless of cause (lesson `test-failures-never-out-of-scope`). Capture exit codes by redirecting
output to a logfile and reading `$?` directly (not via a `| tail` pipe).

Perform the lesson-alignment verification for `lpl-1-1`: what was prescribed (`config-enablement`),
what the progress session reports applying, and what the evidence shows — the lesson's application
here was informational (the prompt pre-stated the `main.yaml:1 preview: true` fact so no browser cycle
burned on enablement discovery); check the evaluator's browser evidence for whether that held.

### Phase 1 Focus — layer these on top of the spine

These are Section 1 subsections where they produce code-level findings, routed to Section 2/3 where
lesson- or catalogue-flavoured, or rendered under a `## Phase 1-Specific Analyses` appendix (after
Section 3, before the Recommendation) where they are phase-scoped verifications. Do NOT list them as
top-level peers of the three sections.

- **Flag-flip completeness and minimality.** The change should be exactly the YAML value plus the two
  test files. Confirm zero diff in `vite-plugins/feature-flags.d.ts`, `vite.config.ts`, `src/App.tsx`,
  and `src/integrations/yoast/index.ts` (both `__FEATURE_LIVE_PREVIEW__` declaration touchpoints
  pre-existed; the rider constant was already correct). Confirm no consumer of the runtime
  `feature-flags.json` manifest was added (`rg -n "flags.features" src/ vite-plugins/` should show no
  new call sites — the manifest is inert by design). Creep in any of these is a finding.
- **Free-bundle un-tree-shaking verification.** The flip's real effect is in the compiled free bundle.
  Verify the flip actually reached the free dist by content, not by file count: after a fresh
  `npm run build:free`, the marker `sek-editor--preview-active` must appear in the free main chunk —
  `rg -c 'sek-editor--preview-active' site/web/app/plugins/section-editor-kit/dist/assets/main-*.js`.
  That class name lives ONLY inside `App.tsx`'s `__FEATURE_LIVE_PREVIEW__ && previewEnabled` guarded
  two-column layout and is verified absent from the pre-flip free bundle, so its presence proves the
  editor-side preview surface un-tree-shook (its absence post-flip means the flip never reached the
  define layer — a finding). Do NOT use `sek-preview` as the marker (it pre-exists in the free dist
  via the ungated `preview-*.js` iframe entry plus one main-chunk occurrence), and do NOT anchor on
  dist file counts — `config/commands.json`'s "~3 JS files" note predates the lazy field chunks and
  is stale. A broken free build is likewise a finding. Record what you observed in the appendix.
- **Test-inversion quality.** The free-profile assertion flipped positive-direction (`.toBe(true)`),
  the premium assertion is untouched, and the OLD form is gone
  (`rg -Fn ".toBe(false)" vite-plugins/feature-flags.test.ts` scoped to the live-preview line must be
  clean). The new rider test must genuinely exercise the 500ms branch: `DEBOUNCE_WINDOW_MS` is an
  unexported module-level const evaluated at import time, so a valid test stubs the flag `true`, calls
  `vi.resetModules()`, dynamically imports `./index`, drives the debounce through the FRESH module
  instance, asserts behaviourally in the 500–1000ms discrimination window, and restores the stub in
  cleanup. A test asserting through the static imports (permanently on the 1000ms window) passes
  vacuously — that is a High finding, not a nitpick.
- **Browser-smoke evidence audit.** The evaluator's free-site smoke is this phase's acceptance
  evidence. Confirm the handoff/screenshots actually demonstrate the two-column layout AND the
  `/sek-preview/{id}/full` iframe loading on `free.sek.dev.tom-hopkins.com` for a `main` post-type
  entry — not merely that the editor mounted. Thin or ambiguous evidence is a finding.
- **Premature-AVL-edit check (inverted from the usual audit).** No Assumption Validation Log row
  (A1–A9) is scoped to Phase 1 — all nine validate in Phases 2–4. The usual "unadvanced row is a
  finding" rule therefore inverts: confirm all nine rows still read `Pending`, and flag any PREMATURE
  advancement as a Medium finding (the AVL is the contract; an advanced row without phase-scoped
  evidence corrupts it). Render the verdict in the appendix.
- **Yoast rider disposition.** Confirm the 500ms tightening survived as an accepted, documented
  behaviour change — nobody "fixed" it back, decoupled it from the flag, or added a config knob
  (FR1 accepts it as-is).

### Task design and template evolution

Compare `lpl-1-1`'s `task-creation-result.md` intent against execution: did the config-file-edit
backbone plus the in-file-precedent approach for the rider test fit? Did the generator hit the
fake-timer/fresh-module-instance risk the task author named as concern one, and if so, was the
prompt's mitigation (pointing at the in-file worked example) sufficient? Were the full-gate
validations right for a two-line config flip (the documented deviation from the variant's
`[type-check, lint]` norm)? Read the `process-reflection-*.md` files and aggregate friction into
Process Observations. Surface template-catalogue recommendations in Section 3 with template path,
proposed change, evidence (task ID + specific observation), and priority. Populate the Manifest
Summary table from `manifest.yaml`.

## Recommendation

Close with `## Recommendation: APPROVE | REQUEST_CHANGES | BLOCK` and a rationale. APPROVE if the
changes are sound (minor issues deferrable); REQUEST_CHANGES if findings should be fixed before
Phase 2 builds on this surface; BLOCK only for a Critical (hard to imagine for this phase — a broken
free build shipping would qualify) — in which case name `lpl-1-1` as the task to mark `failed`.

## Output

Save the report to `{spec_path}/reviews/phase-1-review.md` (or `phase-1-re-review.md` if a prior
report exists — preserve the original). Then write a brief process reflection to
`handoffs/process-reflection-review.md` per
`.context/praxis/templates/handoff/process-reflection.md`.
