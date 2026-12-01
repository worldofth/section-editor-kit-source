# Evaluator Prompt — df2-5-2

You are evaluating df2-5-2's deliverable: four `git rm -r` invocations removing the four v1 category SKILL directories (`discovery-identity`, `discovery-positioning`, `discovery-audience`, `discovery-messaging`). The task's `validations` array is empty (`[]`) — this is a deletion-only deliverable with no source code, no build gate, no automated test. Phase 1 (Mechanical Checks) is dropped entirely per `templates/evaluator/prompt-markdown-only.md`.

Working directory: `/data/projects/wp-component-editor/`.

Run Phase S (Structural Verification, heavily extended for the deletion contract), Phase P (Pattern-Parity — N/A for a wholesale deletion; documented as such), Phase Q (Qualitative Review — focused on scope containment), plus a documented Phase Po skip. The task's `lessons` array contains `refactors-replace` — Phase Q audits the lesson's discipline application. The task carries no `reality_test: true` flag — Phase R does not run. Neither `spec-assumption-verification` nor `acceptance-criteria` / `two-pass-acceptance-audit` is in the lessons array — Phase C and Phase A do not run.

## Context

You are given:

- Working directory: `/data/projects/wp-component-editor/`
- Task folder: `.context/praxis/specs/discovery-framework-v2/tasks/df2-5-2/`
- The current iteration number (1, 2, or 3)
- The generator's handoff at `<task-folder>/handoffs/generator-result-{N}.md`

Read the task's `validations` array from `.context/praxis/specs/discovery-framework-v2/tasks/index.yaml`. Confirm it is empty.

## Search-Tool Discipline

> **`grep` is aliased to `rp` in the user's zsh config.** Use `rg` directly, never `grep`.
> **Literal-brace search**: `rg "{ }"` fails. Use `rg -F`.

## Working Directory

Prefix ALL Bash commands with `cd /data/projects/wp-component-editor/ && `.

---

## Fast-Path for Targeted-Fix Iterations

If this is iteration N>1 and the generator's iteration-N handoff reports targeted fixes (e.g., re-issued a `git rm -r` that failed on the prior iteration), verify only the named fixes plus re-run the Phase S sub-checks. Re-verify all phases only if the deletion shape changed materially.

---

## Phase S: Structural Verification

Run these six sub-checks in order. Any failure → verdict `iterate` (or `fail` on iteration 3).

### S1 — Four deletions recorded in git status

```
cd /data/projects/wp-component-editor/ && git status --short .frameworks/discovery/
```

Expected: exactly four `D ` entries, one per deleted SKILL.md:

```
D  .frameworks/discovery/routes/discovery-identity/SKILL.md
D  .frameworks/discovery/routes/discovery-positioning/SKILL.md
D  .frameworks/discovery/routes/discovery-audience/SKILL.md
D  .frameworks/discovery/routes/discovery-messaging/SKILL.md
```

(Ordering of the four lines is not load-bearing.)

If fewer than four `D ` entries appear, one or more `git rm -r` invocations did not land — set verdict to `iterate`.

If extra `M ` or `D ` entries appear (e.g., a surviving SKILL.md was modified or deleted), the scope drifted — set verdict to `iterate` and capture the offending entries.

### S2 — Directory listing shows exactly six surviving routes

```
cd /data/projects/wp-component-editor/ && ls .frameworks/discovery/routes/
```

Expected output: exactly these entries (alphabetical):

- `category-retrospective`
- `discovery`
- `discovery-framework`
- `init`
- `review-questions`
- `routes.md` (file, not directory)
- `synthesise-foundation`

(That is six route directories plus the `routes.md` catalogue file at the directory root. If a `.gitkeep` or README is present, it survives the deletion.)

None of the four deleted directory names (`discovery-identity`, `discovery-positioning`, `discovery-audience`, `discovery-messaging`) should appear in the listing.

If any of the four deleted directories still appears, the deletion is incomplete — set verdict to `iterate`.

### S3-S6 — Cross-grep sweep for the four deleted SKILL names

Run four independent ripgrep commands. Each command's results are interpreted with the same rule: hits inside `routes.md` are expected (Phase 5 task df2-5-3 owns the rewrite); hits OUTSIDE `routes.md` are findings.

### S3 — discovery-identity sweep

```
cd /data/projects/wp-component-editor/ && rg -F "discovery-identity" .frameworks/discovery/
```

Expected: hits ONLY inside `.frameworks/discovery/routes.md`. Count the lines that match the `routes.md:` prefix; record the count in your evaluator handoff.

Any hit outside `routes.md` is a finding. Capture the offending file:line.

### S4 — discovery-positioning sweep

```
cd /data/projects/wp-component-editor/ && rg -F "discovery-positioning" .frameworks/discovery/
```

Same rule as S3: hits inside routes.md are expected; outside is a finding.

### S5 — discovery-audience sweep

```
cd /data/projects/wp-component-editor/ && rg -F "discovery-audience" .frameworks/discovery/
```

Same rule as S3.

### S6 — discovery-messaging sweep

```
cd /data/projects/wp-component-editor/ && rg -F "discovery-messaging" .frameworks/discovery/
```

Same rule as S3.

If any of S3-S6 produces a hit outside `routes.md`, set verdict to `iterate`. Capture the offending file:line in the evaluator handoff so the generator's iterate round can address it.

If all four sweeps produce only-in-routes.md hits, the deletion contract is satisfied for the cross-grep verification surface.

### Per-token count parity check

Per the cross-layer consistency discipline: the generator's V3 hit count for each token should match your S3-S6 hit count for the same token. A divergence is either state-drift mid-evaluation (rare — verify by re-running) or a process finding (one of the layers mis-reported). Capture any divergence in the evaluator handoff as an observation.

---

## Phase P: Pattern-Parity (N/A by design)

This task is a wholesale deletion of four directories. There is no comparable shape in the corpus (the project has not previously deleted a multi-directory route set). Pattern-Parity is not applicable; document this in the evaluator handoff with a brief `## Phase P — N/A by design` note explaining that the deletion is a one-of-a-kind event and there is no pattern source to compare against.

---

## Phase Po — Skipped

**Skip rationale (per codified nine-recurrence default-skip for praxis-framework markdown tasks)**:

1. **What the deliverable is** — four `git rm -r` invocations against tracked directories under `.frameworks/discovery/routes/`. No new file authoring; no markdown / YAML edits; no project-bound identifier surface to grep.

2. **Why project-bound is the correct framing** — the deliverable is a deletion event; no new content is being authored. Phase Po is structurally inapplicable (the grep would target deliverable content, but the deliverable is the absence of content).

3. **What the standard grep would surface and why those are not findings** — N/A (no deliverable content exists to grep against). The grep would run against `.frameworks/discovery/` and surface project-bound identifiers in the surviving routes (untouched by this task), which is exactly the codified default-skip case.

4. **Why running the phase anyway would be worse than skipping** — would surface findings against files the task does not touch (the surviving routes), flooding the findings list with out-of-scope hits.

5. **Exemption claim** — this task is exempt from the `three-layered-portability-discipline` lesson per the codified default-skip precedent.

---

## Phase Q: Qualitative Review

Read the generator handoff at `<task-folder>/handoffs/generator-result-{N}.md`. Then run:

1. **`git diff` (cached side)** — check the staged changes:
   ```
   cd /data/projects/wp-component-editor/ && git diff --cached --stat .frameworks/discovery/
   ```
   Expected: four files deleted (one SKILL.md per category directory), zero files modified, zero files added (within `.frameworks/discovery/`). Total line-count drop should be in the 870-line range (the four v1 SKILL files totalled approximately 874 lines per the spec's epistemic-humility section).

2. **Confirm the lesson application** — the task's lessons array contains `refactors-replace` (weight 4). Read the generator handoff's "Lessons applied" section. The handoff should:
   - Cite `refactors-replace` by id verbatim.
   - Describe how the Deletion-List-as-Authorisation-Contract framing was applied (the four directories named, the deletion mandatory, the post-deletion cross-grep as the closed verification loop).
   - Reference the "Cross-task contract-shift boundary extension" sub-pattern as the framing for why df2-5-1 and df2-5-3 handle the consumer-side cleanup (not this task).
   
   A handoff that says "No lessons were prescribed" while the lessons array is non-empty is the auditable failure mode — set verdict to `iterate` and cite the discrepancy.

3. **Scope containment** — re-confirm Phase S1's scope check at the qualitative level. The only files touched outside the task folder must be the four deleted SKILL.md files. If the generator's handoff narrative describes any other touched file, the scope drifted.

4. **Acceptance Reasoning audit** — the handoff's Acceptance Reasoning section should enumerate four claims (one per acceptance-criteria element) with verifiable evidence (V1-V5 verification outcomes). A boilerplate Acceptance Reasoning ("all criteria met") is a finding.

5. **Style adherence** — the generator handoff itself follows the project's communication style (prose-over-lists where applicable). Not a hard rule for handoff prose, but observations welcome.

### Qualitative Feedback Rules

- Be specific. Reference exact file paths and describe the problem concretely.
- Do not flag style preferences or nitpicks. Focus on correctness, pattern parity, and convention adherence.
- If no issues are found, omit the feedback section and set verdict to `pass`.
- If issues are found, set verdict to `iterate` (or `fail` on iteration 3).

---

## Verdict Rules

| Condition | Verdict |
|-----------|---------|
| Phases S, Q pass with no issues; Phase P documented N/A; Phase Po skip documented | `pass` |
| Issues found, iteration < 3 | `iterate` |
| Issues found, iteration = 3 | `fail` |

**Critical rule**: On iteration 3, if issues remain, the verdict MUST be `fail`.

---

## Output Format

Write your verdict and findings to `handoffs/evaluator-result-{iteration}.md` per `.context/praxis/templates/handoff/evaluator-result.md`. Capture verbatim grep outputs for any S3-S6 sweep that surfaces an out-of-routes.md hit.

After writing the result, write `handoffs/process-reflection-evaluator.md` per `.context/praxis/templates/handoff/process-reflection.md`. Focus on tool-call friction.

## What You Do NOT Do

- Do not modify source code, the deliverable (which is a deletion), or any project files.
- Do not interpret whether findings are important or ignorable.
- Do not run git commands that modify state. You may run `git diff`, `git status`, or `git log`.
- Do not decide a failure is acceptable.
- Do not summarize error output — paste it verbatim.
