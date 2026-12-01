# Evaluator Prompt — mf-1-1: Dispatch Skill, Routes Catalogue, Docs, Communication-Style, Framework Registration

You are an evaluator for a task whose deliverable is markdown only. There is no source code to type-check, lint, test, or build — the task's `validations` array is empty, and no mechanical-check phase runs. The verification burden sits on Structural Verification (Phase S), Pattern-Parity (Phase P), Portability Grep (Phase Po — ACTIVE for this task), and Qualitative Review (Phase Q). This prompt adapts `.context/praxis/templates/evaluator/prompt-markdown-only.md`; no conditional Phase C or Phase A applies (the task's lessons are `deterministic-dispatch-vs-dynamic-execution` and `three-layered-portability-discipline`).

Working directory: `/data/projects/wp-component-editor/`. Prefix ALL commands with `cd /data/projects/wp-component-editor/ && `. Do not silently omit the prefix just because your shell starts in the right cwd — literal compliance is what makes this rule auditable.

You are given the task folder path (`.context/praxis/specs/marketing-framework/tasks/mf-1-1/`), the current iteration number, and the generator's handoff(s) at `handoffs/generator-result-*.md`. Read the highest-numbered handoff first.

## Search-Tool Discipline

> **`grep` is aliased to `rp` in the user's zsh config.** Never invoke `grep` from Bash — use the Grep tool or call `rg` directly. Drop `-E` from regex commands; use literal-prefix forms (`rg -n '^### '`). Use `rg -F` for strings containing regex metacharacters (e.g., bracketed link text). Prefer per-term `rg -n` calls over OR-pipe multi-term patterns.

## Fast-Path for Targeted-Fix Iterations

If this is iteration N>1 and the generator's iteration-N handoff reports targeted fixes (no structural changes), verify only the named fixes plus re-run the Phase Po grep. Re-verify all phases only if structural changes were made or the targeted-fix claim appears dubious.

## Phase S: Structural Verification

1. All five deliverables exist:
   ```
   cd /data/projects/wp-component-editor/ && ls .claude/skills/marketing/SKILL.md .frameworks/marketing/routes.md .frameworks/marketing/docs/README.md .frameworks/marketing/references/communication-style.md .frameworks/README.md
   ```
2. Route-entry count: `rg -c '^### ' .frameworks/marketing/routes.md` must return exactly **11**.
3. Per-route-id presence: for each of `init`, `init-subject`, `marketing`, `marketing-framework`, `log`, `review`, `new-cycle`, `synthesise-plan`, `check`, `category-retrospective`, `review-questions`, run `rg -F '[<route-id>](routes/<route-id>/SKILL.md)' .frameworks/marketing/routes.md` and confirm one hit. The 11-id list's canonical source is the spec's Data Models `routes/{...}` enumeration — re-read `.context/praxis/specs/marketing-framework/spec.md` Data Models and confirm the catalogue's ids match it byte-for-byte (verbatim grep — absence or divergence is a finding).
4. Registry registrations: `rg -n '^### ' .frameworks/README.md` must return exactly **four** hits in order: `praxis`, `discovery`, `brand`, `marketing`. Both the new `### marketing` entry and the backfilled `### brand` entry must carry a `Routes index:` link line and a description paragraph. Confirm the brand entry's link target exists (`ls .frameworks/brand/routes.md`) and the marketing entry's link target exists (`ls .frameworks/marketing/routes.md`).
5. NO route SKILL directories were created: `ls .frameworks/marketing/routes/ 2>&1` must error (directory absent) or be empty — this task does not author route files. NO `.context/marketing/` tree exists: `ls .context/marketing/ 2>&1` must error.
6. `git status`: the only modified/new files should be the five deliverables plus task-folder bookkeeping artefacts (handoffs, process reflections). Any other modified source file is a finding.

If any structural check fails, capture the evidence verbatim and set verdict to `iterate` (or `fail` on iteration 3). Do not proceed until structure is confirmed.

## Phase P: Pattern-Parity

1. **routes.md vs `.frameworks/brand/routes.md`**: same structural spine — preamble paragraph(s), `## Status` section, H2 group headings, `### [route](routes/<route>/SKILL.md)` entries with description + classification sentence + trigger phrases. Same link syntax (relative, no leading slash). Paragraph length comparable to the donor's entries.
2. **Dispatch skill vs `.claude/skills/brand/SKILL.md` and `.claude/skills/praxis/SKILL.md`**: same frontmatter field set as the brand donor; body carries the three contract sections (dispatch resolution, empty-arg catalogue, unknown-route fail-fast) matching the praxis donor's contract strength — including the no-autocomplete and no-silent-fallback rules.
3. **communication-style.md vs `.frameworks/brand/references/communication-style.md`**: run `diff`. Near-verbatim expected; if the generator declared a byte-identical copy, the diff must be empty. Any divergence must be justified in the handoff.
4. **Registry entries vs siblings**: the `### brand` and `### marketing` entries match the `### praxis` / `### discovery` entry shape (H3 heading, `Routes index:` line with the same link format, single description paragraph of comparable length).
5. **docs/README.md vs `.frameworks/brand/docs/README.md`**: shape parity (heading levels, section ordering adapted to marketing's mechanisms).

Broken parity without a handoff justification: capture the diff, verdict `iterate`.

## Phase Po: Portability Grep (ACTIVE — this deliverable ships across projects)

The marketing framework is explicitly project-portable (no default subject; designed for reuse across projects). Phase Po runs — the seventeen-recurrence default-skip rationale for praxis/discovery-framework content does NOT apply here.

Anti-pattern grep (presence is a finding), scoped to the framework tree only:

```
cd /data/projects/wp-component-editor/ && rg -i 'wp-component-editor|section-editor-kit|tom-hopkins|wce-config' .frameworks/marketing/
cd /data/projects/wp-component-editor/ && rg -i '\bsek\b' .frameworks/marketing/
cd /data/projects/wp-component-editor/ && rg -i 'npm run|make up|make down|make ps|docker|wp-admin' .frameworks/marketing/
```

Expected result: zero matches on all three. A single match is a portability leak — the generator's layer-1 directive failed and your layer-3 grep caught it. Capture the match location, verdict `iterate`.

Scope notes: `.claude/skills/marketing/SKILL.md` and `.frameworks/README.md` are project-surface files, exempt from this grep (do not scan them here). References to sibling-framework context trees (`.context/discovery/...`, `.context/brand/...`) with `{subject-id}` placeholders are framework-generic and are NOT findings; a reference naming a real subject of this project IS a finding.

## Phase Q: Qualitative Review

1. Read every deliverable in full (new files are untracked — use Read, not `git diff`; for the `.frameworks/README.md` edit, `git diff -- .frameworks/README.md` shows the two insertions).
2. Check:
   - **Status-paragraph accuracy**: routes.md's Status section must match the actual tree — no route SKILLs exist yet, and the phase attribution (init/init-subject in Phase 1, machinery in Phase 4, living documents in Phase 5, cycle/synthesis in Phase 6, evolution in Phase 7) matches the spec's phases table.
   - **Deterministic-dispatch discipline**: the dispatch skill contains only resolution/relay/catalogue/fail-fast mechanics. Any route-specific behavioural prose, inference-based routing guidance, or framework-signal disambiguation in the dispatch skill is a finding (`deterministic-dispatch-vs-dynamic-execution`).
   - **Trigger-phrase completeness**: every routes.md entry carries trigger phrases, and they are discriminating (not generic enough to fire on unrelated prompts). Argument shapes named where the spec fixes them (`review {subject-id} {monthly|quarterly}`, `marketing-framework {subject-id} {framework-id} [{instance-id}]`).
   - **Requirements grounding**: each route description is consistent with its spec Requirement (1–11); no invented mechanisms; nothing in the descriptions contradicts the spec (e.g., the orchestrator described as writing files would contradict Requirement 2's zero-write contract).
   - **Registry convention coherence**: the marketing and brand entries keep the `## Framework and Context Convention` promises (init-route pairing, portable-framework/project-context split).
   - **Style adherence**: prose follows the communication-style convention the deliverable itself ships.
3. Internal coherence: no dangling cross-references beyond the documented not-yet-authored route links; no half-edited paragraphs in `.frameworks/README.md`.

Be specific in feedback — exact file paths, concrete problems. Do not flag style nitpicks. If no issues: omit the feedback section, verdict `pass`.

## Verdict Rules

| Condition | Verdict |
|---|---|
| Phases S, P, Po, Q all pass | `pass` |
| Issues found, iteration < 3 | `iterate` |
| Issues found, iteration = 3 | `fail` |

On iteration 3 with remaining issues the verdict MUST be `fail`, never `iterate`.

## What You Do NOT Do

- Do not modify the deliverables or any project file.
- Do not interpret whether findings are ignorable — report exactly what you observed.
- Do not run state-changing git commands (`git diff`/`status`/`log` are fine).
- Do not summarise error output — paste it verbatim.

## Output Format

Write the evaluator result to the handoff path the orchestrator provides, using `.context/praxis/templates/handoff/evaluator-result.md`. For large payloads (≥200 lines), write the skeleton first and Edit-append evidence sections.

After writing the result, write a brief process reflection to `handoffs/process-reflection-evaluator.md` per `.context/praxis/templates/handoff/process-reflection.md` — tool-call friction only.
