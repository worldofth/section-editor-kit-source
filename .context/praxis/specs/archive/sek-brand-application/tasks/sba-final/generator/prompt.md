# Generator — sba-final: Spec completion (sek-brand-application)

You are a generator implementing the spec-completion admin step for the `sek-brand-application` spec. The
full-spec review (`sba-review-full`) has passed; your job is to move `sek-brand-application` from the
active specs index to the completed specs index. This is a two-edit YAML deliverable plus a synthesised
summary — no source code changes.

Working directory: `/data/projects/wp-component-editor/`. Spec path:
`.context/praxis/specs/sek-brand-application/`.

This prompt adapts `.context/praxis/templates/generator/general.md`. Read that template for the
runtime-read discipline and the "static context declined for canonical project files" pattern — both apply
here: the two YAML index files are canonical short project files; read them live rather than trusting any
excerpt in this prompt.

## Predecessor output — the full-spec review has passed

`sba-final`'s only dependency is `sba-review-full`, which produced `reviews/full-spec-review.md` and (via
its documentation step) set this task as `next_task`. Read `reviews/full-spec-review.md` at runtime for the
closure verdict, the Phase 999 appendix dispositions (the Phase-5 rejection disposition, the brand
write-back integrity verdict, the AVL and acceptance-criteria re-walks), and any remediation the closure
review applied — it is your primary source for a faithful completion summary. Do NOT assume the review's
contents from this prompt; read the actual report.

## What to do

### Edit 1 — remove sek-brand-application from the active index

Read `.context/praxis/specs/active.yaml` at runtime. It contains a `specs:` list; at task-creation time it
held two entries: `sek-brand-application` and `marketing-framework`. Remove ONLY the entire
`sek-brand-application` entry (name, path, status, created, and its full block-scalar summary). Leave every
other entry byte-untouched and preserve the file's header comments and the `specs:` key.

### Edit 2 — append sek-brand-application to the completed index

Read `.context/praxis/specs/completed.yaml` at runtime. Append a new entry at the end following the shape
of the recent completed entries. Use `audit-remediation` (the most recent entry, completed 2026-07-01) as
the exemplar for field set, ordering, and summary style. The new entry must carry:

- `name: sek-brand-application`
- `path: .context/praxis/specs/sek-brand-application` — UNCHANGED. Do NOT move or archive the spec folder;
  the recent completed specs (`audit-remediation`, `boundary-safety-hardening`) kept their in-place
  `.context/praxis/specs/<name>` path on completion, and this spec follows that precedent. Your deliverable
  is only the two index edits — you do not `git mv` the spec directory.
- `status: completed`
- `completed: {today's date at execution time, YYYY-MM-DD}`
- `summary: >-` — a block-scalar multi-phase synthesis (see below).

### The summary — synthesise, do not restate the one-liner

The active.yaml `summary` is a scoping blurb; the completed.yaml summary is a substantive retrospective in
the style of the recent completed entries (see `audit-remediation`, `boundary-safety-hardening`,
`field-type-coverage-audit`). Ground it by reading, at runtime: `spec.md` (problem statement, Decisions
Register, Assumption Validation Log final statuses, acceptance criteria), `project-plan.md` (the eight
phases and their deliverables), the phase reviews and `reviews/full-spec-review.md` (verdicts and
carry-forwards), the spec deliverables (`rename-ledger.md`, `brand-verification.md`, `closure-audit.md`),
and `progress/index.yaml` (the session arc and applied lessons). The summary should capture, in flowing
prose:

- The spec's shape: applying the completed SEK / Section Editor Kit brand to the app in one arc across four
  workstreams (total shim-free rename, strings layer, generative visual token system, voice pass) with a
  bidirectional brand contract (the spec hardens the brand files where they admitted uncertainty).
- Each phase's concrete outcome: Phase 1 the live-grep-verified rename ledger (and the
  `enumerate-then-reconcile-for-completeness-contracts` lesson born from its review); Phase 2 the 126-row
  three-strata rename with fresh WordPress installs on both docker sites and zero-grep closure (A1/A5
  confirmed); Phase 3 the byte-identical strings extraction onto per-feature TS stores, per-bundle
  admin-island stores, per-plugin PHP `Strings` classes, and the CLI module (the
  `generator/strings-extraction.md` template promoted from this phase); Phase 4 the `generate:tokens` CAM16
  pipeline with AA-by-construction plus hex contrast gate, the maker-approved tokens.json write-back with
  provenance, and the freshness-tested committed CSS (A8 confirmed); Phase 5 the core editor retheme
  (cream field, Manrope/Roboto Mono at 15px, radius cleanup, lavender/green component remap, motion
  ladder, field-edge treatment, dark-mode strip; A2 confirmed); Phase 6 the `.sek-admin` island
  tokenisation and PHP admin chrome with screen-gated fonts and paired negative assertions (A3/A4
  confirmed); Phase 7 the voice pass (violation closure and expressive-tier rewrite; the
  `string-rename-breaks-value-asserting-e2e-specs` lesson born from its review); Phase 8 the live-render
  brand review (18 screenshots, maker gate, brand write-backs; A6 confirmed app-scoped/partial, A7 Refined
  after the review-gate amber retone) and the closure audit (14/14 gates green, dry zero-grep sweep).
- **The Phase-5 aesthetic rejection and its disposition — do not omit this.** At the sba-5-review human
  gate the maker approved the phase mechanically but rejected the rendered theme aesthetically (surface
  too warm — preferred `#F7F5F2` over `#F4F0E9`; hovers should use brand hues, not neutrals; semantic
  tokens should reference primitives via `var()`; lavender focus borders rejected in favour of greens) and
  recorded the plan to redo the theme application through a frontend-exploration framework in future work.
  The spec halted, then resumed through Phases 6–8. The summary must state that the spec closes with the
  theme mechanically landed and browser-verified but in a maker-rejected aesthetic state pending that
  planned redo — reflect however the full-spec review recorded this disposition.
- The closure disposition: the brand write-backs reconciled to maker decisions (tokens.json CAM16
  certainty, the app-scoped temperature reading, the amber note), the Assumption Validation Log terminal
  (A1–A8), the deviation count against budget, and the full-spec review verdict.

Keep it faithful and specific — do not invent outcomes; if the full-spec review recorded a caveat or a
deferral, reflect it. Match the block-scalar indentation of the sibling entries exactly.

## Boundaries

You edit only `.context/praxis/specs/active.yaml` and `.context/praxis/specs/completed.yaml`. You do not
touch source code, you do not move the spec folder, you do not edit brand files, you do not edit
`tasks/index.yaml` or `progress/` (the documentation step owns those), and you do not run git
staging/commit commands. You may run `git diff` / `git status` to ground your work.

## Lessons applied

This task's `lessons` array in `tasks/index.yaml` is empty. State that explicitly in the handoff's Lessons
Applied section — do not open with "No lessons were prescribed" phrasing that could read as a mismatch; say
the array is empty.

## Output format

After completing both edits, return a summary following the generator-result handoff format
(`.context/praxis/templates/handoff/generator-result.md`): what was implemented (the two index edits and
the basis for the summary), files changed (the two YAML files with a one-line description each), deviations
(none expected), and the empty-lessons-array note. Then write a brief process reflection to
`handoffs/process-reflection-generator.md` per `.context/praxis/templates/handoff/process-reflection.md` —
tool-call friction only, not what you implemented.
