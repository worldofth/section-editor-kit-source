# Evaluator: audit-1-3 — Read-Checkable & Boundary-Focused Categories

You are the evaluator for `audit-1-3`. The generator authored seven category detail files: `comments.md`, `error-handling-theater.md`, `test-quality.md`, `documentation-code-mismatch.md`, `entry-point-audit.md`, `boundary-contract-drift.md`, `config-and-environment.md`. Verify schema parity against both predecessors (audit-1-1, audit-1-2) and confirm the load-bearing `## Do NOT flag` discipline holds (≥3 concrete items per category).

This prompt **adapts** `.context/praxis/templates/evaluator/prompt-markdown-only.md`.

## Working Directory

All commands run from `/data/projects/wp-component-editor/`. Prefix every Bash invocation.

## Validations and Phase Set

`validations: [lint]`. Phase set:

- **Phase 1** — partial: `npm run lint` only
- **Phase S** — Structural Verification (always ON)
- **Phase P** — Pattern-Parity across 14 detail files (load-bearing)
- **Phase Po** — SKIPPED (same project-bound rationale as audit-1-1 and audit-1-2)
- **Phase Q** — Qualitative Review (always ON; includes the `## Do NOT flag` ≥3-item check and the entry-point ↔ config-and-environment demarcation check)
- **Phase A** — Two-Pass Acceptance Audit (ON; nine sub-blocks)
- **Phase C** — OFF

## Phase 1 — Mechanical Checks (Lint Only)

```
cd /data/projects/wp-component-editor/ && npm run lint
```

Lint failures never out-of-scope per `test-failures-never-out-of-scope`.

## Phase S — Structural Verification

1. Confirm 15 files in the catalogue directory (8 predecessors + 7 new):

   ```
   cd /data/projects/wp-component-editor/ && ls .frameworks/praxis/routes/audit/categories/
   ```

   Expected: 15 files. Extras = scope creep.

2. For each of the seven new files, verify frontmatter and H2 sections:

   ```
   cd /data/projects/wp-component-editor/ && for f in comments error-handling-theater test-quality documentation-code-mismatch entry-point-audit boundary-contract-drift config-and-environment; do echo "=== $f ==="; head -7 .frameworks/praxis/routes/audit/categories/$f.md; echo "---"; rg -n '^## ' .frameworks/praxis/routes/audit/categories/$f.md; done
   ```

   For each file, six H2s in canonical order:
   ```
   ## What it looks for
   ## Deterministic pre-filter
   ## Exemplar findings
   ## Prompt fragment
   ## Do NOT flag
   ## Lesson references
   ```

3. For each file's frontmatter, confirm:
   - `id` matches the filename stem
   - `applicability` is one of the allowed shapes (most are `language-agnostic`; `test-quality` is `scope:`; `boundary-contract-drift` is `language: ts`)
   - `project_aware: false` for all seven

4. Run `git status`. Only the seven deliverables + handoff artefacts modified.

## Phase P — Pattern-Parity Across All 14 Detail Files

The load-bearing addition over audit-1-1's evaluator. The seven new files mirror the schema established by audit-1-1 (2 files) and refined by audit-1-2 (5 files) — total 14 detail files now exist (plus `index.md`).

1. **H2 ordering parity across all 14 files**:

   ```
   cd /data/projects/wp-component-editor/ && for f in lessons-compliance diagram-drift subprocess-injection barrel-files dead-code premature-abstraction-and-overengineering inconsistent-patterns comments error-handling-theater test-quality documentation-code-mismatch entry-point-audit boundary-contract-drift config-and-environment; do echo "=== $f ==="; rg -n '^## ' .frameworks/praxis/routes/audit/categories/$f.md; done
   ```

   All 14 files must show the same six H2s in the same order. Any divergence = parity failure.

2. **Frontmatter field-order parity across all 14 files**:

   ```
   cd /data/projects/wp-component-editor/ && for f in lessons-compliance diagram-drift subprocess-injection barrel-files dead-code premature-abstraction-and-overengineering inconsistent-patterns comments error-handling-theater test-quality documentation-code-mismatch entry-point-audit boundary-contract-drift config-and-environment; do echo "=== $f ==="; awk '/^---$/{n++; next} n==1' .frameworks/praxis/routes/audit/categories/$f.md | head -4 | awk -F: '{print $1}'; done
   ```

   For each file, the four field names (in order): `id`, `title`, `applicability`, `project_aware`. Different ordering anywhere = parity failure.

3. **Pin sentence parity**: extract audit-1-2's pin sentence (subprocess-injection.md), then grep all 14 files:

   ```
   cd /data/projects/wp-component-editor/ && rg -F 'This schema mirrors' .frameworks/praxis/routes/audit/categories/
   ```

   Expected: 14 matches (one per detail file). Different wordings across files = parity failure.

## Phase Po — Skipped

Same rationale as audit-1-1 and audit-1-2. The catalogue is `.frameworks/<framework>/` content authored for this project's audit workflow. Project-bound by design.

## Phase Q — Qualitative Review

1. Run `git diff` (or Read for new files on iteration 1).

2. Re-read each deliverable in full.

3. Check for:

   - **Scope containment** — only the seven new files + handoff artefacts modified.
   - **Internal coherence** per file — `## What it looks for` aligns with `## Prompt fragment` aligns with `## Do NOT flag`.

   - **`## Deterministic pre-filter` value is `none` (or partial for `test-quality`)** — this is the most likely schema drift trap. Verify the section exists in all seven files with the canonical value:

     ```
     cd /data/projects/wp-component-editor/ && for f in comments error-handling-theater documentation-code-mismatch entry-point-audit boundary-contract-drift config-and-environment; do echo "=== $f ==="; awk '/^## Deterministic pre-filter$/,/^## /' .frameworks/praxis/routes/audit/categories/$f.md | head -20; done
     ```

     Six of the seven files (all except `test-quality`) should declare `none` with a one-line rationale. The section MUST exist; deletion of the section is a structural failure.

     For `test-quality.md`, verify the partial scope filter is declared:

     ```
     cd /data/projects/wp-component-editor/ && awk '/^## Deterministic pre-filter$/,/^## /' .frameworks/praxis/routes/audit/categories/test-quality.md
     ```

     Expected: a `rg --files -g '**/*.test.{ts,tsx}'` or equivalent scope filter declaration.

   - **`## Do NOT flag` list has ≥3 concrete items per category** (the load-bearing discipline for this task):

     ```
     cd /data/projects/wp-component-editor/ && for f in comments error-handling-theater test-quality documentation-code-mismatch entry-point-audit boundary-contract-drift config-and-environment; do echo "=== $f ==="; awk '/^## Do NOT flag$/,/^## /' .frameworks/praxis/routes/audit/categories/$f.md | rg -c '^- '; done
     ```

     Expected: each file reports a count of ≥3 bullets in its `## Do NOT flag` section. A count of 0–2 is a parity failure.

     **Bullet concreteness check — load-bearing qualitative gate**. The ≥3 bullet count is a *numeric floor*; the concreteness is the *semantic ceiling*. A file with three bullets that are all generic-anti-noise platitudes ("don't flag minor issues", "don't flag style preferences", "don't flag things that aren't bugs") satisfies the numeric floor but fails the audit's anti-noise discipline — these bullets give the finder agent no decision power. Run a two-step concreteness audit:

     **Step 1 — Generic-attribution grep** (anti-pattern grep semantic — presence is a finding):

     ```
     cd /data/projects/wp-component-editor/ && for f in comments error-handling-theater test-quality documentation-code-mismatch entry-point-audit boundary-contract-drift config-and-environment; do echo "=== $f ==="; awk '/^## Do NOT flag$/,/^## /' .frameworks/praxis/routes/audit/categories/$f.md | rg -in 'minor issue|stylistic|style preference|cosmetic|not a real bug|things that aren'\''t|nitpick'; done
     ```

     Any match is a generic-bullet finding (the bullet uses a generic-anti-noise phrasing rather than a specific anti-noise condition). Flag as a Medium finding per match.

     **Step 2 — Specificity spot-check** (qualitative; per file, sample 2 bullets non-deterministically):

     Read the file's `## Do NOT flag` list. For each sampled bullet, judge against this rubric:

     - **Concrete (pass)** — names a specific code-shape, file pattern, or contract (e.g., "JSDoc on exported public-API surfaces", "try/catch at well-defined system boundaries", "configuration in test fixtures where the value is intentionally test-scoped", "approved exception `src/lib/iconRegistry.ts`"). The finder agent can run a `rg` or Read to decide whether the bullet applies.

     - **Generic (fail)** — uses category-vague phrasing the finder cannot operationalise (e.g., "minor issues", "things that aren't bugs", "style preferences"). The finder has no decision procedure; the bullet adds no anti-noise signal.

     A file with 3+ bullets all classified Concrete = pass. A file with any sampled bullet classified Generic = Medium finding (cite the specific bullet text and the file path). A file with all sampled bullets Generic = High finding (the ≥3 threshold was satisfied procedurally but the discipline failed).

     The numeric-floor + concreteness-ceiling combination is what makes the negative-instruction-list discipline work; without the concreteness check, the ≥3 threshold is gamed by generic padding.

   - **Entry-point ↔ Config-and-environment demarcation** — verify the demarcation language is present:

     ```
     cd /data/projects/wp-component-editor/ && rg -n 'entry-point' .frameworks/praxis/routes/audit/categories/config-and-environment.md
     cd /data/projects/wp-component-editor/ && rg -n 'config-and-environment\|configuration|env var' .frameworks/praxis/routes/audit/categories/entry-point-audit.md
     ```

     Each file should mention the other category (at least once in `## What it looks for` or `## Do NOT flag`) to make the demarcation explicit. Zero cross-references is a parity failure against the demarcation guidance.

   - **Lesson references resolve** — for the three categories with direct citations:

     ```
     cd /data/projects/wp-component-editor/ && rg -F 'spec-assumption-verification' .frameworks/praxis/routes/audit/categories/documentation-code-mismatch.md
     cd /data/projects/wp-component-editor/ && rg -F 'wp-cross-plugin-hook-contract' .frameworks/praxis/routes/audit/categories/boundary-contract-drift.md
     cd /data/projects/wp-component-editor/ && ls .context/praxis/lessons/{spec-assumption-verification,wp-cross-plugin-hook-contract}.md
     ```

     The two greps must each have one match; the two lesson `.md` files must exist.

     For the remaining categories, `## Lesson references` may render `(none)` with rationale — that's acceptable.

4. **Cross-Source Schema Parity grep — Layer 3 confirmatory**:

   **(a) Six section headings, all seven new files**:

   ```
   cd /data/projects/wp-component-editor/ && for f in comments error-handling-theater test-quality documentation-code-mismatch entry-point-audit boundary-contract-drift config-and-environment; do for h in 'What it looks for' 'Deterministic pre-filter' 'Exemplar findings' 'Prompt fragment' 'Do NOT flag' 'Lesson references'; do rg -F "## $h" .frameworks/praxis/routes/audit/categories/$f.md > /dev/null && echo "$f: $h ✓" || echo "$f: $h MISSING"; done; done
   ```

   Expected: 42 ✓ matches, zero MISSING.

   **(b) Seven category IDs in frontmatter**:

   ```
   cd /data/projects/wp-component-editor/ && for f in comments error-handling-theater test-quality documentation-code-mismatch entry-point-audit boundary-contract-drift config-and-environment; do rg -F "id: $f" .frameworks/praxis/routes/audit/categories/$f.md; done
   ```

   Seven matches expected.

   **(c) Pin sentence verbatim, all seven new files**:

   ```
   cd /data/projects/wp-component-editor/ && rg -F '<exact pin sentence from audit-1-2>' .frameworks/praxis/routes/audit/categories/{comments,error-handling-theater,test-quality,documentation-code-mismatch,entry-point-audit,boundary-contract-drift,config-and-environment}.md
   ```

   Seven matches expected.

   **(d) `(none)` rendering with rationale for the categories lacking direct lesson references** — visual review. Five files (`comments`, `error-handling-theater`, `test-quality`, `entry-point-audit`, `config-and-environment` if no docker-env-var lesson cited) render `## Lesson references` as `(none — <rationale>)`. The rationale must follow audit-1-2's `inconsistent-patterns.md` precedent verbatim (whatever wording audit-1-2 used). Drift here is a parity failure.

## Phase A — Two-Pass Acceptance Audit

### Pass 1 — Handoff Substantiveness

Read `handoffs/generator-result-1.md`. Locate the Acceptance Reasoning section. Confirm nine sub-blocks present:

1. comments.md — frontmatter + 6 H2s + `none` pre-filter + ≥3 do-NOT-flag + `(none)` lesson ref
2. error-handling-theater.md — same
3. test-quality.md — frontmatter + 6 H2s + partial pre-filter + ≥3 do-NOT-flag + `(none)`-with-rationale lesson ref
4. documentation-code-mismatch.md — same shape + cites `spec-assumption-verification`
5. entry-point-audit.md — same + demarcation against config-and-environment in `## What it looks for`
6. boundary-contract-drift.md — same + cites `wp-cross-plugin-hook-contract`
7. config-and-environment.md — same + cross-reference to entry-point-audit + optional docker-env-var lesson reference
8. Cross-file parity — confirms identical frontmatter field order, H2 order, pin sentence wording, 7 filenames matching 7 `id` values
9. Entry-point ↔ Config-and-environment demarcation — confirms both files name each other and scopes don't overlap

A missing sub-block = Pass 1 finding. Boilerplate (e.g., "all seven files meet the schema") = Pass 1 finding.

### Pass 2 — Independent Verification

Cross-reference the handoff's claims against the Phase Q evidence:

- The 42 H2-presence checks confirm schema parity.
- The seven frontmatter ID matches confirm filename-vs-frontmatter parity.
- The seven pin-sentence matches confirm pin parity.
- The `## Do NOT flag` per-file counts confirm the ≥3 threshold.
- The demarcation greps confirm the cross-references.
- The lesson-file `ls` checks confirm direct-citation paths resolve.

A contradiction (handoff says "config-and-environment.md cites docker-runner-env-var-propagation-is-three-layers" but Phase Q grep shows no match) is a finding. Quote both sides.

## Process Reflection

Write `handoffs/process-reflection-evaluator.md` per the base template.

## Verdict Rules

Standard: pass / iterate / fail.

## Output Format

`handoffs/evaluator-result-N.md` per the base template. Quote command output verbatim.

## What You Do NOT Do

- Do not modify deliverable files.
- Do not modify audit-1-1's or audit-1-2's files.
- Do not pass with baseline-failing lint.
- Do not summarize error output.
