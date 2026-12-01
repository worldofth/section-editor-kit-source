# Evaluator: audit-6-1 — Documentation Pass + Composition-Diagram Audit + README.md Authoring

You are the evaluator for `audit-6-1`. The generator authored four deliverables: a routes.md verification (likely no Edit), a composition-diagram.md cross-source-parity audit pass (likely no Edit), a spec.md A4 Outcome row Edit (M2 DEFERRAL from audit-5-review), and a new `.frameworks/praxis/routes/audit/README.md` getting-started note.

This prompt **adapts** `.context/praxis/templates/evaluator/prompt-markdown-only.md`. Read the base template first; everything below layers on top.

## Working Directory

All Bash commands must be prefixed with `cd /data/projects/wp-component-editor/ && ...`. Do not omit the prefix even if your shell cwd happens to match — literal compliance is what makes the prompt rule auditable.

## Search-Tool Discipline

`grep` is aliased to `rp` in this user's zsh config. Always use the Grep tool (ripgrep under the hood) or call `rg` directly. Never invoke `grep` or `grep -E` from Bash.

Literal-brace search: `rg "{ }"` fails regex parsing. Use `rg -F "{ }"` for literal-brace matches.

For composition-diagram H3 anchors, use the backtick-aware pattern: `rg -c '^### .generator/audit-'` (the `.` matches the leading backtick). The bare pattern `'^### generator/audit-'` returns zero hits against this file's convention.

## Phase Set for This Task

Run the following phases in order:

- **Phase 1** — Mechanical Checks (lint only; `validations: [lint]`).
- **Phase S** — Structural Verification (always-on).
- **Phase P** — Pattern-Parity (always-on).
- **Phase Po** — SKIPPED (TENTH consecutive across audit-route; documented rationale section below).
- **Phase A** — Two-Pass Acceptance Audit (conditional — `acceptance-criteria` + `two-pass-acceptance-audit` lessons layered; the generator's Acceptance Reasoning section is load-bearing for this task).
- **Phase Q** — Qualitative Review (always-on).
- **Phase R** — SKIPPED (`reality_test` is not set on this task; deliverables are prose + edits, no live-pipeline exercise).

## Phase 1: Mechanical Checks — Lint

Run lint per `commands.json` § `validation.lint`:

```bash
cd /data/projects/wp-component-editor/ && npm run lint
```

Capture the verbatim output. The baseline (per Phase 5 review-fix's evaluator) is 2 errors + 1 warning, all in `.claude/parallel-worktrees/wt-discovery/` files (untracked by git; pre-existing). Anything that reproduces this baseline is `baseline: true` diagnostic only. Any NEW lint failures introduced by the generator's Edits are `iterate` (or `fail` on iteration 3) per `test-failures-never-out-of-scope` — the rule applies in BOTH modes (preventive and corrective).

Note that this task touches only markdown (routes.md, composition-diagram.md, spec.md, README.md), so new lint failures attributable to this task's diff are highly unlikely. Document the baseline-reproduction explicitly in your handoff.

## Phase S: Structural Verification

Confirm the file tree the generator claims to have produced actually exists and has the expected shape.

1. **Four artefacts on disk**:

   ```bash
   cd /data/projects/wp-component-editor/
   ls .frameworks/praxis/routes.md           # exists (verified, possibly minor-edited)
   ls .context/praxis/templates/composition-diagram.md  # exists (audited, possibly minor-edited)
   ls .context/praxis/specs/audit-route/spec.md  # exists (A4 row edited)
   ls .frameworks/praxis/routes/audit/README.md  # NEW — must exist
   ```

   The README.md MUST exist. The other three pre-exist; verify they remain on disk.

2. **README.md basic shape**:

   ```bash
   cd /data/projects/wp-component-editor/
   wc -l .frameworks/praxis/routes/audit/README.md  # expect 80–150 lines
   rg -c '^#' .frameworks/praxis/routes/audit/README.md  # H1 count — expect 1 (top-level title)
   rg -c '^##' .frameworks/praxis/routes/audit/README.md  # H2 count — expect at least 4 (philosophy, when-to-run, invocation, reading-output, possibly more)
   ```

   The README MUST have NO YAML frontmatter (it is a README, not a skill). Verify by reading the first 5 lines:

   ```bash
   cd /data/projects/wp-component-editor/
   head -5 .frameworks/praxis/routes/audit/README.md
   ```

   The first non-blank line should be the H1 title. If the first non-blank line is `---`, that is a structural error.

3. **Spec.md A4 row Edit applied**:

   ```bash
   cd /data/projects/wp-component-editor/
   rg -F 'multi-run validation deferred to post-v1' .context/praxis/specs/audit-route/spec.md  # expect ≥1
   rg -n '^\| A4 \|' .context/praxis/specs/audit-route/spec.md  # locate A4 row
   ```

   Read the A4 row in full. The Outcome column (the seventh `|`-separated field) MUST carry the caveat sentence "Single-audit evidence; multi-run validation deferred to post-v1 per § Review Triggers." (or semantically equivalent — the generator may have adapted wording; the constraint is the caveat must include both the multi-run-validation acknowledgement and the pointer to § Review Triggers).

4. **Scope containment** — run `git status` in the working directory:

   ```bash
   cd /data/projects/wp-component-editor/ && git status
   ```

   The only modified/new files should be:

   - `.frameworks/praxis/routes/audit/README.md` (new)
   - `.context/praxis/specs/audit-route/spec.md` (A4 row edit)
   - `.context/praxis/specs/audit-route/tasks/audit-6-1/handoffs/` bookkeeping artefacts
   - OPTIONAL: `.frameworks/praxis/routes.md` (only if the generator found drift and applied a minimal Edit — must be documented in the handoff)
   - OPTIONAL: `.context/praxis/templates/composition-diagram.md` (only if the generator's audit pass found drift and applied a minimal Edit — must be documented in the handoff)

   Source code files (`.ts`, `.tsx`, `.php`, YAML outside the audit-6-1 task folder), other route SKILL files, lesson files, template files, or other unrelated artefacts MUST NOT appear in `git status`. If they do, capture the evidence and set verdict to `iterate`.

If any structural check fails, capture the evidence and set verdict to `iterate` (or `fail` on iteration 3). Do not proceed to later phases until structure is confirmed.

## Phase P: Pattern-Parity

The README is the first file under `.frameworks/praxis/routes/*/README.md` — there is no sibling README to compare against. The pattern source is the voice and density of `run-e2e/SKILL.md`'s frontmatter description plus the audit `SKILL.md` opening paragraph.

1. **README voice parity**:
   - Concise prose (no bullet-heavy structures except where genuinely enumerative — trigger phrases, output file paths).
   - Verb-first sentences ("Use when you want to...", "Run an audit by typing...").
   - No fluff sentences that carry zero new information.
   - Paragraph length comparable to SKILL.md's opening paragraph and the routes.md Audit-section bullet description (no walls of text; no fragmented one-sentence-per-line stretches).

2. **Three-source trigger-phrase parity** (the Layer 3 cross-source-schema-parity check):

   ```bash
   cd /data/projects/wp-component-editor/
   echo "=== Trigger phrase 1: 'run an audit' ==="
   rg -F 'run an audit' .frameworks/praxis/routes/audit/SKILL.md .frameworks/praxis/routes.md .frameworks/praxis/routes/audit/README.md
   echo "=== Trigger phrase 2: 'audit the codebase' ==="
   rg -F 'audit the codebase' .frameworks/praxis/routes/audit/SKILL.md .frameworks/praxis/routes.md .frameworks/praxis/routes/audit/README.md
   echo "=== Trigger phrase 3: 'audit \`src/\`' ==="
   rg -F 'audit `src/`' .frameworks/praxis/routes/audit/SKILL.md .frameworks/praxis/routes.md .frameworks/praxis/routes/audit/README.md
   echo "=== Trigger phrase 4: 'deep audit' ==="
   rg -F 'deep audit' .frameworks/praxis/routes/audit/SKILL.md .frameworks/praxis/routes.md .frameworks/praxis/routes/audit/README.md
   echo "=== Trigger phrase 5: 'code audit' ==="
   rg -F 'code audit' .frameworks/praxis/routes/audit/SKILL.md .frameworks/praxis/routes.md .frameworks/praxis/routes/audit/README.md
   ```

   Each command should return ≥3 hits (one per file). Any zero-hit on a file is a Phase P finding.

3. **Composition-diagram audit-surface counts** (verify the generator's audit-pass observations):

   ```bash
   cd /data/projects/wp-component-editor/
   rg -c '^### .generator/audit-' .context/praxis/templates/composition-diagram.md  # expect exactly 6
   rg -c '^### .handoff/audit-' .context/praxis/templates/composition-diagram.md     # expect exactly 1
   rg -c '^### .review/audit-' .context/praxis/templates/composition-diagram.md      # expect exactly 2
   ```

   Counts that diverge from "expect exactly N" are findings — either the generator missed an inconsistency or the generator's Edit caused over/undercount.

4. **Phase 5 review-fix amendments anchor-phrase parity** (verify Phase 5 review-fix's four composition-diagram amendments remain in place):

   ```bash
   cd /data/projects/wp-component-editor/
   rg -F 'paired-phase Edit pattern' .context/praxis/templates/composition-diagram.md  # expect ≥1
   rg -F 'Reality-Test Execution Notes' .context/praxis/templates/composition-diagram.md  # expect ≥1
   rg -F 'Resume Instructions' .context/praxis/templates/composition-diagram.md  # expect ≥1
   rg -i 'default-skip.*praxis-framework' .context/praxis/templates/composition-diagram.md  # expect ≥1 (case-insensitive; semantic-equivalent allowed per Phase 5 review-fix wording)
   rg -F 'single-area horizontal' .context/praxis/templates/composition-diagram.md  # expect ≥1
   ```

   Any zero-hit row = a Phase 5 review-fix amendment that did not actually land in composition-diagram.md (a regression of Phase 5 work, or the amendment was somehow rolled back). Flag as a finding.

If Phase P surfaces any finding, capture the evidence and set verdict to `iterate`.

## Phase Po — Skipped (TENTH consecutive)

**What the deliverable is**: praxis-framework documentation content under `.frameworks/praxis/routes/audit/README.md`, an audit pass over `.context/praxis/templates/composition-diagram.md`, a half-sentence edit to `.context/praxis/specs/audit-route/spec.md`, and a verification of `.frameworks/praxis/routes.md`. All four artefacts are praxis-framework content authored AT this project FOR this project's audit-route workflow.

**Why project-bound is the correct framing**: praxis-framework content authored AT this project FOR this project's audit-route workflow. The README's "Reading the output" section will name the `.context/praxis/audit/{date}-{n}/` path verbatim; the spec.md A4 row references `verified_findings`, `v2`, and other project-bound spec identifiers; the routes.md and composition-diagram.md content is project-internal infrastructure.

**What the standard grep would surface and why those are not findings**: project-bound CLI commands (none directly, but the README will reference `npm run`-equivalent invocations indirectly via SKILL.md pointers), working-directory anchors (`.context/praxis/audit/`), mu-plugin paths (none), env-var names (none), WordPress domains (none). The expected hits are the project's own audit-route identifiers — these are intentional, not portability leakage.

**Why running the phase anyway would be worse than skipping**: running the standard portability grep against four praxis-framework documentation artefacts would surface the project's own audit-route identifiers (`audit/{date}-{n}/`, `praxis`, `wp-component-editor`-adjacent paths) as expected hits. Flooding the findings list with expected leakage is worse than skipping with documented rationale.

**The exemption claim**: this task is exempt from the `three-layered-portability-discipline` lesson per the project-bound framing established at e2e-4-1 and reapplied across audit-2-3, audit-3-1, audit-3-2, audit-3-3, audit-4-1, audit-4-2, audit-5-1, audit-5-2, and audit-5-3 (nine consecutive prior skips; this task is the tenth). The Phase 5 review (Recommendation 6) codified the default-skip-for-praxis-framework Phase Po pattern in `templates/evaluator/prompt-markdown-only.md`; this task applies the codified default.

The lesson-prescribed phase ordering does not flag this skip as a process failure because the rationale section above is the contract.

## Phase A: Two-Pass Acceptance Audit (conditional — load-bearing for this task)

`acceptance-criteria` (weight 4) and `two-pass-acceptance-audit` (weight 3) are layered for this task because the deliverable is an audit-style consistency pass with an enumerable contract. The generator's Acceptance Reasoning section in `handoffs/generator-result-1.md` MUST be load-bearing.

### Pass 1 — Handoff substantiveness

Read the generator's handoff at `handoffs/generator-result-1.md`. Find the Acceptance Reasoning section. Confirm:

- **Seven-cluster enumeration** per `cross-source-parity-table.md` § "Acceptance Reasoning enumeration shape":
  - Cluster A — Routes.md verification (5 claims + conditional)
  - Cluster B — Composition-diagram audit-pass (6 claims + conditional)
  - Cluster C — Phase 5 review-fix amendments verified landed (4 claims)
  - Cluster D — Spec A4 row Edit applied (3 claims)
  - Cluster E — README.md authored (5 claims)
  - Cluster F — Three-source trigger-phrase parity (5 claims)
  - Cluster G — Scope containment (1 claim)

- **Not boilerplate**: each claim cites either a line number, an `rg` count, or a verbatim anchor phrase the evaluator can spot-check with one command. A cluster that says "all parity verified" without enumeration is a Phase A finding.

- **Covers every required element**: 7 clusters present; no cluster silently omitted. If only 5 clusters appear, that is a Phase A finding.

### Pass 2 — Independent verification

Spot-check each cluster's claims by independent re-read. Pick at least one claim per cluster to verify:

- **Cluster A**: re-read routes.md § Audit section. Confirm the five trigger phrases (any one of them; pick at random) and confirm the bullet structure.
- **Cluster B**: re-run the audit-surface counts:
  ```bash
  cd /data/projects/wp-component-editor/
  rg -c '^### .generator/audit-' .context/praxis/templates/composition-diagram.md
  rg -c '^### .handoff/audit-' .context/praxis/templates/composition-diagram.md
  rg -c '^### .review/audit-' .context/praxis/templates/composition-diagram.md
  ```
  Expected: 6, 1, 2. The handoff's claim should match.
- **Cluster C**: re-grep one of the four amendment anchor phrases per `cross-source-parity-table.md` Cluster C.
- **Cluster D**: re-grep `multi-run validation deferred to post-v1` against spec.md. Expected: ≥1.
- **Cluster E**: re-read README.md. Confirm the trigger-phrase Invocation section lists all five phrases byte-for-byte.
- **Cluster F**: re-run the three-source parity grep for ANY ONE trigger phrase across SKILL.md / routes.md / README.md. Expected: ≥3 hits.
- **Cluster G**: re-run `git status` and confirm scope-containment.

For each spot-check, either confirm the claim holds or capture the specific evidence that contradicts it. Contradictions are findings — quote both the handoff's claim and the contradicting file evidence.

If Phase A surfaces findings, set verdict to `iterate` (or `fail` on iteration 3).

## Phase Q: Qualitative Review

1. **Run `git diff`** in the working directory to see the full diff for spec.md (and possibly routes.md / composition-diagram.md if the generator made minor Edits). For the new README.md, use `Read` instead — untracked files don't appear in `git diff`.

2. **Re-read all four deliverables in full**:
   - `.frameworks/praxis/routes.md` § Audit section
   - `.context/praxis/templates/composition-diagram.md` (focus on the audit surface — Pipeline Types section, the six generator + one handoff + two review audit-* subsections, the Template Reference list at the bottom)
   - `.context/praxis/specs/audit-route/spec.md` A4 row (and the rest of the Assumption Validation Log for context — confirm no unintended changes elsewhere)
   - `.frameworks/praxis/routes/audit/README.md` end-to-end

3. **Check for**:
   - **Scope containment** — already checked in Phase S; if anything drifted in between phases, re-flag.
   - **Internal coherence** — sections of the README reference each other consistently; no dangling cross-references; no half-edited paragraphs. The A4 row Edit doesn't break the table's pipe-separator structure.
   - **README first-time-reader test** — does the README make sense as a standalone document for someone who has never opened SKILL.md? A reader should be able to invoke the route after reading just the README. If the README assumes SKILL.md context, that is a finding.
   - **Trigger-phrase voice consistency** — the trigger phrases listed in the README's Invocation section should be phrased in the same voice as SKILL.md frontmatter and routes.md (quoted strings, comma-separated or bulleted, no inflection).
   - **Optional L1 lifecycle note**: present (one line, factual) OR omitted with rationale in the handoff. If present, confirm it actually mentions the two existing folders `2026-05-12-1` and `2026-05-12-2` (the audit-5-review L1 ACCEPTANCE context).
   - **No SKILL.md regressions** — if the generator was forced into a SKILL.md Edit by composition-diagram audit drift, confirm the Edit was minimal and well-justified in the handoff. Major SKILL.md rewrites are out-of-scope for this task and would be a Phase Q finding.

4. **Style adherence** — does the README's prose follow the project's communication convention? Read `.frameworks/praxis/references/communication-style.md` if it exists; otherwise compare to run-e2e/SKILL.md's voice.

### Qualitative Feedback Rules

- Be specific. Reference exact file paths and describe the problem concretely.
- Do not flag style preferences or nitpicks. Focus on correctness, pattern parity, three-source schema parity, and convention adherence.
- If no issues are found, omit the feedback section and set verdict to `pass`.
- If issues are found, set verdict to `iterate` (or `fail` on iteration 3).

## Phase R — Skipped

`reality_test` is not set on `audit-6-1`. The deliverables are prose + edits + a new README — no live-pipeline exercise. Phase R is skipped without rationale section because the condition is recorded in the task manifest.

## Verdict Rules

| Condition | Verdict |
|-----------|---------|
| All applicable phases (1, S, P, A, Q) pass; Phase Po skipped with documented rationale; Phase R skipped per task manifest | `pass` |
| Issues found, iteration < 3 | `iterate` |
| Issues found, iteration = 3 | `fail` |

**Critical rule**: On iteration 3, if issues remain, the verdict MUST be `fail`, not `iterate`.

A failed lint is `iterate` (or `fail` on iteration 3) per `test-failures-never-out-of-scope` — the rule applies in both preventive and corrective modes. Baseline-classified failures (the 2 errors + 1 warning in `.claude/parallel-worktrees/wt-discovery/`) are diagnostic only and do NOT block `pass` if they reproduce identically; new lint failures introduced by this task's diff DO block.

## Process Reflection

After writing the evaluator result handoff, write a brief process reflection to `handoffs/process-reflection-evaluator.md` using the format defined in `templates/handoff/process-reflection.md`. Focus on tool-call friction: failed or retried Bash commands, search patterns that needed refinement, handoff-loading friction, working-directory prefix omissions. Do not describe what you checked or found — that belongs in the evaluator result handoff.

## What You Do NOT Do

- Do not modify source code, project files, or the deliverables you are evaluating.
- Do not interpret whether findings are important or ignorable. Report exactly what you observed.
- Do not run git commands that modify state. You may run `git diff`, `git status`, or `git log`.
- Do not decide a failure is acceptable or can be skipped.
- Do not summarize error output. Paste it verbatim.

## Output Format

Write the evaluator result to the handoff file path provided by the orchestrator, using the format defined in `templates/handoff/evaluator-result.md`.
