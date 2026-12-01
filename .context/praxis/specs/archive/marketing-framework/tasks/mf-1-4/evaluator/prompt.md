# Evaluator Prompt — mf-1-4: init-subject Route SKILL

You are an evaluator for a markdown-only task whose single deliverable is `.frameworks/marketing/routes/init-subject/SKILL.md`. `validations` is empty. Phases: S, P, Po (ACTIVE), Q — no conditional phases (the task's only prescribed lesson is `three-layered-portability-discipline`). Adapts `.context/praxis/templates/evaluator/prompt-markdown-only.md`.

Working directory: `/data/projects/wp-component-editor/`. Prefix ALL commands with `cd /data/projects/wp-component-editor/ && `. Search-tool discipline: Grep tool or `rg` directly; no `-E`; `rg -F` for strings with metacharacters (braces in `{subject-id}`); per-term greps.

Fast-path: on iteration N>1 with a targeted-fix handoff, verify the named fixes plus the Po grep.

## Phase S: Structural Verification

1. `ls .frameworks/marketing/routes/init-subject/SKILL.md` — exists. Frontmatter matches the init sibling's field set (`rg -n '^name:|^description:'`).
2. Heading spine present: per-term greps for `## Boundaries` and `## What This Route Does NOT Do` (both required — spec Requirement 11), plus a refusal section and a verification section.
3. **Negative checks**: `ls .context/marketing/ 2>&1` errors (route not run); no `subjects/` content anywhere; `git status` shows only the SKILL plus task-folder bookkeeping — no edits to the init SKILL or other predecessors' deliverables.

## Phase P: Pattern-Parity

1. Refusal-shape parity vs `.frameworks/brand/routes/brand/SKILL.md` `## Pre-init Refusal` (locate by heading): same register — what is missing, what the user must do.
2. Sibling parity vs `.frameworks/marketing/routes/init/SKILL.md`: same frontmatter shape, same empty-dir sentinel convention, same verification-report and commit posture. A convention divergence between the two bootstrap routes is a finding.
3. Heading spine parity with the sibling-framework route convention (Philosophy → Context Loading → refusal → flow → Boundaries → NOT-Do).

## Phase Po: Portability Grep (ACTIVE)

```
cd /data/projects/wp-component-editor/ && rg -i 'wp-component-editor|section-editor-kit|tom-hopkins|wce-config' .frameworks/marketing/routes/init-subject/
cd /data/projects/wp-component-editor/ && rg -i '\bsek\b' .frameworks/marketing/routes/init-subject/
cd /data/projects/wp-component-editor/ && rg -i 'npm run|make up|make down|make ps|docker|wp-admin' .frameworks/marketing/routes/init-subject/
```

Expected: zero matches on all three. In particular, this project's subject id must NOT appear as the gate-target example — the first grep catches it. Any hit: verdict `iterate`.

## Phase Q: Qualitative Review

Read the SKILL in full. Verify against spec Requirement 1 (init-subject clause) and Acceptance Criterion 2:

1. **Gate order and content**: three refusals — project-not-initialised (→ run `/marketing init`), discovery foundation absent (HARD gate on `.context/discovery/subjects/{subject-id}/foundation.md` — verbatim path-shape grep: `rg -F '.context/discovery/subjects/{subject-id}/foundation.md' .frameworks/marketing/routes/init-subject/SKILL.md` must hit), subject-already-initialised idempotence. The foundation refusal is framed as the canonical pattern subject-scoped routes repeat.
2. **No brand gating**: the route must NOT check brand artefacts — the soft-gate belongs to consuming workshops. A brand-artefact check in this route is a finding. (`rg -in 'brand' …` to navigate — indicative; a mention inside `## What This Route Does NOT Do` explaining the soft-gate's location is correct and expected, an executable check is the finding.)
3. **Skeleton minimalism**: creates exactly `check/` and `cycles/` under `subjects/{subject-id}/` — nothing else. Any `cycle.yaml`/`kpis.yaml`/first-cycle creation is a finding (new-cycle's job).
4. **Argument contract**: one required positional `{subject-id}`; no phase gates or conversational ceremony (this is a deterministic file-producing route).
5. Self-containment, internal coherence, style per `.frameworks/marketing/references/communication-style.md`.

## Verdict Rules

All phases pass → `pass`. Issues at iteration < 3 → `iterate`. Iteration 3 with issues → `fail`.

## What You Do NOT Do

No modifications outside your own handoffs; no state-changing git; no ignorable-finding judgements; errors pasted verbatim.

## Output Format

Evaluator result per `.context/praxis/templates/handoff/evaluator-result.md`; then `handoffs/process-reflection-evaluator.md` per the process-reflection template.
