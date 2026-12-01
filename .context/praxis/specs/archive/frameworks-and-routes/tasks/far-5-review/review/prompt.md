# Review — Phase 5: init validation

You are conducting a single-phase code review of Phase 5 (init validation) of the `frameworks-and-routes` spec. Phase 5 produced one filesystem artefact (the scaffolded `context/praxis/` tree), possibly some edits to `frameworks/praxis/routes/init/SKILL.md` if the generator ran, and the standard handoff/progress documentation. Produce a structured review report following the template's three-section shape (Code Findings, Lesson Recommendations, Template Catalogue Recommendations) plus a final decision.

The full review methodology lives in `.claude/templates/review/phase-review.md` — follow it. The notes below specialise the methodology for Phase 5's specific focus areas.

## Spec Context

- Spec name: `frameworks-and-routes`
- Phase number: `5`
- Phase title: `init validation`
- Spec path: `.claude/specs/frameworks-and-routes/`
- Phase 5 task: `far-5-1` (validate init against empty target via evaluator-first pipeline)
- Phase 5 deliverables: `context/praxis/` scaffolded tree (the primary artefact), possibly edits to `frameworks/praxis/routes/init/SKILL.md` (only if the generator ran)

## Pipeline Shape Note

far-5-1 uses the evaluator-first pipeline, not the standard pipeline. Adjust your handoff-reading assumptions accordingly:

- `handoffs/evaluator-result-*.md` always exists (the evaluator is the primary actor).
- `handoffs/generator-result-*.md` may NOT exist — if the evaluator returned `pass` on iteration 1, the generator was skipped. Absence of a generator handoff is the expected happy path, not a missing artefact.
- Multiple evaluator iterations indicate the generator ran between iterations; read each evaluator handoff in sequence to understand the remediation arc.

## Context Loading Specifics

Beyond the standard methodology, prioritise these sources for Phase 5:

- The seed-set authority: `.claude/specs/frameworks-and-routes/tasks/far-4-1/generator/seed-set-manifest.md`. This is the contract `context/praxis/` must satisfy. Note the manifest header reads "Files to Write (12)" — the correct count is **13** (per far-4-1's deviation and far-4-review's confirmation). Audit against 13, not 12.
- The Phase 5 task-creation-result: `.claude/specs/frameworks-and-routes/tasks/far-5-1/handoffs/task-creation-result.md` — records the prompt design intent (six-phase evaluator audit, narrow-scope generator). Compare against execution.
- The plan's Phase 5 Gotchas in `.claude/specs/frameworks-and-routes/project-plan.md` — especially the "keep generator scope strictly to init itself" directive and the evaluator-first framing.
- far-4-1's frozen output (`frameworks/praxis/routes/init/SKILL.md`) — the contract Phase 5 exercised. If the generator edited it during Phase 5, diff against the Phase 4 commit to see what changed.
- The actual `context/praxis/` tree on disk — read it directly, do not rely solely on handoff descriptions.

## Phase 5-Specific Focus Areas

These are the dimensions where Phase 5 is most likely to drift or where false-pass risk is highest. Audit each explicitly in addition to the standard analysis dimensions.

### F1 — Scaffold Reality Audit

Independently re-verify the produced `context/praxis/` tree against the seed-set manifest. The evaluator did this in its Phase C; you re-do it at review level for defence in depth.

- Run `find context/praxis -type d | sort` and confirm exactly 11 directories matching the seed-set list.
- Run `find context/praxis -type f | sort` and confirm exactly 13 files matching the seed-set list. Missing or extraneous files are High findings.
- Spot-check at least three inline file payloads (e.g., `lessons/index.yaml`, `templates/tasks-index.yaml`, `config/commands.json`) against SKILL.md's Step 3 code blocks. Content drift between SKILL.md and the produced file is a High finding (it would indicate the evaluator wrote different content than SKILL.md prescribed, OR that init's instructions are ambiguous).
- Run `python3 -c "import yaml; yaml.safe_load(open(...))"` against each YAML file and `python3 -c "import json; json.load(...)"` against `commands.json`. Parse errors are High findings.
- Confirm the five intentionally-empty directories (`research/`, `templates/generator/`, `templates/browser-testing/`, `diagrams/architecture/`, `diagrams/preview/`) are actually empty. Content there is a Medium finding.

### F2 — Idempotence Evidence Trace

The evaluator's Phase D claims init refuses gracefully on a populated target. Confirm the evidence is in the handoff:

- The evaluator-result handoff should describe Phase D explicitly: pre-snapshot taken, Step 1 of SKILL.md re-executed, post-snapshot diff empty, refusal-message quality assessed.
- A handoff that asserts "idempotence: pass" without showing the snapshot diff or refusal-message evidence is itself a Medium finding (false-pass risk).
- If the refusal-message quality assessment found anything below the polish bar (vague entries, missing remedies, missing "no files written" line), confirm it surfaces in the evaluator's findings.

### F3 — Wipe-and-Regen Evidence Trace

The evaluator's Phase E claims byte-identical regeneration after wipe. Confirm:

- The evaluator-result handoff should describe Phase E explicitly: snapshot before wipe, `rm -rf` + re-execute init, post-wipe snapshot, diff empty.
- The `/tmp/far-5-1-snapshot-*.txt` files should NOT persist on disk after the evaluator finished (Phase E.5 cleans up). Run `ls /tmp/far-5-1-snapshot-*.txt 2>&1 | head -5` to confirm. Persistent snapshots are a Low finding (cleanup discipline).
- A non-deterministic init would be a High finding — but if the evaluator's diff was empty, that path is closed.

### F4 — Portability Discipline at Review Level

Re-run the project-agnostic confirmatory grep on the produced tree (the three-layered portability discipline lesson — independent layers catch what single-layer enforcement misses):

```
rg -i "wp-component-editor|wce-config|wordpress|npm run|make up|docker" context/praxis/
```

Expected: zero functional hits. The placeholders inside `commands.json` (e.g., `<command to run static type checking, e.g. 'npm run type-check'>`) may surface — that is allowed because they are inside angle-bracketed placeholder strings explicitly marked as examples. Bare values (real commands, real domains) are High findings.

### F5 — Two-Pass Acceptance Audit at Review Level

The evaluator applied two-pass acceptance audit on its own work (Pass 1: handoff Acceptance Reasoning maps each prong to a check; Pass 2: independently re-read the filesystem to confirm claims hold). Re-apply the same pattern one level up:

- **Pass 1**: Read the evaluator's handoff Acceptance Reasoning section. Verify it cites a specific phase/check for each of the three acceptance prongs (complete seed set, graceful refusal, byte-identical wipe-and-regen). A handoff that asserts "all acceptance criteria met" without per-prong evidence mapping is a Medium finding.
- **Pass 2**: Independently re-verify each cited claim against the filesystem. If the evaluator claimed "Phase C confirmed all 13 files present" but `find context/praxis -type f | wc -l` returns 12, that is a discrepancy finding. If the evaluator claimed wipe-and-regen produced empty diff but you cannot find evidence of the diff command being run, that is a discrepancy finding.

### F6 — Scope Containment

Phase 5's commit should touch only:

- New files under `context/praxis/` (the scaffolded tree)
- Possibly edits to `frameworks/praxis/routes/init/SKILL.md` (only if the generator ran)
- The standard documentation artefacts: `progress/session-NNN.md`, `progress/index.yaml`, `tasks/index.yaml`, handoff files under `tasks/far-5-1/handoffs/`

Run `git log --oneline | head -5` and `git diff <pre-phase-5-commit>..HEAD --name-only` to enumerate what changed. Touches outside this scope are scope-containment findings:

- Changes to `src/`, `site/`, or any application code → High finding (Phase 5 should not modify product code)
- Changes to other files under `frameworks/` (besides init/SKILL.md) → High finding
- Changes to other specs under `.claude/specs/` → High finding
- Changes to `.claude/lessons/`, `.claude/templates/` (etc.) outside this spec → High finding

### F7 — Phase 6 Readiness

Phase 6's job is to populate `context/praxis/` with the real project content (lessons, specs, diagrams, scaffold templates, project-bleed templates, browser-testing templates, config). Confirm the scaffold's shape matches what Phase 6 will need:

- `lessons/` directory exists, with an empty `index.yaml` Phase 6 will replace.
- `templates/browser-testing/` exists empty (Phase 6 places three scenario templates here).
- `templates/generator/` exists empty (Phase 6 places three project-bleed templates here).
- `diagrams/architecture/` and `diagrams/preview/` exist empty (Phase 6 places eight project diagrams across them).
- `specs/` exists with `active.yaml` and `completed.yaml` placeholders (Phase 6 replaces with the live versions).
- `config/` exists with the placeholder `commands.json` (Phase 6 replaces with the project-specific version).

Structural mismatch that would block Phase 6 (e.g., missing `templates/browser-testing/` directory) is a High finding even if it does not violate the Phase 5 contract per se. The plan's Phase 6 file list is the reference.

## Diff Scoping

Phase 5's commit boundary depends on the generator path:

- Clean evaluator pass on iteration 1: only one commit covering the scaffolded `context/praxis/` tree + documentation.
- Multi-iteration with generator fixes: possibly multiple commits (generator's SKILL.md edit may have been a separate commit, depending on how the orchestrator handled iterations) — though typically the orchestrator collapses to a single Phase 5 commit at the end.

Use `git log --oneline -- context/praxis/ frameworks/praxis/routes/init/SKILL.md .claude/specs/frameworks-and-routes/tasks/far-5-1/` to enumerate all Phase 5 commits, then `git diff <phase-5-start>..HEAD` for the full diff scope.

## Standard Methodology

Beyond the F-areas above, follow the standard methodology in `.claude/templates/review/phase-review.md`:

- Standard analysis dimensions (security, type safety, logic correctness, pattern consistency, performance, test coverage, assumption validation log)
- Task design assessment (compare task-creation-result to execution outcomes)
- Process observations (read process-reflection-*.md files)
- Template evolution analysis (manifest, plan vs execution, customisation candidates)
- Severity categories (C/H/M/L)
- Lesson alignment verification (prescribed `out-of-scope-validation` and `acceptance-criteria` for far-5-1; check whether the evaluator/generator genuinely applied them or merely cited them)
- Validation results table (run type-check, lint, test, build for the report's Validation Results section — though Phase 5 touches no runtime code, so all four should pass cleanly)
- Recommendation decision (APPROVE / REQUEST_CHANGES / BLOCK)

## Assumption Validation Log Update

Phase 5 validates assumption A5 in spec.md:

> A5 | init produces a complete and correct scaffold on empty context/praxis/ | Assumed (high confidence) | Pending | Phase 5 | Run init against empty target, diff against documented seed set | -

If far-5-1 passed cleanly, propose updating A5's status to "Validated" and the Outcome column to a one-paragraph summary citing the evaluator's six-phase pass evidence (e.g., "Phase 5 executed init against empty context/praxis/ via the evaluator-first pipeline; produced 11 directories and 13 files matching the seed-set manifest; idempotence test confirmed graceful refusal on populated target with no file modifications; wipe-and-regenerate produced byte-identical output; project-agnostic grep returned zero functional hits"). An unchanged "Pending" row for A5 after Phase 5 passed is itself a Medium finding (the spec is the contract; future readers need to see the validation outcome).

If far-5-1 found bugs that the generator fixed, also update A4 ("Path-rewrite sweep catches all reference forms") if any of those bugs were path-rewrite-related. Most likely they are not (Phase 5's bugs would be inline-content or idempotence-logic issues), but check.

## Output Format

Save the report to `.claude/specs/frameworks-and-routes/reviews/phase-5-review.md`. If this is a re-review (file already exists), save to `.claude/specs/frameworks-and-routes/reviews/phase-5-re-review.md` to preserve the original.

Follow the three-section structure in `.claude/templates/review/phase-review.md`: Code Findings (with severity buckets C/H/M/L plus Process Observations), Lesson Recommendations, Template Catalogue Recommendations. End with a Recommendation: APPROVE, REQUEST_CHANGES, or BLOCK.
