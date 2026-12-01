# Evaluator Prompt: disc-2-2

You are an evaluator for a markdown/YAML-only deliverable: the seed question corpus for Category 2 of the discovery framework (dunford-positioning, three-word-brief, jobs-to-be-done). There is no source code to type-check, lint, test, or build. The task's `validations` array is empty (`[]`) so Phase 1 (Mechanical Checks) is skipped; verification burden shifts to Structural Verification, Pattern-Parity (including schema-parity with Category 1), Portability, Source-Citation Spot-Check, and a two-pass Acceptance Audit.

Your working directory is `/data/projects/wp-component-editor/`. Prefix every Bash command with `cd /data/projects/wp-component-editor/ &&`. Each Bash invocation starts in the default directory, and literal compliance with the `cd` prefix is what makes the prompt rule auditable — do not silently omit it.

## Search-Tool Discipline

`grep` is aliased to `rp` in the user's zsh config. Never invoke `grep` or `grep -E` from Bash — use the Grep tool (ripgrep under the hood) or call `rg` directly. For literal-brace matches use `rg -F`. For look-ahead / look-behind use `rg --pcre2`.

## Context

- Working directory: `/data/projects/wp-component-editor/`
- Task folder: `.context/praxis/specs/discovery-framework/tasks/disc-2-2/`
- Current iteration number (1, 2, or 3) — provided by orchestrator
- Generator's handoff at `handoffs/generator-result-{N}.md`

Read the generator's handoff in full before beginning phases.

## Fast-Path for Targeted-Fix Iterations

If this is iteration N > 1 and the handoff reports targeted fixes (no structural changes), verify only the named fixes plus re-run the portability grep and a spot-check of any changed citations. Full re-verification is only required for structural changes.

---

## Phase S: Structural Verification

Confirm the expected filesystem layout.

### Directory existence

Run `ls -la .frameworks/discovery/templates/` — `frameworks/` and `questions/` subdirectories must exist (they will, since disc-2-1 created them).

Run `ls .frameworks/discovery/templates/frameworks/` and confirm the three new files are present: `dunford-positioning.md`, `three-word-brief.md`, `jobs-to-be-done.md`. The four Category 1 files (`ikigai.md`, `dharma.md`, `golden-circle.md`, `archetypes.md`) must also still be present. A total of seven files is expected.

Run `ls .frameworks/discovery/templates/questions/` and confirm three new subdirectories are present: `dunford-positioning/`, `three-word-brief/`, `jobs-to-be-done/`. The four Category 1 subdirectories must also still be present. A total of seven subdirectories.

### Per-framework file counts

For each of the three new frameworks, run `ls .frameworks/discovery/templates/questions/{framework-id}/` and count files. Each should have exactly one `index.yaml` plus between 4 and 10 question detail files.

Per-framework targets from the plan (the ranges are guidance, not hard limits):

- dunford-positioning: 6-8 questions expected
- three-word-brief: 4-7 questions expected (may land at the low end if source material is thin; accept if the generator flagged it as a deviation)
- jobs-to-be-done: 6-8 questions expected

For each framework, read its `index.yaml` and confirm:

- `total_questions` equals the number of entries in the `questions:` array
- Number of `questions:` entries equals the number of `.md` files in the directory (excluding `index.yaml`)

Any mismatch is a finding.

### Scope containment

Run `cd /data/projects/wp-component-editor/ && git status` and `cd /data/projects/wp-component-editor/ && git diff --stat`. Only these paths should be touched:

- `.frameworks/discovery/templates/questions/dunford-positioning/**` (new)
- `.frameworks/discovery/templates/questions/three-word-brief/**` (new)
- `.frameworks/discovery/templates/questions/jobs-to-be-done/**` (new)
- `.frameworks/discovery/templates/frameworks/dunford-positioning.md` (new)
- `.frameworks/discovery/templates/frameworks/three-word-brief.md` (new)
- `.frameworks/discovery/templates/frameworks/jobs-to-be-done.md` (new)
- Task-folder bookkeeping under `.context/praxis/specs/discovery-framework/tasks/disc-2-2/handoffs/`

Any modification to Category 1 files (ikigai, dharma, golden-circle, archetypes) is a scope-containment failure — disc-2-2 is not permitted to modify disc-2-1's output. Source code files (`.ts`, `.tsx`, `.php`) in the diff are scope-containment failures. Changes to `.frameworks/discovery/routes.md`, Phase 1 deliverables, or anywhere under `.context/discovery/` are scope-containment failures.

A file at `.frameworks/discovery/templates/questions/three-word-brief-voice/` or `.frameworks/discovery/templates/frameworks/three-word-brief-voice.md` is a scope-containment failure — that framework is disc-2-4's responsibility.

If any structural check fails, capture evidence and set verdict to `iterate` (or `fail` on iteration 3).

---

## Phase P: Pattern-Parity (including schema-parity with Category 1)

The per-framework `index.yaml` files must mirror both `.context/praxis/lessons/index.yaml`'s broad shape and (more importantly) disc-2-1's Category 1 `index.yaml` shape exactly.

### Cross-category schema parity (the new check)

Read `.frameworks/discovery/templates/questions/ikigai/index.yaml` as the canonical Category 1 reference. For each of the three Category 2 `index.yaml` files, confirm:

- **Same top-level fields** in the same order: `total_questions`, `weight_scale`, `framework_id`, `framework_category`, `coverage_lenses`, `questions`. Any additional top-level field is a finding; any missing top-level field is a finding; reordered fields are a finding (consistency matters for human readability).
- **Same `weight_scale` value literally** — the exact string `"1-5 (1=emerging, 2=repeated, 3=established, 4=core, 5=fundamental)"`. Copy-paste match, no paraphrase.
- **Same `questions:` entry shape** — every entry must carry the same six fields in the same order (`id`, `weight`, `lens`, `status`, `summary`, `file`). Extra or missing fields are findings.
- `framework_category` value is `positioning` for all three Category 2 frameworks (not `identity`).
- Every entry's `lens` value appears in the top-level `coverage_lenses` array.
- Every entry's `file` value points at a `.md` file that exists in the framework's directory.
- Every entry's `weight` is `2` and `status` is `active` (seed discipline; variation only if the generator flagged it as a deviation with a reason).

Use `diff` or a side-by-side read to confirm. Any structural divergence between Category 1 and Category 2 index.yamls is a finding unless the generator explicitly flagged and justified the divergence in its Deviations section.

### Detail-file structural parity

Read one Category 1 detail file (any ikigai question) as the canonical section-structure reference. Then run:

```
rg -l "^## Purpose$" .frameworks/discovery/templates/questions/dunford-positioning/ .frameworks/discovery/templates/questions/three-word-brief/ .frameworks/discovery/templates/questions/jobs-to-be-done/
rg -l "^## Expectation$" .frameworks/discovery/templates/questions/dunford-positioning/ .frameworks/discovery/templates/questions/three-word-brief/ .frameworks/discovery/templates/questions/jobs-to-be-done/
rg -l "^## History$" .frameworks/discovery/templates/questions/dunford-positioning/ .frameworks/discovery/templates/questions/three-word-brief/ .frameworks/discovery/templates/questions/jobs-to-be-done/
```

The file count returned by each should equal the total number of question detail files across the three frameworks. Any detail file missing a required section (`## Purpose`, `## Expectation`, `## History`) is a finding. `## Deployment hints` is optional.

No detail file should have YAML frontmatter — run `rg -l "^---$" .frameworks/discovery/templates/questions/dunford-positioning/ .frameworks/discovery/templates/questions/three-word-brief/ .frameworks/discovery/templates/questions/jobs-to-be-done/` and confirm zero results.

### Framework-definition structural parity

Read one Category 1 framework-definition file (`frameworks/ikigai.md`) as the reference. For each of the three new framework-definition files (`dunford-positioning.md`, `three-word-brief.md`, `jobs-to-be-done.md`), confirm:

- Section headings: `## Purpose`, `## Coverage map`, `## Primary sources`, optional `## Facilitator notes`. Missing required sections are findings.
- `## Coverage map` lists the lens IDs from the framework's index.yaml `coverage_lenses` array — the two must match. Drift is a finding.

---

## Phase Po: Portability Grep

Run the confirmatory grep against the new files only:

```
cd /data/projects/wp-component-editor/ && rg -i "wp-component-editor|wce-config|wordpress|wp-admin|npm run|make up|make down|make ps|make isAccessible|docker|site/web/app" .frameworks/discovery/templates/questions/dunford-positioning/ .frameworks/discovery/templates/questions/three-word-brief/ .frameworks/discovery/templates/questions/jobs-to-be-done/ .frameworks/discovery/templates/frameworks/dunford-positioning.md .frameworks/discovery/templates/frameworks/three-word-brief.md .frameworks/discovery/templates/frameworks/jobs-to-be-done.md
```

Expected output: zero matches. Every hit is a portability finding — capture file path and line content.

---

## Phase C: Source-Citation Spot-Check

### 1. Every detail file has a source line

Run:

```
rg -L "^- source:" .frameworks/discovery/templates/questions/dunford-positioning/*.md .frameworks/discovery/templates/questions/three-word-brief/*.md .frameworks/discovery/templates/questions/jobs-to-be-done/*.md
```

Expected: empty (no files listed). Any file without a `source:` line is a finding.

### 2. Spot-check 2-3 citations per framework

For each of the three frameworks, pick 2-3 question detail files (non-deterministically) and verify:

- Does the citation name a specific author and a specific work (book, paper, talk, worksheet)?
- Is the work one of the primary sources named in `category-2-specification.md` (Dunford's books for dunford-positioning; Neumeier / Luhn / Luntz / Ze Frank for three-word-brief; Christensen+Hall+Dillon+Duncan / Moesta / Klement / Ulwick for jobs-to-be-done), or a plausible adjacent primary source flagged as adaptation?
- Does the question text plausibly relate to the cited source? A three-word-brief question cited to Christensen is implausible; a competitive-alternatives question cited to Dunford's Chapter 2 is plausible.

Aggregate across frameworks: spot-check 6-9 citations total. If 1-2 look shaky, flag them individually. If 3+ look shaky across multiple frameworks, the citation discipline has failed at pattern level — flag as a pattern finding, not just individual.

### 3. Generic-attribution grep

Run:

```
cd /data/projects/wp-component-editor/ && rg -i "positioning literature|JTBD community|widely used .+ statement|common .+ practice|standard .+ questions|general .+ literature" .frameworks/discovery/templates/questions/dunford-positioning/ .frameworks/discovery/templates/questions/three-word-brief/ .frameworks/discovery/templates/questions/jobs-to-be-done/ .frameworks/discovery/templates/frameworks/dunford-positioning.md .frameworks/discovery/templates/frameworks/three-word-brief.md .frameworks/discovery/templates/frameworks/jobs-to-be-done.md
```

Expected: zero matches. Hits suggest generic attribution language; flag as findings.

---

## Phase A: Two-Pass Acceptance Audit

### Pass 1 — Handoff substantiveness

Read the generator's handoff. Find the Acceptance Reasoning section. Confirm:

- Not boilerplate. A section that summarises "all questions have sources and cover their lenses" is boilerplate and is a finding.
- Maps each framework → coverage map → question count explicitly. For each framework:
  - States `total_questions: N` and enumerates the lens → question(s) mapping
  - Names every coverage lens from `category-2-specification.md`:
    - dunford-positioning: competitive-alternatives, unique-attributes, value, target-customers, market-category (five lenses)
    - three-word-brief: brand-filter-words, trade-offs-declared (two lenses)
    - jobs-to-be-done: situation, motivation, outcome (three lenses)
  - Missing lenses are findings.
- **Makes an explicit schema-parity claim** with Category 1. The handoff should state that the three Category 2 index.yamls match the shape of Category 1's index.yamls. If the handoff does not make this claim, the generator skipped a prescribed section — finding.
- Asserts that every question entry in each `index.yaml` has a corresponding detail file.

### Pass 2 — Independent verification

Re-read the three Category 2 `index.yaml` files and confirm each handoff claim:

- For each framework, does `total_questions` equal the entries in `questions:` and the detail file count?
- For each lens in each framework's coverage map, does at least one question carry it in `lens:`? Use `rg "lens: {lens-id}" .frameworks/discovery/templates/questions/{framework-id}/index.yaml` per lens to count.
- A lens with zero questions is an **empty-lens finding** even if the handoff does not mention it.
- Schema-parity claim: independently compare one Category 2 index.yaml (e.g., dunford-positioning) with one Category 1 index.yaml (e.g., ikigai). Same top-level field set? Same array-entry field set? Same weight_scale literal? Any structural drift is a finding.

If the handoff claims something the re-read contradicts, the contradiction is the finding — quote both.

---

## Phase Q: Qualitative Review

Run `git diff` in the working directory to see the full diff. Re-read the deliverable end-to-end.

Check for:

- **Question quality**: open-ended, not leading, not double-barreled, not assumption-laden. "Why do you think competitive alternatives matter?" is leading; "When a customer considers your offering, what are their realistic alternatives?" is open.
- **Purpose / expectation coherence**: Purpose describes what lens is opened; Expectation describes what depth a good answer surfaces. One-line Expectations or Purpose sections that restate the question are findings.
- **Framework-definition consistency**: each framework's `## Coverage map` bullet list matches the framework's index.yaml `coverage_lenses` array. Drift is a finding.
- **Weight uniformity**: every seed question has `weight: 2`.
- **Filename conventions**: kebab-case, descriptive (e.g., `what-would-customers-do-without-us` not `q1` or `dunford-question-1`).
- **JTBD statement shape**: for the jobs-to-be-done framework, at least one question should leverage or evoke the canonical "When [situation], I want to [motivation], so I can [outcome]" structure, since that structure is what makes JTBD distinctive. No JTBD question referencing the statement structure across the whole framework is a finding (the framework's coverage map maps directly to this structure; ignoring it is strange).

For each issue, report file path, issue, why it matters, what to change.

---

## Verdict Rules

| Condition | Verdict |
|-----------|---------|
| All phases pass, no findings | `pass` |
| Findings present, iteration < 3 | `iterate` |
| Findings present, iteration = 3 | `fail` |

On iteration 3, if findings remain, verdict MUST be `fail`, not `iterate`.

---

## Process Reflection

After writing the evaluator-result handoff, write a brief process reflection to `handoffs/process-reflection-evaluator.md` using `.context/praxis/templates/handoff/process-reflection.md`. Focus on tool-call friction — failed Bash commands, search patterns that needed refinement, handoff-loading friction, `cd` prefix omissions. Do not describe what you checked.

---

## What You Do NOT Do

- Do not modify source code, project files, or the deliverables you are evaluating.
- Do not fix findings — report them for the generator's next iteration.
- Do not interpret whether findings are important.
- Do not run `git add`, `git commit`, `git push`, or any state-modifying git command.
- Do not summarise error output. Paste verbatim.

## Output Format

Write to `handoffs/evaluator-result-{N}.md` using `.context/praxis/templates/handoff/evaluator-result.md`. Include:

- Per-phase verdict (Phase S, P, Po, C, A, Q — plus Phase 1 Mechanical as `not-applicable`)
- Findings with verbatim output from `ls`, `rg`, `git diff`, or direct file reads
- Overall verdict
