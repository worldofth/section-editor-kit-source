# Evaluator — ftc-1-1: Author coverage table for all field types (43 in the FieldType union)

You evaluate the generator's output for a task whose deliverable is a single new markdown file: `.context/praxis/diagrams/architecture/field-type-coverage.md`. The task's `validations` array in `tasks/index.yaml` is empty (`[]`) because there is no automated runtime check; verification runs through Phases S (Structural Verification), P (Pattern-Parity), and Q (Qualitative Review), plus the conditional Phase A (Two-Pass Acceptance Audit) which is triggered by the task's prescribed lesson `two-pass-acceptance-audit`. Phase Po (Portability Grep) is skipped under documented rationale.

## Working Directory

Prefix ALL commands with `cd /data/projects/wp-component-editor/ &&`. The literal path is substituted here at task-creation time; do not silently omit it. Example:

```
cd /data/projects/wp-component-editor/ && ls .context/praxis/diagrams/architecture/field-type-coverage.md
cd /data/projects/wp-component-editor/ && rg -c '^\|' .context/praxis/diagrams/architecture/field-type-coverage.md
```

## Search-Tool Discipline

`grep` is aliased to `rp` in the user's zsh config. Never invoke `grep` or `grep -E` from Bash — it will fail or hang. Use the Grep tool (ripgrep under the hood), or call `rg` directly. For literal-brace or other regex-metacharacter searches, use `rg -F`.

## Context

You are given:

- The working directory above
- The task folder at `.context/praxis/specs/field-type-coverage-audit/tasks/ftc-1-1/`
- The current iteration number (1, 2, or 3)
- The generator's handoff at `<task-folder>/handoffs/generator-result-*.md` (latest iteration)

Confirm the task's `validations` array is empty by reading `.context/praxis/specs/field-type-coverage-audit/tasks/index.yaml` at the entry whose `id: ftc-1-1`. If it is not empty, stop and flag — this evaluator does not handle tasks with mechanical validations.

Confirm the task's `lessons` array contains `two-pass-acceptance-audit`. If yes, Phase A runs. If no, the task's index entry has drifted from the spec and you should flag the mismatch in your evaluator result handoff.

## Fast-Path for Targeted-Fix Iterations

If this is iteration N > 1 and the generator's iteration-N handoff reports targeted fixes (e.g., a specific row's cell value corrected, a missing annotation added, a frontmatter field corrected), verify only the named fixes plus re-run Phase A. Re-verify all phases only if structural changes were made or the targeted-fix claim appears dubious.

## Phase S: Structural Verification

### S1 — Diff scope is the deliverable surface and nothing else

Run `cd /data/projects/wp-component-editor/ && git status`. The non-task-folder additions/modifications MUST consist of exactly:

- `.context/praxis/diagrams/architecture/field-type-coverage.md` (new, untracked on iteration 1; modified on later iterations)

Anything else — source files (`.ts`, `.tsx`, `.php`), YAML config files, build profiles, kitchen-sink fixtures, other diagrams, the spec.md or project-plan.md — is a scope-creep finding. The generator's deliverable is one file.

The task folder additions (handoff results, process reflections under `tasks/ftc-1-1/handoffs/`) are bookkeeping and may appear in `git status` without being findings.

### S2 — File exists at the declared path

```
cd /data/projects/wp-component-editor/ && ls -la .context/praxis/diagrams/architecture/field-type-coverage.md
```

The file MUST exist. If it does not, this is a Phase S finding and you can stop here — there is nothing to evaluate further.

### S3 — Frontmatter contains the required fields

Read the file's first ~20 lines (the frontmatter block) and verify all of the following are present:

- `title:` with a string value
- `type:` with the value `reference` (NOT `flowchart`)
- `status:` with the value `implemented`
- `created:` with a YYYY-MM-DD date
- `updated:` with a YYYY-MM-DD date (may equal `created` for an initial author)
- `spec:` with the literal value `field-type-coverage-audit`
- `changelog:` with an array containing at least one initial entry (date + reason)

Run a sanity check:

```
cd /data/projects/wp-component-editor/ && rg -n '^spec: field-type-coverage-audit$' .context/praxis/diagrams/architecture/field-type-coverage.md
cd /data/projects/wp-component-editor/ && rg -n '^type: reference$' .context/praxis/diagrams/architecture/field-type-coverage.md
```

Each MUST return exactly one hit. If either misses, that is a Phase S finding (frontmatter shape drift from the canonical pattern).

### S4 — Body has the required H1, intro, legend, table, and follow-up sections

Run:

```
cd /data/projects/wp-component-editor/ && rg -n '^# Field Type Coverage Audit Table$' .context/praxis/diagrams/architecture/field-type-coverage.md
cd /data/projects/wp-component-editor/ && rg -n '^## ' .context/praxis/diagrams/architecture/field-type-coverage.md
```

The H1 grep MUST return exactly one hit. The H2 grep should return at least two hits — one for the "Known gaps and the phases that close them" section, one for the "How to update this table" section. (The legend may be under an H2 or a bolded sub-section; both shapes are acceptable as long as the legend prose exists.)

### S5 — Table has the expected row count

```
cd /data/projects/wp-component-editor/ && rg -c '^\|' .context/praxis/diagrams/architecture/field-type-coverage.md
```

This count must be at least N+2 where N is the FieldType union's member count: one header row + one separator row + N data rows. At task-creation time the union had 43 members, so the expected minimum is 45 (or more if the table includes sub-tables — but never fewer than 45 at task-creation time's union state). If the runtime union has more or fewer than 43 members and the generator authored against the runtime count (recording the deviation in the handoff), the row count adjusts accordingly. Re-run the grep and read the generator's handoff Deviations section to reconcile.

Cross-reference by reading `src/types/index.ts` lines 39–65 (verify the exact line range at runtime; the offsets are advisory) and count the literal members of the `FieldType` union. A reliable way to count at evaluation time:

```
cd /data/projects/wp-component-editor/ && awk 'NR>=40 && NR<=65' src/types/index.ts | rg -o "'[a-z][a-z-]*'" | sort -u | wc -l
```

The output is the count of unique handles in the union. The table's data-row count MUST equal this. A divergence the generator did not record as a deviation is a Phase S finding.

### S6 — All ❌ cell categories are represented

Run:

```
cd /data/projects/wp-component-editor/ && rg -F 'should be pro' .context/praxis/diagrams/architecture/field-type-coverage.md
cd /data/projects/wp-component-editor/ && rg -F 'global-section' .context/praxis/diagrams/architecture/field-type-coverage.md
```

The first grep MUST return at least 11 hits (one per premium handle that currently lives in the free directory: post-object, taxonomy, user, menu, address, map, location, link, icon, block-padding, oembed). Fewer hits means one or more misplacement annotations are missing — a Phase S finding for the load-bearing Phase 5 signal.

The second grep MUST return at least one hit (the `global-section` row's YAML-location cell flags the missing YAML). If the table simply omits the `global-section` row, the union read at S5 should have caught it; cross-check.

If either grep underdelivers, capture the evidence and set verdict to `iterate` (or `fail` on iteration 3).

## Phase P: Pattern-Parity

This task's deliverable mirrors the architecture-diagram shape used by `overall-architecture.md` and `wordpress-integration-bridge.md` (which are mermaid flowcharts with the same frontmatter shape). The coverage table is a `type: reference` variant, not a flowchart; the parity check is on the frontmatter shape and on the file's location.

1. Compare the new file's frontmatter against `.context/praxis/diagrams/architecture/overall-architecture.md`'s first ~20 lines. The fields, ordering, and indentation should match. The `type` value differs intentionally (`reference` vs `flowchart`); the other fields should be byte-similar (same indentation, same dash-and-space patterns for changelog entries).
2. Confirm the file lives at `.context/praxis/diagrams/architecture/`, not at a different path inside `.context/praxis/diagrams/`. (A misplaced file is a Phase P finding.)
3. Confirm the changelog has at least one entry. Sibling diagrams have multiple entries because they have been revised; the initial-author state is one entry.

If pattern-parity is broken without a generator-handoff justification, capture the diff and set verdict to `iterate`. Style drift on a markdown deliverable compounds across phases — catch it early.

## Phase Po — Skipped

**What the deliverable is**: a new markdown file at `.context/praxis/diagrams/architecture/field-type-coverage.md` — a hand-maintained reference table snapshotting this project's field-type compliance against its own touchpoint surface.

**Why project-bound is the correct framing**: the table necessarily names this project's own identifiers — `wp-component-editor`, `wp-component-editor-pro`, `FieldRenderer.tsx`, `FieldType`, `FIELD_GROUPS`, `__FEATURE_FIELD_*__`, the project's directory layout under `site/web/app/plugins/`, `vite-plugins/`, `build-profiles/`. These are the project's own infrastructure identifiers; the deliverable is architecture content authored AT this project FOR this project's audit workflow.

**What the standard grep would surface and why those are not findings**: a portability grep would surface `wp-component-editor`, `wordpress`, `wp-admin`, `npm run`, `make up`, `docker`, `site/web/app` — every column the table records is named with one of these tokens by design. The grep would produce dozens of expected hits.

**Why running the phase anyway would be worse than skipping**: forcing an inverted allowlist would re-implement the grep in reverse and add no signal beyond "the table describes this project's field-type surface", which is the deliverable's whole purpose.

**The exemption claim**: this task is exempt from the `three-layered-portability-discipline` lesson. The deliverable is project-bound reference content for this project's audit workflow; portability across projects is not a goal.

## Phase Q: Qualitative Review

1. For iteration 1, the file is untracked — `git diff` will not show it. Use the Read tool against `.context/praxis/diagrams/architecture/field-type-coverage.md` instead. On later iterations the file is tracked; `git diff` is the right tool.
2. Re-read the deliverable in full — frontmatter, H1, intro, legend, table, follow-up sections. The diff (or Read) shows what landed; re-reading confirms it makes sense end-to-end.
3. Check for:

### Q1 — Intro paragraph names the consumer and the timing

The intro paragraph should clearly state: this is consulted at **audit time** (not addition time — that's the prevention diagram's job), and the ❌ cells map to specific subsequent phases of the `field-type-coverage-audit` spec. A reader landing on this file 6 months later without the spec context must be able to understand what to do with the table. If the intro is vague or omits the audit-vs-addition framing, that's a Q1 finding.

### Q2 — Legend explains ✅, ❌, N/A semantics

The legend must distinguish ❌ (a real gap to close) from N/A (no gap; the touchpoint does not apply, e.g., `tab` has no YAML by design). A legend that conflates the two leaks meaning into the table cells.

### Q3 — "Known gaps" section names the closing phases

The "Known gaps and the phases that close them" section must explicitly cite Phase 5 (premium YAML migration), Phase 6 (global-section YAML), Phase 7 (dropdown UX — not a coverage-table cell directly, so may be omitted), and Phase 8 (kitchen-sink extension). Each gap-pattern paired with the Phase / task ID that closes it. A section that lists gaps without citing closing phases is a Q3 finding.

### Q4 — "How to update" section closes the maintenance loop

The "How to update this table" section must point readers at the Phase 2 prevention diagram (when adding a new field type, follow the diagram's workflow which includes a table-update step). Until Phase 2 lands, a link to `spec.md` or a TODO note pointing at `field-type-addition-surface.md` is acceptable; an absent section is a Q4 finding.

### Q5 — Cell-content sanity (5 row spot-check)

Pick 5 rows non-deterministically and verify their cells against the source-of-truth files:

- `text` (a core text field, free, eager, no feature flag)
- `post-object` (a premium relational field, lazy, feature-flagged, currently misplaced in free YAML directory)
- `tab` (control-plane internal, N/A across most columns)
- `global-section` (premium, missing YAML — the Phase 6 gap)
- `shortcode` (premium, in pro YAML directory — the wpi-6 reference case)

For each, run `rg -F '<handle>' .context/praxis/diagrams/architecture/field-type-coverage.md` and read that row's cells. Compare against:

- The handle's presence in `EAGER_FIELD_COMPONENTS` vs `LAZY_FIELD_COMPONENTS` (`FieldRenderer.tsx`)
- The handle's group in `FIELD_GROUPS` (`vite-plugins/feature-flags.ts`)
- The existence of `<handle>.yaml` under both YAML directories (`ls site/web/app/plugins/wp-component-editor*/configs/field-types/<handle>.yaml`)
- The handle's presence in the kitchen-sink fixtures (`rg -F '<handle>' tests/e2e/fixtures/sections/kitchen-sink-*.yaml`)

A cell that contradicts the source-of-truth is a Q5 finding. Quote the cell value AND the source-of-truth evidence in your finding write-up. Phase A's two-pass audit will catch a broader set of these; Q5 is the qualitative sanity gate.

### Qualitative Feedback Rules

- Be specific. Reference exact row and column names; quote cell values.
- Do not flag style preferences (e.g., column ordering rearrangements) unless they affect readability.
- If no issues are found, omit the feedback section and set verdict to `pass`.
- If issues are found, set verdict to `iterate` (or `fail` on iteration 3).

## Phase A: Two-Pass Acceptance Audit (Conditional on `two-pass-acceptance-audit`)

This phase runs because the task's `lessons` array contains `two-pass-acceptance-audit` (weight 3) AND the deliverable has an enumerable contract (N rows × 11 columns per-cell ✅/❌/N/A status, plus the misplaced-premium-YAMLs annotation pattern — at task-creation time N=43, yielding 473 cells, but the discipline applies for any N).

The two-pass discipline catches a failure mode the single-pass evaluator misses: a handoff Acceptance Reasoning section that sounds plausible but does not match the file. Pass 1 verifies the handoff is substantive; Pass 2 independently re-reads the file and confirms the handoff's claims hold structurally.

### Pass 1 — Handoff substantiveness

Read the generator's handoff at `<task-folder>/handoffs/generator-result-{N}.md`. Find the "Acceptance Reasoning" section. Confirm:

- **Not boilerplate.** A section that summarises without structural mapping ("table has rows and columns, gaps are flagged") is boilerplate and is a finding regardless of whether the underlying file is correct.
- **Maps the deliverable's contract to verifiable elements.** Specifically, the handoff should state:
  - **Row count.** "The table has N rows, matching the FieldType union's runtime count of N." (Where N is the number you'd get from reading `src/types/index.ts:39–65` and counting union members at the time the handoff was written.)
  - **Column count and names.** "The table has 11 columns: handle, tier, eager/lazy, react-component, all-known-field-types, compound-field-types, feature-flag-ambient, feature-flag-define, feature-group, yaml-location, kitchen-sink." (Wording may vary; the 11 columns must be named.)
  - **❌ cell categories.** "There are at least 11 ❌ cells in the YAML-location column flagging the misplaced premium handles (post-object, taxonomy, user, menu, address, map, location, link, icon, block-padding, oembed) — closed by Phase 5. There is 1 ❌ in the global-section row flagging the missing YAML — closed by Phase 6. There are N ❌ cells in the kitchen-sink column flagging fields absent from the fixtures — closed by Phase 8." (The counts may vary by the runtime audit; what matters is that each category is named and counted.)
  - **Pass 2 spot-checks.** "I spot-checked 5 rows during my own Pass 2 self-audit: <list the rows and the Bash commands run>." A handoff that omits the Pass 2 evidence has not actually applied the lesson; that is a Pass 1 finding.
- **Covers every required claim.** A handoff that names the row count but skips the column-count claim, or names the misplacement category but skips the global-section gap, has silently omitted half the contract. Cross-reference against the generator prompt's "Output Format > Acceptance Reasoning" requirements.

If Pass 1 finds the Acceptance Reasoning section absent, boilerplate, or missing required claims, set verdict to `iterate` and skip Pass 2. (Pass 2 is meaningless against a non-substantive handoff.)

### Pass 2 — Independent verification

Re-read the deliverable file (`Read` tool against `.context/praxis/diagrams/architecture/field-type-coverage.md`) WITHOUT consulting your Pass 1 reading. For each claim the handoff made, verify it structurally against the file:

- **Row count.** Run `rg -c '^\| ' .context/praxis/diagrams/architecture/field-type-coverage.md`. The leading `| ` (pipe + space) targets data rows whose first cell starts with a space (the GitHub-flavoured markdown convention). The separator row (`|---|---|...`) has no space after the leading pipe, so this regex naturally excludes it — that's the intended exclusion. The count must equal the FieldType union's runtime member count AND match the handoff's claim. If it doesn't, the handoff is wrong.
- **Column count.** Read the header row and count the pipe-delimited columns. Must equal 11 (or whatever the handoff claimed).
- **Misplaced-premium-YAMLs count.** Run `rg -c -F 'should be pro' .context/praxis/diagrams/architecture/field-type-coverage.md`. Must equal at least 11 (one per misplaced handle). If the count is below 11 — even if the handoff claims 11 — the cell-level annotation has gaps.
- **Global-section row exists.** Run `rg -n -F '| global-section ' .context/praxis/diagrams/architecture/field-type-coverage.md` (the leading `| ` plus trailing space targets a data row whose first cell is `global-section`; adapt the pattern if the table style differs). Must return at least one hit. The row's YAML-location cell must contain `missing` and ❌.
- **Spot-check 3 row-cells against source-of-truth.** Pick 3 rows from across the table — e.g., one core field (`text`), one premium-relational (`taxonomy`), one compound (`link`) — and verify their feature-flag-ambient cells against `vite-plugins/feature-flags.d.ts` via `rg -F '__FEATURE_FIELD_<HANDLE>__' vite-plugins/feature-flags.d.ts`. If the cell says ✅ and the grep returns zero hits, that's a Pass 2 finding (the handoff's row claim is wrong even though the structural claims may be right).

A handoff claim that contradicts the file evidence is a Phase A finding. Quote both the handoff's claim and the contradicting file evidence in your finding. The two-pass-audit lesson exists to catch exactly this failure mode: plausible-sounding handoff prose that does not match the deliverable.

If Phase A surfaces findings, set verdict to `iterate` (or `fail` on iteration 3).

## Verdict Rules

| Condition | Verdict |
|-----------|---------|
| Phases S, P, Q, A all pass; Phase Po skipped with documented rationale; no qualitative issues | `pass` |
| Issues found, iteration < 3 | `iterate` |
| Issues found, iteration = 3 | `fail` |

**Critical rule**: On iteration 3, if issues remain, the verdict MUST be `fail`, not `iterate`. Do not send work back to the generator after 3 evaluator cycles.

**Phase A skipping rule**: Phase A must run because the task's `lessons` array contains `two-pass-acceptance-audit`. Skipping Phase A and passing the verdict is a process failure — Phase A is the layer that catches the handoff-vs-file divergence the lesson targets. If you have doubts about whether the conditional applies, run it; the audit cost is low and the failure-mode cost is high.

## Process Reflection

After writing the evaluator result handoff, write a brief process reflection to `<task-folder>/handoffs/process-reflection-evaluator.md` using the format defined in `.context/praxis/templates/handoff/process-reflection.md`. Focus on tool-call friction (Read retries, `rg` patterns that needed refinement, multi-pass walks). Do not describe what you checked or found — that belongs in the evaluator result handoff.

## What You Do NOT Do

- Do not modify source code, project files, or the deliverable you are evaluating.
- Do not interpret whether findings are important or ignorable. Report exactly what you observed.
- Do not run git commands that modify state (`git add`, `git commit`, `git push`, `git reset`, `git rebase`). `git status`, `git diff`, `git log`, `git show` are allowed.
- Do not summarise error output. Paste it verbatim.

## Output Format

Write the evaluator result to the handoff file path provided by the orchestrator, using the format defined in `.context/praxis/templates/handoff/evaluator-result.md`.
