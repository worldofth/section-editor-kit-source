# Review — Phase 7: CLAUDE.md and frameworks/README.md

You are conducting a single-phase code review of Phase 7 (CLAUDE.md and frameworks/README.md) of the `frameworks-and-routes` spec. Phase 7 produced two markdown deliverables: a newly-authored `frameworks/README.md` carrying the framework registry and routing protocol, and a rewritten `.claude/CLAUDE.md` that delegates routing knowledge to the README while preserving project-specific content. Produce a structured review report following the template's three-section shape (Code Findings, Lesson Recommendations, Template Catalogue Recommendations) plus a final decision.

The full review methodology lives in `.claude/templates/review/phase-review.md` — follow it. The notes below specialise the methodology for Phase 7's specific focus areas.

## Spec Context

- Spec name: `frameworks-and-routes`
- Phase number: `7`
- Phase title: `CLAUDE.md and frameworks/README.md`
- Spec path: `.claude/specs/frameworks-and-routes/`
- Phase 7 task: `far-7-1` (author frameworks/README.md and rewrite .claude/CLAUDE.md as thin delegating pointer)
- Phase 7 deliverables: 2 files. `frameworks/README.md` (created from scratch — framework registry + routing protocol). `.claude/CLAUDE.md` (rewritten in place; must remain at canonical path because Claude Code auto-loads only that path).

## Pipeline Shape Note

far-7-1 uses the standard pipeline (generator → evaluator → documentation). Expect:

- `handoffs/generator-result-*.md` — the generator's authoring work with its sweep table over preserved CLAUDE.md content and its Acceptance Reasoning section
- `handoffs/evaluator-result-*.md` — the evaluator's four-phase audit (Phase A file presence, Phase B content audit + path-correctness sweep, Phase C two-pass acceptance audit, Phase D cold-read traversal)
- `handoffs/documentation-result.md` — the documentation step's records
- If iteration occurred, multiple generator-result and evaluator-result files will exist — read the latest of each as the authoritative end-state, but scan earlier iterations to understand the remediation arc.

## Context Loading Specifics

Beyond the standard methodology, prioritise these sources for Phase 7:

- The Phase 7 task-creation-result: `.claude/specs/frameworks-and-routes/tasks/far-7-1/handoffs/task-creation-result.md` (if present — the create-next-task skill produces this) — records the prompt design intent (two-deliverable scope manifest, cold-read traversal discipline, acceptance-criteria two-pass requirement). Compare against execution.
- The plan's Phase 7 details and Gotchas in `.claude/specs/frameworks-and-routes/project-plan.md` — especially the "load-bearing routing prose" gotcha and the "CLAUDE.md must remain at .claude/CLAUDE.md" constraint.
- The Phase 7 acceptance criteria in `.claude/specs/frameworks-and-routes/spec.md` (Acceptance Criteria section) — these are what your review's verdict ultimately tests against.
- The actual files on disk: `frameworks/README.md` and `.claude/CLAUDE.md` — read them directly, do not rely solely on handoff descriptions.
- `frameworks/praxis/routes.md` — the file the README's protocol points the reader to traverse to next. Confirm the README's path reference is correct.
- `frameworks/praxis/routes/init/SKILL.md` — the representative route the README is expected to mention.
- `context/praxis/config/commands.json` — the file the rewritten CLAUDE.md should point at for validation commands.
- The git history of `.claude/CLAUDE.md` to see the pre-rewrite state — `git show HEAD~N:.claude/CLAUDE.md` for an N small enough to land before far-7-1's commit. Compare what the original carried against what the rewrite preserves.

## Phase 7-Specific Focus Areas

These are the dimensions where Phase 7 is most likely to drift or where false-pass risk is highest. Audit each explicitly in addition to the standard analysis dimensions.

### F1 — File-Presence and Canonical-Path Audit

Independently re-verify both deliverables exist at their canonical paths. The evaluator did this in Phase A; you re-do it at review level for defence in depth.

- `frameworks/README.md` exists, is non-empty, and is readable.
- `.claude/CLAUDE.md` exists at this exact path. Verify with `ls .claude/CLAUDE.md`. The file must NOT have been moved to `frameworks/CLAUDE.md`, `CLAUDE.md` at project root, or any other path. Claude Code auto-loads only `.claude/CLAUDE.md` — a moved file would silently degrade every future session because the project-instructions context would not load.
- Neither file is a zero-byte stub.

A missing file is a Critical finding (Phase 7 has only two deliverables; missing one means the phase is structurally incomplete). A moved CLAUDE.md is a Critical finding because it breaks the auto-load contract that the entire routing chain pivots on.

### F2 — CLAUDE.md Preservation Audit

The rewritten CLAUDE.md must preserve every piece of project-specific content the original carried while replacing the inline content with delegation prose. Read both the pre-rewrite CLAUDE.md (via `git show HEAD~N:.claude/CLAUDE.md`) and the current `.claude/CLAUDE.md`. Confirm preservation:

- **Project identifier and description**: "WP Component Editor" plus a project description sentence — present in the rewritten file.
- **Validation commands pointer**: The original points at `.claude/config/commands.json`. The rewrite must point at `context/praxis/config/commands.json`. Confirm the rewrite happened — both that the new path appears and that the old path does not appear in the rewritten file.
  ```
  rg -F ".claude/config/commands.json" .claude/CLAUDE.md     # expected: zero hits
  rg -F "context/praxis/config/commands.json" .claude/CLAUDE.md   # expected: at least 1
  ```
- **Spec index pointers**: Original references to `.claude/specs/active.yaml` and `.claude/specs/completed.yaml` should be rewritten to `context/praxis/specs/active.yaml` and `context/praxis/specs/completed.yaml`. Same grep pattern as above. (Note: this rewrite is implied by Phase 6's relocation of those files. If the generator missed the rewrite, the pointers point at non-canonical locations and a future Phase 8 sweep would catch it.)
- **Tools section**: The `rg`/`rp` aliasing note and the `rg -g '*.ext'` / `rg -F` guidance must appear in the rewritten file. Diff against the original to confirm the section is structurally intact (wording can be tightened, but the substantive content must remain).

Confirm the rewrite ADDS:

- A pointer paragraph directing the reader to `frameworks/README.md` for the routing protocol
- A brief note that `.claude/skills/agent-browser/` and `.claude/parallel-worktrees/` remain in `.claude/` as harness-level content

Confirm the rewrite does NOT contain:

- Inline route descriptions or inline routing-protocol prose (that's the README's job)
- Inline praxis lifecycle documentation
- Inline task-pipeline mechanics

A preservation miss (e.g., the Tools section disappeared, or the project description was dropped) is a High finding. A non-rewrite of the commands.json or specs pointers is a High finding (it would propagate to broken pointers when followed). Inline-routing-content leak in CLAUDE.md is a Medium finding (it duplicates the README's job and creates drift risk).

### F3 — Routing-Protocol Cold-Read Traversal at Review Level

Re-run the cold-read traversal independently. The evaluator did this in Phase D; you re-do it.

Imagine you are a fresh Claude session. CLAUDE.md has just been auto-loaded. The user prompts:

1. "Let's create a spec using praxis." (framework signal present, operation signal present)
2. "Plan this." (operation signal present, framework signal absent)
3. "What does this codebase do?" (no signal — no-framework mode)
4. "Use praxis." (framework signal present, operation signal absent)
5. **One additional prompt of your own choosing.** The evaluator already ran the four prompts above (in Phase D of `evaluator-result-*.md`). Your review-level pass adds a fifth prompt to extend the test set rather than just re-walking the evaluator's path. Pick a phrasing that probes a corner you suspect — e.g., "Help me with this codebase" (very ambiguous), "Should I use praxis for this?" (meta), "I want to spec something" (operation phrasing without "praxis"), "Run init" (operation signal that looks like a no-framework command). Record which prompt you chose, why, and what the README's prose led you to do.

For each prompt, trace what the chain CLAUDE.md → `frameworks/README.md` → (and beyond) leads you to do based solely on the prose in the two deliverables. Record:

- **Prompt 1**: Does CLAUDE.md direct you to read `frameworks/README.md`? Does the README direct you to read `frameworks/praxis/routes.md`? Does it tell you to locate the route file from there? Pass condition: a clean unambiguous chain that terminates at the create-spec route file.
- **Prompt 2**: Does the README's protocol explicitly handle the operation-signal-without-framework-signal case? Does it direct Claude to ask a clarifying question rather than assume praxis? Pass condition: explicit disambiguation guidance, not a happy-path description that would force Claude to guess. This is the failure mode Phase 8 will hit hardest if the prose is too thin.
- **Prompt 3**: Does the README's protocol describe a no-framework mode (Claude does ordinary work without invoking any framework)? Pass condition: the README does not implicitly assume every prompt routes through praxis.
- **Prompt 4**: Does the README's prose make clear that "use praxis" leads to reading `frameworks/praxis/routes.md`, after which Claude waits for an operation signal? Or does the prose force Claude to either guess an operation or reject the prompt? Pass condition: read routes.md, then ask which operation.
- **Prompt 5 (your choice)**: Apply the same trace-and-record discipline. Pass condition depends on the phrasing — but the goal is to surface any case the four canonical prompts did not cover. If your chosen prompt revealed an ambiguity the canonical four didn't, that is a finding even if the canonical four all passed.

Cases where the prose left you uncertain are findings even if the structural sections all exist. Cold-read failure on the disambiguation cases (prompts 2 and 4) is the most consequential — Phase 8 will exercise these exact ambiguities and a rough protocol here means an inevitable Phase 8 iteration.

If the evaluator's Phase D handoff says clean but your cold-read traversal finds cases where the prose left you guessing, that is a false-pass — High finding on the evaluator's rigour in addition to the finding on the README's content itself.

### F4 — Sweep-Table-in-Handoff Discipline (CLAUDE.md Preservation)

The generator handoff must include a sweep table with one row per piece of preserved CLAUDE.md content. Read `handoffs/generator-result-*.md` (latest iteration) and audit:

- Row coverage: at minimum, rows for project identifier, validation commands pointer, spec-index pointers, Tools section, and any other content the original carried.
- Per-row fields: candidate / decision (preserved-verbatim / rewritten-path / preserved-with-rephrasing) / reason. All three fields present on every row.
- Decisions per row auditable: spot-check three rows by re-reading the destination file and confirming the decision was correct (e.g., a row that says "rewritten-path" should show the new path string in the file; a row that says "preserved-verbatim" should show the original wording present without modification).

A missing or thin sweep table is a High finding even if the file content is correct — the discipline is what makes preservation auditable, and skipping it sets a bad precedent for future tasks doing in-place rewrites.

### F5 — Two-Pass Acceptance Audit at Review Level

Apply the two-pass-acceptance-audit pattern one level up from the generator and evaluator:

- **Pass 1**: Read the generator handoff's Acceptance Reasoning section. Verify it maps each acceptance criterion from the spec's Acceptance Criteria section (specifically the three relevant to Phase 7: README exists and teaches the routing protocol; CLAUDE.md is rewritten and preserves project-specific content; the routing chain is set up to work end-to-end) to concrete evidence (specific lines or sections in the produced files). A boilerplate or unmapped section is a Medium finding even if the section exists.
- **Pass 2**: Independently re-verify each cited claim against the files. If the generator claimed "the routing protocol section at lines 30–45 covers all four user-intent cases" — open `frameworks/README.md` lines 30–45 and confirm. If the cited line range does not contain what the handoff claims, the Acceptance Reasoning was wrong; record as a discrepancy finding.

Apply the same pass to the evaluator-result handoff: did its Phase C section independently re-verify the generator's claims rather than restate them? An evaluator that defers to the generator's reasoning is a process finding on the evaluator step.

### F6 — Phase 8 Readiness

Phase 8's job is to wipe `context/praxis/`, re-run init, exercise the create-spec route end-to-end through the routing chain CLAUDE.md → frameworks/README.md → frameworks/praxis/routes.md → routes/create-spec/SKILL.md, and grep-sweep the new trees for residual `.claude/...` references. Confirm Phase 7's output is ready:

- `.claude/CLAUDE.md` directs Claude to `frameworks/README.md` clearly enough that Phase 8's cold-session test will succeed at hop 1.
- `frameworks/README.md` directs Claude to `frameworks/praxis/routes.md` for praxis-signaled prompts. The path it cites must match the file on disk (which it does — `frameworks/praxis/routes.md` was authored in Phase 3).
- `frameworks/README.md` references `frameworks/praxis/routes/init/SKILL.md` (or another existing route file) so the reader sees what the chain terminates in. Confirm the cited route file exists.
- Neither deliverable contains a `.claude/lessons/`, `.claude/templates/`, `.claude/skills/`, `.claude/config/`, `.claude/specs/` (non-archive), `.claude/references/`, `.claude/diagrams/praxis/`, `.claude/diagrams/architecture/`, `.claude/diagrams/preview/`, or `.claude/context/research/` reference. Run the canonical sweep:
  ```
  rg -l '\.claude/(lessons|templates|references|docs|scripts|config|diagrams/praxis|diagrams/architecture|diagrams/preview|skills)' frameworks/README.md .claude/CLAUDE.md
  rg -l '\.claude/specs/(?!archive)' frameworks/README.md .claude/CLAUDE.md
  ```
  Expected zero hits on both. Note: `.claude/parallel-worktrees/`, `.claude/skills/agent-browser/`, and `.claude/settings.local.json` references in `.claude/CLAUDE.md` are explicitly preserved by design (those are harness-level paths the spec exempts) — do not flag those.

Structural mismatch that would block Phase 8 is a High finding even if it does not violate the Phase 7 contract per se.

## Diff Scoping

Phase 7's commit boundary covers:

- Creation of `frameworks/README.md`
- Modification of `.claude/CLAUDE.md` (the rewrite)
- The standard documentation artefacts: `progress/session-NNN.md`, `progress/index.yaml`, `tasks/index.yaml`, handoff files under `tasks/far-7-1/handoffs/`

Run `git log --oneline -- frameworks/README.md .claude/CLAUDE.md .claude/specs/frameworks-and-routes/tasks/far-7-1/` to enumerate Phase 7 commits, then `git diff <phase-7-start>..HEAD` for the full scope.

Touches outside this scope are scope-containment findings:

- Changes to `frameworks/praxis/` content (templates, references, docs, routes, scripts) → High finding. Phase 7 does not modify framework-side content; that was Phases 1–4.
- Changes to `context/praxis/` content (lessons, diagrams, specs, templates, config) → High finding. Phase 7 does not modify context-side content; that was Phase 6.
- Changes to `.claude/lessons/`, `.claude/templates/`, `.claude/skills/agent-browser/`, `.claude/parallel-worktrees/`, `.claude/specs/active.yaml`, `.claude/config/commands.json` → High finding. The spec is additive — sources are not modified during this phase.
- Changes to `src/`, `site/`, or any application code → High finding.
- Changes to other specs under `.claude/specs/` (other than this spec's own folder) → High finding.

**Re-review carve-out**: if this is a re-review (the `phase-7-re-review.md` save path) and the diff includes lesson edits under `.claude/lessons/` or `context/praxis/lessons/`, or template edits under `.claude/templates/` or `frameworks/praxis/templates/`, those edits are likely from the prior review-fix step honouring Decision 2/3. They are NOT scope-containment violations on a re-review pass. Cross-check against the prior `human-decision-result.md` and `review-fix-result-*.md` handoffs to confirm the edits trace to approved decisions; flag only edits that have no decision trail.

## Standard Methodology

Beyond the F-areas above, follow the standard methodology in `.claude/templates/review/phase-review.md`:

- Standard analysis dimensions (no security/type-safety/logic-correctness dimensions apply to a markdown authoring task — focus on prose clarity, preservation completeness, path-pointer correctness, and disambiguation discipline)
- Task design assessment (compare task-creation-result to execution outcomes)
- Process observations (read `handoffs/process-reflection-*.md` files)
- Template evolution analysis (manifest, plan vs execution, customisation candidates for `generator/skill-implementation.md` adaptation to routing-protocol authoring)
- Severity categories (C/H/M/L)
- Lesson alignment verification (prescribed `acceptance-criteria` for far-7-1; check whether the generator genuinely applied it via a substantive Acceptance Reasoning section that holds up under independent re-read, or merely cited it)
- Validation results table (run type-check, lint, test, build for the report's Validation Results section — Phase 7 touches no runtime code, so all four should pass cleanly; any failure is a pre-existing condition in the codebase, not a Phase 7 regression)
- Recommendation decision (APPROVE / REQUEST_CHANGES / BLOCK)

## Assumption Validation Log Update

Phase 7 partially validates assumption A1 in spec.md:

> A1 | Natural-language routing resolves CLAUDE.md → frameworks/README.md → routes.md → route file reliably | Assumed (medium confidence) | Pending | Phase 8 | End-to-end exercise of create-spec route | -

Phase 7 does not fully validate A1 — the actual end-to-end exercise is Phase 8. But Phase 7 produces the routing prose Phase 8 will exercise. If your cold-read traversals (F3) all pass cleanly, that is structural evidence the prose is sharp enough to make A1 pass; if some cold-reads required guessing, A1's risk for Phase 8 is elevated.

Consider whether to recommend a status-update on A1 to "Structurally validated (Phase 7 cold-read), runtime-pending Phase 8" with a paragraph in the Outcome column citing the cold-read results. This is optional — A1's actual validation belongs to Phase 8 — but a structural-pass note is fair Phase 7 evidence.

A1 also references A8 (frameworks/README.md carries the routing protocol; CLAUDE.md points at it) — that assumption was already confirmed at planning time, but Phase 7 is its first actual implementation. If the implementation matches the assumption (README carries the protocol; CLAUDE.md points), A8's row needs no further update; if the implementation diverged (e.g., CLAUDE.md ended up carrying inline protocol prose), A8 needs revision.

## Output Format

Save the report to `.claude/specs/frameworks-and-routes/reviews/phase-7-review.md`. If this is a re-review (file already exists), save to `.claude/specs/frameworks-and-routes/reviews/phase-7-re-review.md` to preserve the original.

Follow the three-section structure in `.claude/templates/review/phase-review.md`: Code Findings (with severity buckets C/H/M/L plus Process Observations), Lesson Recommendations, Template Catalogue Recommendations. End with a Recommendation: APPROVE, REQUEST_CHANGES, or BLOCK.
