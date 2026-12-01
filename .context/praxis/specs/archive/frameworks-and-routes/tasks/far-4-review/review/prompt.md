# Review — Phase 4: init route

You are conducting a single-phase code review of Phase 4 (init route) of the `frameworks-and-routes` spec. Phase 4 produced two deliverables: `frameworks/praxis/routes/init/SKILL.md` (far-4-1) and an updated `frameworks/praxis/routes.md` (far-4-2). Produce a structured review report following the template's three-section shape (Code Findings, Lesson Recommendations, Template Catalogue Recommendations) plus a final decision.

The full review methodology lives in `frameworks/praxis/templates/review/phase-review.md` — follow it. The notes below specialise the methodology for Phase 4's specific focus areas.

## Spec Context

- Spec name: `frameworks-and-routes`
- Phase number: `4`
- Phase title: `init route`
- Spec path: `.claude/specs/frameworks-and-routes/`
- Phase 4 tasks: `far-4-1` (author init SKILL.md), `far-4-2` (insert init entry into routes.md)
- Phase 4 deliverables: `frameworks/praxis/routes/init/SKILL.md` (new), `frameworks/praxis/routes.md` (modified)

## Context Loading Specifics

Beyond the standard methodology, prioritise these sources for Phase 4:

- The seed-set authority: `.claude/specs/frameworks-and-routes/tasks/far-4-1/generator/seed-set-manifest.md`. This is the contract init's SKILL.md must satisfy. The review must audit the SKILL.md against the manifest, not against any other reference.
- The plan's Phase 4 Gotchas in `.claude/specs/frameworks-and-routes/project-plan.md` — especially the embed-inline-vs-copy decision, the project-agnostic discipline, and the polish commitments.
- The task-creation-result handoffs for far-4-1 and far-4-2 — they record the prompt design choices and the intended template approach. Compare against execution.
- far-1-1's classification of context-scaffold templates as CONTEXT (not in framework tree). This is the load-bearing predecessor decision for Phase 4.

## Phase 4-Specific Focus Areas

These are the dimensions where Phase 4 is most likely to drift from the spec's intent. Audit each explicitly in addition to the standard analysis dimensions.

### F1 — Init Route Quality (far-4-1)

Audit the authored `frameworks/praxis/routes/init/SKILL.md` for:

- **Refusal-message clarity**: When init detects a populated `context/praxis/`, does the refusal message list the existing entries and name the two safe resolutions (delete and re-run, or hand-edit specific missing files)? A vague "context/praxis/ already exists" message is a finding (Medium).
- **Project-agnostic content**: Run `rg -i "wp-component-editor|wce-config|wordpress|npm run|make up|docker" frameworks/praxis/routes/init/SKILL.md`. Expected zero hits. Hits in inline scaffold content are High findings (the scaffolded `commands.json` must be placeholders, not real WP-specific values).
- **Self-containment**: Re-read the SKILL.md as if you were Claude opening it cold. Could it execute against a fresh project (no `.claude/`, no other `frameworks/`) and produce a complete `context/praxis/` tree? References to external files (e.g., "see `.claude/templates/lessons-index.yaml`") are High findings.
- **Polish discipline**: Per the user's "no corner-cutting" directive, audit for: enumerated verification step (not vague "verify the output"), inline `#` comments in scaffolded YAML files, `_comment` placeholder markers in `commands.json`, lifecycle preamble explaining init's *why*. Each missing polish element is a Low or Medium finding depending on user-facing impact.

### F2 — Embed-Vs-Copy Decision Audit (far-4-1)

The plan and the task prompt explicitly directed the generator to embed scaffold content inline within the init SKILL.md, not copy from `frameworks/praxis/templates/` or `.claude/templates/`. Confirm this decision was honoured:

- Walk the SKILL.md's file-authoring instructions. For each context-scaffold file (`lessons/index.yaml`, `specs/active.yaml`, `specs/completed.yaml`, `templates/lessons-index.yaml`, `templates/tasks-index.yaml`, `templates/progress-index.yaml`, `templates/lesson-detail.md`, `templates/session.md`, `templates/spec.md`, `templates/project-plan.md`, `templates/task.md`, `templates/diagram.md`, `config/commands.json`), verify the SKILL.md emits the content as an inline code block rather than directing Claude to copy from another path.
- Any directive to copy from `frameworks/praxis/templates/<context-scaffold>` is a High finding (the file does not exist there per far-1-1's classification — init would fail at runtime).
- Any directive to copy from `.claude/templates/<context-scaffold>` is a High finding (the file would not exist in another project — init violates the portability requirement).

If the generator deviated from embed-inline (e.g., copied from `frameworks/praxis/templates/` for files that DO exist there, like base/ pipelines — which init has no business writing into context/praxis/), record the deviation and assess whether the deviation produces a working init.

### F3 — Seed-Set Completeness (far-4-1)

Walk the seed-set-manifest's "Directories to Create (10)" list and "Files to Write (12)" list. For each entry, confirm the SKILL.md instructs Claude to create the directory or write the file at the correct path. Missing directory or file is a High finding (init would produce an incomplete tree, and Phase 5 would fail validation).

For each scaffolded file, confirm the inline content shape matches the manifest's canonical content. Field reordering is acceptable; missing fields, added fields without justification, or content that does not parse (invalid YAML, invalid JSON) are findings.

### F4 — Routes.md Update Fidelity (far-4-2)

Audit the updated `frameworks/praxis/routes.md`:

- **Diff scope**: Run `git log -1 --format=%H -- frameworks/praxis/routes.md` to find the latest commit touching routes.md, then `git diff <prev-commit>..HEAD frameworks/praxis/routes.md`. Confirm the diff is contained to (a) the init placeholder line replaced with a real entry under `## Bootstrap`, and (b) a Bootstrap group preamble inserted between the heading and the init entry. Edits anywhere else are scope-creep findings.
- **Entry quality**: The new init entry should match the format of the other 13 entries (single line, purpose verb, lifecycle context, trigger phrases). Format mismatch is a Medium finding.
- **Bootstrap group preamble**: A one-line preamble matching the pattern of the other five groups should sit between `## Bootstrap` and the init entry. Missing preamble is a Low finding (file is functional, inconsistency is cosmetic — but the user surfaced this gap explicitly in far-3-1's evaluator notes).
- **Stale-path check**: Run `rg "\.claude/" frameworks/praxis/routes.md`. Expected zero hits.

### F5 — Two-Pass Acceptance-Criteria Audit (far-4-1)

The prescribed `acceptance-criteria` lesson (weight 4) was applied to far-4-1. Re-run the two-pass audit at review level:

- **Pass 1**: Read far-4-1's generator handoff. The "Acceptance Reasoning" section should map every "Directory to Create" and every "File to Write" from the seed-set-manifest to the verification check that confirms it. Verify the section is substantive (not boilerplate) and covers the full manifest.
- **Pass 2**: Independently re-read `frameworks/praxis/routes/init/SKILL.md`'s verification step. For each item the handoff claims is covered, confirm the SKILL.md actually checks it by structure. Discrepancies are Medium findings — the generator wrote plausible-sounding notes that do not match the file.

This audit catches the failure mode the lesson exists to prevent.

### F6 — Phase 5 Readiness

Phase 5 (`far-5-1`) executes init for real against an empty `context/praxis/`. Read the SKILL.md and ask: when Phase 5 runs, will init produce a complete `context/praxis/` tree matching the seed set, and refuse cleanly when re-run?

Specific concerns to audit:

- The idempotence check tests both *existence* AND *non-emptiness* (an empty `context/praxis/` directory should not block init). A weak existence-only check is a High finding because Phase 5 explicitly tests the dev-loop case (`rm -rf context/praxis && <run init>`).
- The directory creation order does not assume parent directories exist before creating children (or uses `mkdir -p`).
- The file authoring does not depend on shell-specific behaviour (heredocs vs cat, etc.) that might fail in a different shell.

## Standard Methodology Reminder

Beyond the F1–F6 focus areas, also run the standard analysis: security (n/a here, no auth/data flow code), type safety (n/a, markdown only), logic correctness (init's branch logic for empty vs populated target), pattern consistency (SKILL.md frontmatter and structure match the other migrated routes), test coverage (n/a, no tests possible for the SKILL.md content — Phase 5 is the test), assumption validation log (Phase 4 validates A6 — `commands.json` belongs in `context/praxis/config/` — check spec.md's Assumption Validation Log row was updated; if not, Medium finding).

Run validation commands from `.claude/config/commands.json` for the Validation Results table — type-check, lint, test, build. All four should pass since no source code changed; if any fails, it is a pre-existing issue and should be flagged but not blocked on.

Lesson alignment verification: only `acceptance-criteria` was prescribed (for far-4-1). Verify the three-step prescribe → self-report → code-evidence chain holds.

## Output

Save the report to `.claude/specs/frameworks-and-routes/reviews/phase-4-review.md`. Follow the structure defined in `frameworks/praxis/templates/review/phase-review.md` exactly: Summary, Changes Overview, Validation Results, What's Good, then Section 1 (Code Findings — Critical / High / Medium / Low + Process Observations), Section 2 (Lesson Recommendations), Section 3 (Template Catalogue Recommendations), then Recommendation (APPROVE / REQUEST_CHANGES / BLOCK).

Do not subordinate Sections 1–3 to each other. All three are equally prominent.
