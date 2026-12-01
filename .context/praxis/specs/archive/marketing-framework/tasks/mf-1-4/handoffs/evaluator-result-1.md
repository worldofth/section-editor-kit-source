# Evaluator Result: mf-1-4

# Mechanical Results
status:
  typecheck: not-applicable
  lint: not-applicable
  test: not-applicable
  build: not-applicable
  browser: not-applicable
  overall: passed

# Phase-by-Phase Evidence (markdown-only variant — Phases S, P, Po, Q; no C/A/R prescribed)

## Phase S — Structural Verification

1. `ls .frameworks/marketing/routes/init-subject/SKILL.md` — exists.
2. Frontmatter field-set parity confirmed by direct comparison:
   - init-subject: `name: init-subject`, `description: ...` (two fields only)
   - init donor: `name: init`, `description: ...` (two fields only)
   No `argument-hint`, `user-invocable`, `model`, or `effort` keys on either file.
3. Heading spine present: `## Boundaries` at line 157, `## What This Route Does NOT Do` at line 165. Refusal section present as `## Pre-Flight Gates` (line 29, three H3 gates). Verification section present as `## Step — Verification and Success Report` (line 129).
4. Negative checks:
   - `ls .context/marketing/ 2>&1` → `".context/marketing/": No such file or directory (os error 2)` — route was not run, confirmed.
   - No `.context/marketing/subjects/` content exists anywhere on disk (searched for `subjects/` directories project-wide; only `.context/discovery/subjects` and `.context/brand/subjects` exist, both pre-existing and unrelated to this route).
   - `git status --porcelain` shows: `M .context/praxis/specs/marketing-framework/tasks/mf-1-4/handoffs/index.yaml` (task-folder bookkeeping), `?? .../handoffs/generator-result-1.md`, `?? .../handoffs/process-reflection-generator.md` (task-folder bookkeeping), `?? .frameworks/marketing/routes/init-subject/` (the declared deliverable). No edits to `init`'s SKILL.md or any other predecessor deliverable.

Phase S: no findings.

## Phase P — Pattern-Parity

1. Refusal-shape parity vs `.frameworks/brand/routes/brand/SKILL.md` `## Pre-init Refusal` (Branch 1 — discovery-foundation-absent): same register confirmed — both open with a named-subject cannot-start statement, show the absent path, name the upstream framework the missing artefact belongs to, give the two discovery hand-off commands verbatim (`/discovery discovery {subject-id}` / `/discovery synthesise-foundation {subject-id}`), give the re-invoke instruction, and close with "No state was modified." init-subject's Gate 2 message mirrors this shape line-for-line in register.
2. Sibling parity vs `.frameworks/marketing/routes/init/SKILL.md`:
   - Frontmatter shape: identical two-field set (see Phase S.2).
   - Empty-dir sentinel convention: identical — init's Step 2 states "No sentinel files are written into the empty directories; an empty directory is the correct scaffold state"; init-subject's skeleton step states "No sentinel files are written into either — an empty directory is the correct scaffold state, mirroring `init`'s convention." No divergence between the two bootstrap routes.
   - Verification-report and commit posture: identical — both close with a verification table, an on-failure recovery path, and a success report naming next steps; both Boundaries sections state "It runs no git commands — the orchestrator owns commits" (init-subject explicitly: "the same posture `init` carries").
3. Heading spine: init-subject uses `## Lifecycle Role` (not `## Philosophy and Lifecycle Role`). Verified this is correct sibling-convention parity, not a deviation: cross-checked all three project init routes (`.frameworks/marketing/routes/init/SKILL.md`, `.frameworks/discovery/routes/init/SKILL.md`, `.frameworks/brand/routes/init/SKILL.md`) and all three use plain `## Lifecycle Role` — the `## Philosophy and Lifecycle Role` heading is reserved for conversational workshop routes (`brand`, `discovery`, `discovery-framework`, `category-retrospective`, `review-questions`, `synthesise-foundation`, `check`, `synthesise-system`, `foundation-impact`, `brand-framework` — confirmed via `rg -n '^## Philosophy' .frameworks/`). init-subject is a deterministic bootstrap route like its direct sibling `init`, so following the bootstrap-route convention over the conversational-route convention is the correct pattern match, not a drift.

   Minor observation (non-blocking): init's `## Step 4 — Verification and Success Report` uses three H3 subsections (`### Verification table`, `### On failure`, `### Success report`); init-subject's equivalent `## Step — Verification and Success Report` collapses the same three parts into a markdown table plus two bold-led paragraphs (`**On failure.**`, `**Success report.**`) with no H3s. Content and behavior are equivalent (table, failure path, success report) at reduced scale (2 directories vs. 7 directories + 14 files), and the generator's handoff documents this as a deliberate scale-down. This is a style-level heading-level omission, not a correctness or convention-adherence problem — not flagged as a finding per the Qualitative Feedback Rules ("do not flag style preferences or nitpicks").

Phase P: no findings.

## Phase Po — Portability Grep (ACTIVE)

```
cd /data/projects/wp-component-editor/ && rg -i 'wp-component-editor|section-editor-kit|tom-hopkins|wce-config' .frameworks/marketing/routes/init-subject/
→ zero matches (exit 1)

cd /data/projects/wp-component-editor/ && rg -i '\bsek\b' .frameworks/marketing/routes/init-subject/
→ zero matches (exit 1)

cd /data/projects/wp-component-editor/ && rg -i 'npm run|make up|make down|make ps|docker|wp-admin' .frameworks/marketing/routes/init-subject/
→ zero matches (exit 1)
```

Phase Po: no findings. Zero matches on all three greps; the project's subject id (`wp-component-editor`) does not appear as the gate-target example anywhere in the deliverable — only the `{subject-id}` placeholder form is used (verified independently, 34 occurrences per the generator's self-check, cross-confirmed by the zero-hit portability grep above).

## Phase Q — Qualitative Review

Read the deliverable in full (untracked file — used `Read`, not `git diff`, per iteration-1 convention).

1. **Gate order and content** — three refusals confirmed in the prescribed order (Gate 1 project-not-initialised → Gate 2 discovery-foundation-absent HARD gate → Gate 3 subject-already-initialised idempotence). Verbatim path-shape grep `rg -F '.context/discovery/subjects/{subject-id}/foundation.md' .frameworks/marketing/routes/init-subject/SKILL.md` hit 6 times (frontmatter description, Context Loading step 3, Gate 2 header prose, Gate 2 refusal body, Gate 2 re-invoke instruction, Boundaries paragraph) — the required verbatim path shape is present. Gate 2's trailing paragraph (lines 84) explicitly frames itself as "the canonical per-subject foundation refusal" and names all eight later subject-scoped routes by id that will copy the wording verbatim — matches Acceptance Criterion 2's "every subject-scoped route carries the same per-subject foundation refusal" clause.
2. **No brand gating** — `rg -in 'brand'` against the deliverable returns exactly one hit, inside `## What This Route Does NOT Do` (line 171), explaining the soft-gate belongs to consuming workshop routes and that init-subject "does not probe `.context/brand/` at all." No executable brand check exists anywhere in the Pre-Flight Gates section. Correct per the prompt's instruction.
3. **Skeleton minimalism** — `## Step — Create the Subject Skeleton` creates exactly `check/` and `cycles/` under `subjects/{subject-id}/`, both empty. Explicit exclusion list present: "Nothing else is created: no `cycle.yaml`, no `kpis.yaml`, no first cycle directory under `cycles/`, no session, calendar, log, or review content." No `cycle.yaml`/`kpis.yaml`/first-cycle creation anywhere in the file (confirmed via grep — all three hits are exclusion-listing prose, not creation instructions).
4. **Argument contract** — one required positional `{subject-id}` (Argument Contract section, line 16). No phase gates or conversational ceremony: Lifecycle Role paragraph 2 states "There are no phase gates and no conversational loop"; `## What This Route Does NOT Do` closes with "Does not open a facilitation dialogue, ask coverage questions, or run any workshop-shaped exchange... the route is gate, gate, gate, create, verify, report."
5. **Self-containment, internal coherence, style** — cross-references are consistent (Gate 1 → `/marketing init`, Gate 2 → the two discovery commands, success report → `/marketing new-cycle {subject-id}` then `/marketing {subject-id}`); no dangling references or half-edited paragraphs found on a full read. Checked against `.frameworks/marketing/references/communication-style.md`: flowing prose is the dominant mode; the file's few numbered/bulleted lists (the two-directory creation list, the two-way Gate 3 recovery options, the four-item Context Loading load order) are all genuinely discrete/sequential items, which the style guide's exception (a) permits. Bold usage is minimal (2 instances — `**On failure.**`, `**Success report.**`) and consistent with the guide's "avoid excessive bold" (not zero-tolerance).

Phase Q: no findings.

## Phase Po — status note

Phase Po was run (not skipped) per the task's explicit `Phase Po (ACTIVE)` designation in the task-authored evaluator prompt, overriding the markdown-only template's default-skip-for-praxis-content branch — this deliverable is a marketing-framework route intended to be portable across projects that adopt the marketing framework, matching the "run Phase Po" branch criteria (init/scaffold route whose CLI examples must remain project-agnostic).

# Qualitative Feedback

(none — no issues found)

# Verdict
verdict: pass
iteration: 1
