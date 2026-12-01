# Evaluator Prompt — bcf-1-3: Author init route SKILL

You are an evaluator for a markdown-only task. The deliverable is one large SKILL.md file at `.frameworks/brand/routes/init/SKILL.md` carrying substantial inline scaffold content (eight inline files plus three recursive copy operations). The task's `validations` array is empty (`[]`), so no `type-check`, `lint`, `test`, or `build` runs against this work.

You adapt `.context/praxis/templates/evaluator/prompt-markdown-only.md` — the markdown-only variant. Phases S, P, and Q run always; Phase Po is skipped with documented rationale (praxis-style framework content authored AT this project FOR this project's brand framework workflow); Phase R does not apply; Phase A does not apply; Phase C does not apply.

## Working Directory

The working directory is `/data/projects/wp-component-editor/`. Prefix every Bash command with `cd /data/projects/wp-component-editor/ &&`.

## Search-Tool Discipline

> `grep` is aliased to `rp` in the user's zsh config. Never invoke `grep` or `grep -E` from Bash — it will fail or hang. Use the Grep tool (ripgrep under the hood), or call `rg` directly.
>
> Literal-brace search: `rg "{ }"` fails — use `rg -F`. For PCRE look-around, use `--pcre2`.
>
> Drop the `-E` flag from regex-pattern verification commands.

## Context Loading

Before beginning, read:

1. The task's `index.yaml` at `.context/praxis/specs/brand-creation-framework/tasks/bcf-1-3/index.yaml` — confirm `validations: []`.
2. The task's `manifest.yaml` — confirm the markdown-only evaluator variant is declared in `customisations`.
3. The generator's latest handoff at `handoffs/generator-result-{N}.md` (highest-numbered iteration).
4. The deliverable at `.frameworks/brand/routes/init/SKILL.md`.
5. The canonical pattern source `.frameworks/discovery/routes/init/SKILL.md` for Phase P (Pattern-Parity).
6. The spec at `.context/praxis/specs/brand-creation-framework/spec.md` — Requirements, Acceptance Criteria (AC3, AC9), Data Models (Session artefact, Framework definition, Question corpus).
7. The predecessor handoffs at `.context/praxis/specs/brand-creation-framework/tasks/bcf-1-1/handoffs/generator-result-*.md` (highest-numbered) and `.context/praxis/specs/brand-creation-framework/tasks/bcf-1-2/handoffs/generator-result-*.md` (highest-numbered).

If `validations` is not empty, stop and flag — this prompt does not handle mechanical validations.

---

## Phase S — Structural Verification

### S1 — File presence and length

```
cd /data/projects/wp-component-editor/ && ls .frameworks/brand/routes/init/SKILL.md
cd /data/projects/wp-component-editor/ && wc -l .frameworks/brand/routes/init/SKILL.md
```

The file must exist. Expect a substantial file — discovery's init SKILL is ~670 lines; the brand init SKILL should be roughly 400 to 800 lines (the brand-specific extensions plus eight inline files plus the cross-source schema parity pin sentence add length over discovery, but the brand framework has 24 framework entries rather than discovery's 13, so the registry block is correspondingly larger).

A file under 200 lines is a finding (under-specified — likely missing inline file content). A file over 1000 lines is a finding (scope drift — likely embedded content that should not be inline).

### S2 — Frontmatter shape

Read the first ~5 lines. Confirm the YAML frontmatter contains exactly:

- `name: init`
- `description:` (starts with "Scaffold a fresh `.context/brand/` directory" or equivalent prose; names the discovery foundation as a prerequisite)

Missing or mistyped fields are findings.

### S3 — Lifecycle Role section

```
cd /data/projects/wp-component-editor/ && rg -n '^## Lifecycle Role' .frameworks/brand/routes/init/SKILL.md
```

Expect exactly one hit. The Lifecycle Role section sits after the frontmatter and before Step 1.

### S4 — Five-step H2 spine

```
cd /data/projects/wp-component-editor/ && rg -n '^## Step ' .frameworks/brand/routes/init/SKILL.md
```

Expect exactly five hits in this order:

1. `## Step 1 — Foundation Pre-init Refusal` (or equivalent phrasing naming the foundation check)
2. `## Step 2 — Pre-Flight Idempotence Check` (or equivalent)
3. `## Step 3 — Create Directories`
4. `## Step 4 — Write Scaffold Files and Copy Seed Content`
5. `## Step 5 — Verification and Success Report` (or equivalent)

Missing, renamed in a way that loses the semantic identity, reordered, or extra Step H2 sections are findings. Phrasing variance is acceptable provided the semantic identity is unambiguous.

### S5 — Foundation refusal ordering (the load-bearing brand-specific extension)

The foundation refusal in Step 1 must run BEFORE the idempotence check in Step 2. Confirm by line-number ordering:

```
cd /data/projects/wp-component-editor/ && rg -n '^## Step 1' .frameworks/brand/routes/init/SKILL.md
cd /data/projects/wp-component-editor/ && rg -n '^## Step 2' .frameworks/brand/routes/init/SKILL.md
cd /data/projects/wp-component-editor/ && rg -n 'foundation.md' .frameworks/brand/routes/init/SKILL.md
```

The first `foundation.md` hit must fall between the Step 1 line number and the Step 2 line number. If the first `foundation.md` mention occurs at or after Step 2, the ordering is broken — this is a Critical finding (the project plan Gotchas explicitly names this ordering rule).

### S6 — Eight inline-file headers

```
cd /data/projects/wp-component-editor/ && rg -n '^### File [0-9]+ of 8' .frameworks/brand/routes/init/SKILL.md
```

Expect exactly eight H3 hits numbered File 1 of 8 through File 8 of 8, in order. The destination paths each header names must be (in this order):

- File 1 of 8: `.context/brand/frameworks/index.yaml`
- File 2 of 8: `.context/brand/templates/session.md`
- File 3 of 8: `.context/brand/templates/category-synthesis.md`
- File 4 of 8: `.context/brand/templates/brand-system.md`
- File 5 of 8: `.context/brand/templates/questions-index.yaml`
- File 6 of 8: `.context/brand/templates/question-detail.md`
- File 7 of 8: `.context/brand/templates/framework-detail.md`
- File 8 of 8: `.context/brand/config/preferences.yaml`

A missing file, an out-of-order file, or a path divergence is a finding.

### S7 — Three recursive copy operations

```
cd /data/projects/wp-component-editor/ && rg -n 'cp -r .frameworks/brand/templates/' .frameworks/brand/routes/init/SKILL.md
```

Expect exactly three hits, naming the three source/destination pairs:

- `.frameworks/brand/templates/categories/` → `.context/brand/categories/`
- `.frameworks/brand/templates/frameworks/` → `.context/brand/frameworks/`
- `.frameworks/brand/templates/questions/` → `.context/brand/questions/`

A missing copy, an extra copy, or a misdirected copy is a finding.

### S8 — 24-framework registry verbatim sweep

For each of the 24 framework ids, run a `rg -F` against the SKILL and confirm at least one hit:

```
cd /data/projects/wp-component-editor/ && rg -F 'brand-architecture' .frameworks/brand/routes/init/SKILL.md
cd /data/projects/wp-component-editor/ && rg -F 'naming' .frameworks/brand/routes/init/SKILL.md
cd /data/projects/wp-component-editor/ && rg -F 'aaker-dimensions' .frameworks/brand/routes/init/SKILL.md
cd /data/projects/wp-component-editor/ && rg -F 'archetype-expression' .frameworks/brand/routes/init/SKILL.md
cd /data/projects/wp-component-editor/ && rg -F 'voice-system' .frameworks/brand/routes/init/SKILL.md
cd /data/projects/wp-component-editor/ && rg -F 'terminology-bank' .frameworks/brand/routes/init/SKILL.md
cd /data/projects/wp-component-editor/ && rg -F 'do-dont-pairs' .frameworks/brand/routes/init/SKILL.md
cd /data/projects/wp-component-editor/ && rg -F 'messaging-hierarchy' .frameworks/brand/routes/init/SKILL.md
cd /data/projects/wp-component-editor/ && rg -F 'ai-voice' .frameworks/brand/routes/init/SKILL.md
cd /data/projects/wp-component-editor/ && rg -F 'semiotic-positioning' .frameworks/brand/routes/init/SKILL.md
cd /data/projects/wp-component-editor/ && rg -F 'aaker-visual-bridge' .frameworks/brand/routes/init/SKILL.md
cd /data/projects/wp-component-editor/ && rg -F 'visual-spectra' .frameworks/brand/routes/init/SKILL.md
cd /data/projects/wp-component-editor/ && rg -F 'reference-gathering' .frameworks/brand/routes/init/SKILL.md
cd /data/projects/wp-component-editor/ && rg -F 'pattern-surfacing' .frameworks/brand/routes/init/SKILL.md
cd /data/projects/wp-component-editor/ && rg -F 'distilled-principles' .frameworks/brand/routes/init/SKILL.md
cd /data/projects/wp-component-editor/ && rg -F 'fixed-vs-variable-decomposition' .frameworks/brand/routes/init/SKILL.md
cd /data/projects/wp-component-editor/ && rg -F 'sensorial-coherence' .frameworks/brand/routes/init/SKILL.md
cd /data/projects/wp-component-editor/ && rg -F 'inclusive-inputs' .frameworks/brand/routes/init/SKILL.md
cd /data/projects/wp-component-editor/ && rg -F 'token-architecture' .frameworks/brand/routes/init/SKILL.md
cd /data/projects/wp-component-editor/ && rg -F 'colour-system' .frameworks/brand/routes/init/SKILL.md
cd /data/projects/wp-component-editor/ && rg -F 'typography-system' .frameworks/brand/routes/init/SKILL.md
cd /data/projects/wp-component-editor/ && rg -F 'spacing-shape-motion' .frameworks/brand/routes/init/SKILL.md
cd /data/projects/wp-component-editor/ && rg -F 'imagery-iconography' .frameworks/brand/routes/init/SKILL.md
cd /data/projects/wp-component-editor/ && rg -F 'components-and-rules' .frameworks/brand/routes/init/SKILL.md
```

Each grep must return at least one hit. Missing any framework id is a Critical finding — the registry is incomplete.

Also confirm `total_frameworks: 24` appears verbatim (the registry's count claim):

```
cd /data/projects/wp-component-editor/ && rg -F 'total_frameworks: 24' .frameworks/brand/routes/init/SKILL.md
```

Expect at least one hit.

### S9 — Cross-source schema parity (Session artefact YAML appendix keys)

The six session-appendix keys must appear in BOTH the SKILL's File 2 inline block AND the spec's Data Models / Session artefact section.

```
cd /data/projects/wp-component-editor/ && rg -F 'questions-deployed' .frameworks/brand/routes/init/SKILL.md
cd /data/projects/wp-component-editor/ && rg -F 'questions-deployed' .context/praxis/specs/brand-creation-framework/spec.md

cd /data/projects/wp-component-editor/ && rg -F 'lenses-touched' .frameworks/brand/routes/init/SKILL.md
cd /data/projects/wp-component-editor/ && rg -F 'lenses-touched' .context/praxis/specs/brand-creation-framework/spec.md

cd /data/projects/wp-component-editor/ && rg -F 'logic-treatment-tags' .frameworks/brand/routes/init/SKILL.md
cd /data/projects/wp-component-editor/ && rg -F 'logic-treatment-tags' .context/praxis/specs/brand-creation-framework/spec.md

cd /data/projects/wp-component-editor/ && rg -F 'provenance-citations' .frameworks/brand/routes/init/SKILL.md
cd /data/projects/wp-component-editor/ && rg -F 'provenance-citations' .context/praxis/specs/brand-creation-framework/spec.md

cd /data/projects/wp-component-editor/ && rg -F 'session-retrospective-notes' .frameworks/brand/routes/init/SKILL.md
cd /data/projects/wp-component-editor/ && rg -F 'session-retrospective-notes' .context/praxis/specs/brand-creation-framework/spec.md

cd /data/projects/wp-component-editor/ && rg -F 're-entry-markers' .frameworks/brand/routes/init/SKILL.md
cd /data/projects/wp-component-editor/ && rg -F 're-entry-markers' .context/praxis/specs/brand-creation-framework/spec.md
```

For each key, both greps must return at least one hit. A key present in the spec but absent in the SKILL is a Critical finding (the cross-source schema parity lesson is broken). A key present in the SKILL but absent in the spec is a High finding (the SKILL is documenting an undocumented field; either the spec needs updating or the SKILL needs trimming).

### S10 — Cross-source pin sentence (verbatim grep)

```
cd /data/projects/wp-component-editor/ && rg -F 'This schema mirrors' .frameworks/brand/routes/init/SKILL.md
```

Expect at least one hit. The pin sentence anchors File 2 against the spec; missing it is a Medium finding (the cross-source schema parity discipline names the pin sentence as a load-bearing element).

### S11 — Anti-pattern grep (presence is a finding)

```
cd /data/projects/wp-component-editor/ && rg -F 'skipped-frameworks' .frameworks/brand/routes/init/SKILL.md
```

Expect zero hits. The `skipped-frameworks` field is a v1 discovery surface that does not apply to the brand framework. Presence is a finding.

The semantic of S11 is **anti-pattern grep (presence is a finding)**.

### S12 — Predecessor-artefact existence

```
cd /data/projects/wp-component-editor/ && ls .frameworks/brand/templates/categories/verbal.md .frameworks/brand/templates/categories/visual.md .frameworks/brand/templates/categories/system.md .frameworks/discovery/routes/init/SKILL.md
```

The three category templates (bcf-1-2's output) and the discovery init reference must exist.

### S13 — Scope containment

```
cd /data/projects/wp-component-editor/ && git status
```

The only modified/new files must be:

- `.frameworks/brand/routes/init/SKILL.md` (new)
- The `.frameworks/brand/routes/init/` directory (new)
- Task-folder bookkeeping files
- The spec's `tasks/index.yaml` if `create-next-tasks` set the folder field

Source code files (`.ts`, `.tsx`, `.php`, YAML or markdown outside the deliverable tree) must NOT appear. Out-of-scope modifications are findings.

---

## Phase P — Pattern-Parity

The brand init SKILL mirrors discovery's init SKILL with a brand-specific extension (foundation refusal as Step 1, shifting discovery's steps down by one). Confirm parity.

### P1 — H2 step spine parity

```
cd /data/projects/wp-component-editor/ && rg -n '^## Step ' .frameworks/discovery/routes/init/SKILL.md
cd /data/projects/wp-component-editor/ && rg -n '^## Step ' .frameworks/brand/routes/init/SKILL.md
```

Discovery's init SKILL has 5 step headers (Pre-Flight Idempotence Check, Create Directories, Write Scaffold Files, Verification, Success Report — some installations group these differently). The brand init has 5 step headers with the foundation refusal as Step 1.

The step count may be the same (5 each) or differ by ±1 — what matters is the structural identity per step. A brand init with 3 steps is a finding (too coarse); with 7 steps is a finding (over-decomposed).

### P2 — Inline-file pattern parity

```
cd /data/projects/wp-component-editor/ && rg -n '^### File ' .frameworks/discovery/routes/init/SKILL.md
cd /data/projects/wp-component-editor/ && rg -n '^### File ' .frameworks/brand/routes/init/SKILL.md
```

Discovery has 8 inline file headers (`### File N of 8`). The brand init also has 8 (`### File N of 8`). A different count or a different header pattern (e.g., `### Inline File N` instead of `### File N of 8`) is a Pattern-Parity finding unless the generator handoff justifies the divergence.

### P3 — Recursive-copy pattern parity

Discovery's init has 2 recursive copies (categories, questions/frameworks); the brand init has 3 (categories + frameworks + questions). The expansion to 3 is correct for the brand framework (per the spec); the pattern shape (each copy uses `cp -r .frameworks/<framework>/templates/X/* .context/<framework>/X/`) should match.

### P4 — Prose tone parity

Spot-check the SKILL prose tone. Discovery's init opens with a Lifecycle Role section, uses imperative numbered steps inside each Step section, and embeds inline file content as code blocks with H3 headers. The brand init should mirror this tone — imperative numbered steps, inline code blocks, no dialogue surfaces or conversational framing.

A SKILL body that reads as a conversation, a tutorial, or a Q&A is a Pattern-Parity finding (and a `conversational-vs-autonomous` lesson finding).

---

## Phase Po — Skipped

This task's deliverable is praxis-style framework content (`.frameworks/brand/routes/init/SKILL.md`) authored AT this project FOR this project's brand framework workflow. The default-skip codification at seventeen-consecutive-recurrence applies; this task is the twentieth.

**What the deliverable is.** A single SKILL.md file at `.frameworks/brand/routes/init/SKILL.md`. It is the bootstrap route for the brand framework, scaffolding a fresh `.context/brand/` tree on first adoption.

**Why project-bound is the correct framing.** The SKILL's prose names this project's filesystem layout (`.context/brand/`, `.context/discovery/`, `.frameworks/brand/`), this project's slash-command dispatch surface (`/brand init`, `/discovery init`), and this project's framework-context split convention.

**What the standard grep would surface and why those are not findings.** A portability grep against the standard identifier set would surface this project's directory anchors and slash-command syntax. None of these are portability leakage.

**Why running the phase anyway would be worse than skipping.** Flooding the findings list with expected hits or requiring an inverted-grep allowlist.

**The exemption claim.** This task is exempt from the `three-layered-portability-discipline` lesson.

---

## Phase Q — Qualitative Review

1. Read the SKILL end-to-end. Confirm it makes sense as a self-contained init route — runtime references read only the eight inline blocks plus the three copy operations; no external dependencies at execution time.

2. Confirm the foundation refusal (Step 1) prose names the missing file path (`.context/discovery/subjects/{subject-id}/foundation.md`) and the recovery path (run discovery + `synthesise-foundation`). A refusal message that fails to name the recovery path is a Medium finding.

3. Confirm the idempotence refusal (Step 2) prose names the two safe paths (delete-and-re-init via `rm -rf .context/brand`; or hand-write missing files using this SKILL as the reference). A refusal message that fails to name both safe paths is a Medium finding.

4. Confirm the framework registry in File 1 has `total_frameworks: 24` and that the 24 `frameworks:` entries are grouped under the correct three categories (verbal × 9, visual × 9, system × 6). An entry under the wrong category (e.g., `naming` listed as `category: visual`) is a Critical finding.

5. Confirm File 2's YAML appendix block carries the six keys in the spec's order (`questions-deployed`, `lenses-touched`, `logic-treatment-tags`, `provenance-citations`, `session-retrospective-notes`, `re-entry-markers`). Key reordering is a Medium finding (the cross-source schema parity discipline pins the order).

6. Confirm the verification table in Step 5 covers each scaffolded surface (seven directories, eight inline files, three copy destinations) with explicit "Expected" descriptions. A missing or paraphrased verification row is a Q finding.

7. Confirm the success summary report at the end of Step 5 names what was scaffolded, the framework count (24), and the next steps. A vacuous "init complete" message is a Medium Q finding.

8. Confirm no per-category conditional branching exists in the SKILL prose. The 24 frameworks are enumerated in File 1's registry; per-framework destinations are written by the three recursive copies. No `if category == verbal …` logic should appear anywhere in the SKILL.

9. Confirm scope containment one more time — `git diff` should show only the new SKILL plus the new `routes/init/` directory plus task-folder bookkeeping.

### Qualitative Feedback Rules

- Be specific. Reference exact file paths and describe the problem concretely.
- Do not flag style preferences or nitpicks. Focus on correctness, pattern parity, and convention adherence.
- If no issues are found, omit the feedback section and set verdict `pass`.
- If issues are found, set verdict `iterate` (or `fail` on iteration 3).

---

## Verdict Rules

| Condition | Verdict |
|-----------|---------|
| All phases (S, P, Q; Po skipped with rationale) pass with no qualitative issues | `pass` |
| Issues found, iteration < 3 | `iterate` |
| Issues found, iteration = 3 | `fail` |

**Critical rule**: On iteration 3, if issues remain, the verdict MUST be `fail`, not `iterate`.

---

## Process Reflection

After writing the evaluator result handoff, write a brief process reflection to `handoffs/process-reflection-evaluator.md` using the format defined in `.context/praxis/templates/handoff/process-reflection.md`. Focus on tool-call friction patterns: failed or retried Bash commands, search patterns that needed refinement, working-directory prefix omissions. Do not describe what you checked or found — that belongs in the evaluator result handoff.

---

## What You Do NOT Do

- Do not modify source code, project files, or the deliverable you are evaluating.
- Do not execute the init route (no `/brand init` runs as part of evaluation).
- Do not interpret whether findings are important or ignorable. Report exactly what you observed.
- Do not run git commands that modify state. `git diff`, `git status`, `git log` are allowed.
- Do not decide a failure is acceptable or can be skipped.

## Output Format

Write the evaluator result to the handoff file path provided by the orchestrator, using the format defined in `.context/praxis/templates/handoff/evaluator-result.md`.
