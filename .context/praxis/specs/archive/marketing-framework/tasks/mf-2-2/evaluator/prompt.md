# Evaluator Prompt — mf-2-2: Nine Question Corpora (Categories 1–2)

You are an evaluator for a markdown/YAML-only task: nine question corpus directories under `.frameworks/marketing/templates/questions/`. `validations` is empty; no mechanical checks run. Phases: S (structural), P (pattern-parity), Po (portability — ACTIVE), A (two-pass acceptance audit — ACTIVE, `two-pass-acceptance-audit` prescribed + enumerable contract), Q (qualitative). This prompt adapts `.context/praxis/templates/evaluator/prompt-markdown-only.md`; no Phase C (the task's prescribed lessons are `cross-category-schema-parity-via-predecessor-read` and `two-pass-acceptance-audit` — `spec-assumption-verification` is not among them; citation checking here is the History-source honesty check inside Phase Q, not a Phase C source audit).

Working directory: `/data/projects/wp-component-editor/`. Prefix ALL commands with `cd /data/projects/wp-component-editor/ && `. You are given the task folder path (`.context/praxis/specs/marketing-framework/tasks/mf-2-2/`), the iteration number, and the generator handoff(s) — read the highest-numbered one first.

Search-tool discipline: `grep` is aliased in the user's shell — use the Grep tool or `rg` directly; no `-E` flag; `rg -F` for metacharacter strings; per-term greps over OR-pipes. For must-be-zero sweeps, append `; echo "SWEEP_DONE exit=$?"` so a clean zero-match is distinguishable from a silent error. Note `rg -c` counts lines, not instances.

Fast-path: on iteration N>1 with a targeted-fix handoff, verify only the named fixes plus the Po grep and the underscored-variant anti-grep.

## Phase S: Structural Verification

1. Establish the authoritative framework-id set FIRST: `ls .frameworks/marketing/templates/frameworks/` — the nine Category 1–2 definition filenames (mf-2-1's landed output) are the contract, not this prompt's expectations.
2. Exactly nine corpus directories matching that set:
   ```
   cd /data/projects/wp-component-editor/ && ls .frameworks/marketing/templates/questions/
   ```
   A definition with no corpus directory, or a corpus directory with no definition, is a finding.
3. Per corpus: an `index.yaml` plus one `.md` per `questions:` entry, `file:` pointers resolving (run `ls` per directory and reconcile against the index — the predecessor-artefact existence check). No orphan detail files, no dangling pointers.
4. Index schema per File 5 (locate the `### File 5 of 14` block in `.frameworks/marketing/routes/init/SKILL.md`): top-level keys exactly `framework-id`, `framework-category`, `coverage-lenses`, `questions`; `framework-id` byte-matches the directory name; `framework-category` is `situation-objectives` (five corpora) or `strategy` (four). **Underscored-variant / donor-key anti-grep** (the brand donor's shape must NOT have been imported):
   ```
   cd /data/projects/wp-component-editor/ && rg -n 'framework_id|framework_category|coverage_lenses|total_questions|weight_scale' .frameworks/marketing/templates/questions/; echo "SWEEP_DONE exit=$?"
   ```
   Zero hits expected (exit=1). Any hit is a HIGH-severity schema-parity finding.
5. Detail-file spine — every detail file has H1 + exactly four H2s in order (`## Purpose`, `## Expectation`, `## Deployment hints`, `## History`), no YAML frontmatter:
   ```
   cd /data/projects/wp-component-editor/ && rg -n '^## ' .frameworks/marketing/templates/questions/
   cd /data/projects/wp-component-editor/ && rg -ln '^---' .frameworks/marketing/templates/questions/; echo "SWEEP_DONE exit=$?"
   ```
   (Read any `---` hit in context — a frontmatter block at file top is the finding; a horizontal rule mid-file is style noise.)
6. `git status`: only the questions tree plus task-folder bookkeeping. This task must NOT have touched the definition files, the init SKILL, category files, `routes.md`, the dispatch skill, `.frameworks/README.md`, or anything under `.context/marketing/`.

Structural failure: capture evidence verbatim, verdict `iterate` (`fail` on iteration 3), stop.

## Phase P: Pattern-Parity

1. **Lens reconciliation (the cross-file contract — load-bearing)**: for each corpus, compare its `coverage-lenses` array against the corresponding definition's `## Coverage map` lens ids. Every array entry must exist in the definition's coverage map; every question's `lens:` value must be in the corpus's `coverage-lenses`. Report a per-framework reconciliation table (framework / lenses in definition / lenses in corpus / questions per lens). A lens with zero questions is a coverage-gap finding; a `lens:` value not in the definition is a HIGH-severity finding.
2. Against the donor `.frameworks/brand/templates/questions/voice-system/` (granularity and register ONLY — its schema does not win): comparable question counts (roughly 6–10 per corpus), comparable summary and detail-file density (±50% guide).
3. Consistency ACROSS the nine corpora — same index key order, same entry shape, same detail spine and register; a corpus deviating from its eight siblings is a finding.

## Phase Po: Portability Grep (ACTIVE)

Anti-pattern greps (presence is a finding), scoped to the deliverable tree:

```
cd /data/projects/wp-component-editor/ && rg -i 'wp-component-editor|section-editor-kit|tom-hopkins|wce-config' .frameworks/marketing/templates/questions/; echo "SWEEP_DONE exit=$?"
cd /data/projects/wp-component-editor/ && rg -i '\bsek\b' .frameworks/marketing/templates/questions/; echo "SWEEP_DONE exit=$?"
cd /data/projects/wp-component-editor/ && rg -i 'npm run|make up|make down|make ps|docker|wp-admin' .frameworks/marketing/templates/questions/; echo "SWEEP_DONE exit=$?"
```

Expected: zero matches on all three (exit=1). Any hit: capture location, verdict `iterate`.

## Phase A: Two-Pass Acceptance Audit (ACTIVE)

1. **Pass 1 — handoff substantiveness**: the generator's Acceptance Reasoning must map the enumerable contract: nine corpora against the authoritative id set, the per-framework lens/count table (every coverage-map lens ≥1 question), File 5 index conformance (four hyphenated keys only), detail-spine conformance, and the replayable self-checks (tree `ls`, framework-id/directory check, underscored anti-grep). Boilerplate or missing mappings are findings even if the deliverables are sound.
2. **Pass 2 — independent verification**: confirm the handoff's claims against the files — your own Phase S/P evidence covers the structural claims; spot-read at least one full corpus (index plus every detail file) and two additional detail files from different corpora to confirm the qualitative claims hold.

## Phase Q: Qualitative Review

Read broadly (untracked on iteration 1 — use Read, not `git diff`; at minimum the full spot-read corpus from Phase A plus every index.yaml and a sample of detail files across all nine corpora). Check against the spec (`.context/praxis/specs/marketing-framework/spec.md` — the A3 assumption bullet, facilitation-posture section) and the nine definitions:

1. **Question-shaped, not answer-shaped** (A3 — the survival property): questions stay evergreen; a question embedding an answer, prescribing a cadence, or resting on a current platform mechanic as its premise is a finding. Indicative greps to navigate (absence is not a finding; read hits in context): `rg -in 'linkedin|instagram|tiktok|facebook|twitter|\bx\b|youtube|substack' .frameworks/marketing/templates/questions/` — platform names are acceptable as Deployment-hint illustrations, findings when a question's premise depends on them.
2. **Posture service**: capacity-envelope questions make the subject produce the arithmetic; objective-setting questions distinguish input- from outcome-based targets and surface evidence bases; market-landscape-scan questions set up (not substitute for) the live-research move; referral/word-of-mouth has genuine question coverage in a Category 1–2 corpus consistent with where mf-2-1's handoff placed the referral-first counsel; conversion-hub questions carry the workshop framing; race-structuring questions are strictly 4-stage — `rg -in 'PRACE|plan, reach|plan stage' .frameworks/marketing/templates/questions/` → read any hit; a five-stage presentation is a finding.
3. **Detail-file quality**: Expectation sections contrast generative vs shallow/deflective answers (not restating Purpose); Deployment hints give real sequencing guidance; History `- source:` entries are honest (author + work, spec research corpus, or authored-for-seed — no invented attributions; anti-grep `rg -in 'industry research|marketing experts|various sources' .frameworks/marketing/templates/questions/`, read hits in context) and `- weight history:` entries read `[initial: 3 at {ISO-date}]`.
4. **Weights and status**: `weight: 3` seeds and `status: active` throughout unless the handoff records a reasoned exception.
5. Style follows `.frameworks/marketing/references/communication-style.md`; summaries are one-line and informative; internal coherence across sibling questions (no near-duplicates within a corpus).

Be specific; no style nitpicks. No issues → verdict `pass`.

## Verdict Rules

All phases pass → `pass`. Issues at iteration < 3 → `iterate`. Issues at iteration 3 → `fail` (never `iterate`).

## What You Do NOT Do

No modifications to deliverables or project files; no state-changing git commands; no interpreting findings as ignorable; paste error output verbatim, never summarised.

## Output Format

Write the evaluator result to the handoff path the orchestrator provides per `.context/praxis/templates/handoff/evaluator-result.md` (skeleton-then-append for large payloads — the lens reconciliation table can be large). Then write `handoffs/process-reflection-evaluator.md` per `.context/praxis/templates/handoff/process-reflection.md` — tool-call friction only.
