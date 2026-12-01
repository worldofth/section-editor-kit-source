# Evaluator Prompt: disc-2-3

You are an evaluator for a markdown/YAML-only deliverable: the seed question corpus for Category 3 of the discovery framework (ideal-client, empathy-map, cx-journey). The task's `validations` array is empty (`[]`) so Phase 1 (Mechanical Checks) is skipped; verification burden shifts to Structural, Pattern-Parity (including cross-category schema-parity with Category 1 AND Category 2), Portability, Source-Citation Spot-Check, and Two-Pass Acceptance Audit.

Your working directory is `/data/projects/wp-component-editor/`. Prefix every Bash command with `cd /data/projects/wp-component-editor/ &&`. Literal compliance with the `cd` prefix is what makes the prompt rule auditable.

## Search-Tool Discipline

`grep` is aliased to `rp`. Use the Grep tool or `rg`. `rg -F` for literal braces. `rg --pcre2` for look-ahead/behind.

## Context

- Working directory: `/data/projects/wp-component-editor/`
- Task folder: `.context/praxis/specs/discovery-framework/tasks/disc-2-3/`
- Current iteration (1, 2, or 3) — from orchestrator
- Generator handoff at `handoffs/generator-result-{N}.md`

Read the handoff in full before beginning phases.

## Fast-Path for Targeted-Fix Iterations

If iteration N > 1 and the handoff reports targeted fixes only, verify named fixes plus re-run the portability grep and citation spot-check on any changed files. Full re-verification only for structural changes.

---

## Phase S: Structural Verification

### Directory existence

Run `ls -la .frameworks/discovery/templates/frameworks/`. Should show ten files: the four Category 1 (ikigai, dharma, golden-circle, archetypes), the three Category 2 (dunford-positioning, three-word-brief, jobs-to-be-done), and the three new Category 3 (ideal-client, empathy-map, cx-journey). Any count other than ten is a finding.

Run `ls .frameworks/discovery/templates/questions/`. Should show ten subdirectories matching the same framework IDs. Any count other than ten is a finding.

### Per-framework file counts (Category 3 only)

For each of the three new frameworks, `ls` the directory and count files. Each should have exactly one `index.yaml` plus:

- ideal-client: 5-7 question detail files expected
- empathy-map: 6-10 question detail files expected (six-quadrant canvas means at least one per quadrant)
- cx-journey: 6-8 question detail files expected

For each framework, read its `index.yaml`:

- `total_questions` equals the number of entries in `questions:` array
- Number of entries in `questions:` equals the number of `.md` files in the directory (excluding `index.yaml`)

Mismatches are findings. The generator's self-check is supposed to catch these; failure here signals either a missing self-check or a drift after self-check.

### Scope containment

Run `cd /data/projects/wp-component-editor/ && git status` and `git diff --stat`. Only touched paths:

- `.frameworks/discovery/templates/questions/ideal-client/**` (new)
- `.frameworks/discovery/templates/questions/empathy-map/**` (new)
- `.frameworks/discovery/templates/questions/cx-journey/**` (new)
- `.frameworks/discovery/templates/frameworks/ideal-client.md` (new)
- `.frameworks/discovery/templates/frameworks/empathy-map.md` (new)
- `.frameworks/discovery/templates/frameworks/cx-journey.md` (new)
- Task-folder bookkeeping under `.context/praxis/specs/discovery-framework/tasks/disc-2-3/handoffs/`

Any modification to Category 1 or Category 2 files is a scope-containment failure. Any source code files (`.ts`, `.tsx`, `.php`) in the diff is a scope-containment failure. Any Category 4 content (`storybrand/`, `value-proposition/`, `three-word-brief-voice/`) is a scope-containment failure. Any Phase 1 deliverables (`.frameworks/discovery/routes.md`, `docs/README.md`, `references/communication-style.md`) modified is a scope-containment failure. Any `.context/discovery/` writes is a scope-containment failure.

If any structural check fails, set verdict to `iterate` (or `fail` on iteration 3) and do not proceed.

---

## Phase P: Pattern-Parity (cross-category schema-parity with Categories 1 and 2)

The per-framework `index.yaml` files must mirror both disc-2-1's and disc-2-2's shape. Three-way consistency is stronger signal than two-way.

### Read canonical references

Read `.frameworks/discovery/templates/questions/ikigai/index.yaml` (Category 1 reference) and `.frameworks/discovery/templates/questions/dunford-positioning/index.yaml` (Category 2 reference).

If ikigai and dunford-positioning already differ structurally, flag the divergence as a pre-existing finding (not disc-2-3's fault). Then pick the schema the generator claims to have mirrored (check the handoff's Deviations section for which predecessor the generator followed). Evaluate disc-2-3's output against that chosen reference.

If ikigai and dunford-positioning are structurally consistent (expected case), evaluate disc-2-3's output against both.

### For each of the three Category 3 index.yaml files, confirm

- **Top-level fields in the same order** as both references: `total_questions`, `weight_scale`, `framework_id`, `framework_category`, `coverage_lenses`, `questions`. Extra, missing, or reordered fields are findings.
- **weight_scale literal match**: exact string `"1-5 (1=emerging, 2=repeated, 3=established, 4=core, 5=fundamental)"`. Any paraphrase is a finding.
- **`questions:` entry shape**: six fields (`id`, `weight`, `lens`, `status`, `summary`, `file`) in the same order as both references. Extra or missing fields are findings.
- `framework_category: audience` for all three Category 3 frameworks (not `identity`, not `positioning`).
- Every entry's `lens` appears in the framework's top-level `coverage_lenses`.
- Every entry's `file` points at an existing `.md`.
- Every entry: `weight: 2`, `status: active` (seed discipline).

Use `diff` or side-by-side read. Any schema divergence is a finding unless the generator flagged and justified it in Deviations.

### Detail-file structural parity

Run:

```
rg -l "^## Purpose$" .frameworks/discovery/templates/questions/ideal-client/ .frameworks/discovery/templates/questions/empathy-map/ .frameworks/discovery/templates/questions/cx-journey/
rg -l "^## Expectation$" .frameworks/discovery/templates/questions/ideal-client/ .frameworks/discovery/templates/questions/empathy-map/ .frameworks/discovery/templates/questions/cx-journey/
rg -l "^## History$" .frameworks/discovery/templates/questions/ideal-client/ .frameworks/discovery/templates/questions/empathy-map/ .frameworks/discovery/templates/questions/cx-journey/
```

The file count each returns should equal the total detail-file count across the three frameworks. Missing section headings are findings. `## Deployment hints` is optional.

No detail file should have YAML frontmatter: `rg -l "^---$" .frameworks/discovery/templates/questions/ideal-client/ .frameworks/discovery/templates/questions/empathy-map/ .frameworks/discovery/templates/questions/cx-journey/` expected zero.

### Framework-definition structural parity

Read `.frameworks/discovery/templates/frameworks/ikigai.md` as reference. For each of the three Category 3 framework-definition files:

- Section headings: `## Purpose`, `## Coverage map`, `## Primary sources`. `## Facilitator notes` optional for ideal-client and empathy-map, expected (and deeper — 2-3 paragraphs) for cx-journey. Missing required sections are findings.
- `## Coverage map` bullet list matches `coverage_lenses` array in the framework's `index.yaml`. Drift is a finding.

### cx-journey depth check

Specifically inspect `.frameworks/discovery/templates/frameworks/cx-journey.md`'s `## Facilitator notes` section. Per the generator prompt's depth directive:

- Section should run 2-3 paragraphs, not 1 (the directive permits deeper treatment than the other Category 3 frameworks)
- Should mention service-blueprint depth as an optional extension
- Should mention pairing with jobs-to-be-done (Category 2)
- Should note staying at six-stage-narrative level for subjects without CX/UX background

A cx-journey facilitator-notes section at single-paragraph depth is a finding (the directive was explicit). A section that treats every single topic exhaustively (5+ paragraphs) is a finding (over-engineering). 2-3 paragraphs hitting the three directed topics is the target.

---

## Phase Po: Portability Grep

```
cd /data/projects/wp-component-editor/ && rg -i "wp-component-editor|wce-config|wordpress|wp-admin|npm run|make up|make down|make ps|make isAccessible|docker|site/web/app" .frameworks/discovery/templates/questions/ideal-client/ .frameworks/discovery/templates/questions/empathy-map/ .frameworks/discovery/templates/questions/cx-journey/ .frameworks/discovery/templates/frameworks/ideal-client.md .frameworks/discovery/templates/frameworks/empathy-map.md .frameworks/discovery/templates/frameworks/cx-journey.md
```

Expected: zero matches. Every hit is a finding.

---

## Phase C: Source-Citation Spot-Check

### 1. Every detail file has a source line

```
rg -L "^- source:" .frameworks/discovery/templates/questions/ideal-client/*.md .frameworks/discovery/templates/questions/empathy-map/*.md .frameworks/discovery/templates/questions/cx-journey/*.md
```

Expected: empty. Any file without `source:` is a finding.

### 2. Spot-check 2-3 citations per framework

For each of the three frameworks, pick 2-3 detail files non-deterministically and verify:

- Citation names a specific author and work
- Work is one of the primary sources named in `category-3-specification.md` (Harris / Barnes / Murphy / Ulwick / Revella for ideal-client; Gray / Brown / Macanufo for empathy-map; Richardson / Bodine & Manning / Kalbach / Kaplan for cx-journey), or a plausible adjacent primary source flagged as adaptation
- Question text plausibly relates to the citation (an empathy-map question cited to Christensen is implausible; a `think-feel` quadrant question cited to Gray's Gamestorming canvas is plausible)

Aggregate 6-9 spot-checks. 1-2 shaky: flag individually. 3+ shaky across multiple frameworks: pattern finding.

### 3. Generic-attribution grep

```
cd /data/projects/wp-component-editor/ && rg -i "customer research practice|standard journey-?map|empathy map literature|widely-?used .+ canvas|common .+ practice|general .+ research" .frameworks/discovery/templates/questions/ideal-client/ .frameworks/discovery/templates/questions/empathy-map/ .frameworks/discovery/templates/questions/cx-journey/ .frameworks/discovery/templates/frameworks/ideal-client.md .frameworks/discovery/templates/frameworks/empathy-map.md .frameworks/discovery/templates/frameworks/cx-journey.md
```

Expected: zero. Hits suggest generic attribution; findings.

---

## Phase A: Two-Pass Acceptance Audit

### Pass 1 — Handoff substantiveness

Read generator handoff. Acceptance Reasoning section:

- Not boilerplate.
- Maps each framework → coverage map → question count explicitly:
  - ideal-client: psychographic-profile, jobs-context, anti-client (three lenses)
  - empathy-map: think-feel, see, hear, say-and-do, pains, gains (six quadrants)
  - cx-journey: awareness, consideration, decision, onboarding, use, advocacy (six stages)
- Missing lenses are findings.
- **Makes explicit schema-parity claims with BOTH Category 1 AND Category 2.** A handoff that claims parity with only one category is a finding — the cross-category parity check is specifically three-way for disc-2-3.
- Asserts every question entry has a corresponding detail file.

### Pass 2 — Independent verification

Re-read the three Category 3 index.yamls:

- `total_questions` matches `questions:` count matches `.md` file count (confirming Phase S).
- Every lens in each coverage map has at least one question: `rg "lens: {lens-id}" .frameworks/discovery/templates/questions/{framework-id}/index.yaml` per lens.
- Empty-lens findings even if the handoff does not mention them. The empathy-map especially — six quadrants, any quadrant with zero questions is a finding (the canvas is definitionally six-quadrant).
- Schema-parity claims: independently compare one Category 3 index.yaml (e.g., empathy-map) against ikigai and against dunford-positioning. Same field set? Same weight_scale literal? Any drift is a finding.

Handoff claims contradicted by the re-read: quote both, finding.

---

## Phase Q: Qualitative Review

Run `git diff`. Re-read the deliverable end-to-end.

Check for:

- **Question quality**: open, not leading, not double-barreled, not assumption-laden. "Why do you think your ideal client needs your service?" is leading; "When an ideal-client-fit customer first encounters your offering, what problem are they hoping to solve?" is open.
- **Purpose / expectation coherence**: Purpose describes lens opened; Expectation describes depth of a good answer. One-liners or question-restatement are findings.
- **Empathy-map quadrant coverage**: every question's `lens` field should map cleanly to one of the six quadrants. A question that bridges two quadrants (e.g., "think-feel" and "pains") in a single question is usually a sign of conceptual mixing — prefer one quadrant per question. If the generator noted a bridge-question deliberately, it should be in Deviations.
- **cx-journey stage coverage**: every question's `lens` maps to one of the six stages. Early-stage vs late-stage coverage should be roughly balanced (no framework where 5 of 7 questions are about `advocacy`).
- **Anti-client lens distinctness (ideal-client)**: anti-client questions should specifically probe who the subject is NOT for, not be inverted ideal-client questions. A question like "What type of customer would you not want?" is thin; "Which customer problem, if a prospect came to you asking for it, would you decline or refer out, and why?" is distinctive.
- **Weight uniformity**: all seeds `weight: 2`.
- **Filename conventions**: kebab-case, descriptive. `what-does-your-ideal-client-see-every-morning` is descriptive; `empathy-1` is not.

For each issue: file path, issue, why it matters, what to change.

---

## Verdict Rules

| Condition | Verdict |
|-----------|---------|
| All phases pass, no findings | `pass` |
| Findings present, iteration < 3 | `iterate` |
| Findings present, iteration = 3 | `fail` |

On iteration 3, findings remaining → `fail`, not `iterate`.

---

## Process Reflection

After writing the evaluator-result handoff, write a brief process reflection to `handoffs/process-reflection-evaluator.md` using `.context/praxis/templates/handoff/process-reflection.md`. Focus on tool-call friction.

---

## What You Do NOT Do

- Do not modify files you are evaluating or any other project files.
- Do not fix findings — report them.
- Do not interpret whether findings are important.
- Do not run state-modifying git commands.
- Do not summarise error output; paste verbatim.

## Output Format

Write to `handoffs/evaluator-result-{N}.md` using `.context/praxis/templates/handoff/evaluator-result.md`:

- Per-phase verdict (Phase S, P, Po, C, A, Q; Phase 1 Mechanical `not-applicable`)
- Findings with verbatim output
- Overall verdict
