# Evaluator Prompt: disc-2-4

You are an evaluator for a markdown/YAML-only deliverable: the seed question corpus for Category 4 of the discovery framework (storybrand, value-proposition, three-word-brief-voice). The task's `validations` array is empty so Phase 1 (Mechanical Checks) is skipped; verification burden shifts to Structural, Pattern-Parity (four-way schema-parity across all categories), Portability, Source-Citation Spot-Check, and Two-Pass Acceptance Audit — including an extra Framework-Count Recommendation audit.

Working directory: `/data/projects/wp-component-editor/`. Prefix every Bash command with `cd /data/projects/wp-component-editor/ &&`. Literal compliance with the `cd` prefix makes the prompt rule auditable.

## Search-Tool Discipline

`grep` aliased to `rp`. Use the Grep tool or `rg`. `rg -F` for literal braces. `rg --pcre2` for look-ahead/behind.

## Context

- Working directory: `/data/projects/wp-component-editor/`
- Task folder: `.context/praxis/specs/discovery-framework/tasks/disc-2-4/`
- Current iteration (1, 2, or 3) — from orchestrator
- Generator handoff at `handoffs/generator-result-{N}.md`

Read the handoff in full before beginning phases. **The Framework-Count Recommendation section is Phase A's additional audit target.**

## Fast-Path for Targeted-Fix Iterations

If iteration N > 1 and the handoff reports targeted fixes only (no structural changes, no Framework-Count Recommendation revisions), verify named fixes plus re-run portability grep and spot-check changed citations. Full re-verification for structural or recommendation changes.

---

## Phase S: Structural Verification

### Directory existence

Run `ls -la .frameworks/discovery/templates/frameworks/`. Should show 13 files: four Category 1 + three Category 2 + three Category 3 + three new Category 4 (storybrand, value-proposition, three-word-brief-voice). Any count other than 13 is a finding.

Run `ls .frameworks/discovery/templates/questions/`. Should show 13 subdirectories. Any other count is a finding.

### Per-framework file counts (Category 4 only)

For each of the three new frameworks:

- storybrand: 7-10 question detail files expected
- value-proposition: 6-10 question detail files expected
- three-word-brief-voice: 4-7 question detail files expected

For each, read `index.yaml`:

- `total_questions` = number of entries in `questions:` = number of `.md` files in the directory (excluding `index.yaml`)

Mismatches are findings.

### Scope containment

Run `git status` and `git diff --stat`. Only touched paths:

- `.frameworks/discovery/templates/questions/storybrand/**` (new)
- `.frameworks/discovery/templates/questions/value-proposition/**` (new)
- `.frameworks/discovery/templates/questions/three-word-brief-voice/**` (new)
- `.frameworks/discovery/templates/frameworks/storybrand.md` (new)
- `.frameworks/discovery/templates/frameworks/value-proposition.md` (new)
- `.frameworks/discovery/templates/frameworks/three-word-brief-voice.md` (new)
- Task-folder bookkeeping under `.context/praxis/specs/discovery-framework/tasks/disc-2-4/handoffs/`

Any modification to Category 1 / 2 / 3 files is a scope-containment failure. Any source code in the diff is a scope-containment failure. Any Phase 1 deliverable modification, any `.context/discovery/` writes, or any `.frameworks/discovery/routes.md` update is a scope-containment failure.

**Note specifically**: the generator must NOT have collapsed, renamed, or retired three-word-brief-voice during authoring. Any such action is premature — the human-decision gate in disc-2-review lives after this task. If the three-word-brief-voice/ directory is missing, or three-word-brief-voice.md is missing, or three-word-brief/ has been structurally modified to incorporate voice lenses, those are all findings.

If any structural check fails, set verdict to `iterate` (or `fail` on iteration 3).

---

## Phase P: Pattern-Parity (four-way schema-parity)

The three Category 4 `index.yaml` files must mirror the shape established across Categories 1, 2, and 3.

### Read canonical references

Read one index.yaml from each prior category:
- `.frameworks/discovery/templates/questions/ikigai/index.yaml` (Category 1)
- `.frameworks/discovery/templates/questions/dunford-positioning/index.yaml` (Category 2)
- `.frameworks/discovery/templates/questions/empathy-map/index.yaml` (Category 3)

If the three diverge structurally, flag the pre-existing divergence as an observation. The generator's handoff should name which predecessor's pattern it followed; evaluate disc-2-4's output against that reference.

If they are consistent (expected), evaluate disc-2-4 against the consistent shape.

### For each Category 4 `index.yaml`, confirm

- **Top-level fields in the same order**: `total_questions`, `weight_scale`, `framework_id`, `framework_category`, `coverage_lenses`, `questions`. Extra, missing, or reordered fields are findings.
- **weight_scale literal match**: exact string `"1-5 (1=emerging, 2=repeated, 3=established, 4=core, 5=fundamental)"`.
- **`questions:` entry shape**: six fields (`id`, `weight`, `lens`, `status`, `summary`, `file`) in the same order.
- `framework_category: messaging` for all three Category 4 frameworks.
- Every entry's `lens` appears in the framework's `coverage_lenses`.
- Every entry's `file` points at an existing `.md`.
- Every entry: `weight: 2`, `status: active`.

### Detail-file structural parity

Run:

```
rg -l "^## Purpose$" .frameworks/discovery/templates/questions/storybrand/ .frameworks/discovery/templates/questions/value-proposition/ .frameworks/discovery/templates/questions/three-word-brief-voice/
rg -l "^## Expectation$" .frameworks/discovery/templates/questions/storybrand/ .frameworks/discovery/templates/questions/value-proposition/ .frameworks/discovery/templates/questions/three-word-brief-voice/
rg -l "^## History$" .frameworks/discovery/templates/questions/storybrand/ .frameworks/discovery/templates/questions/value-proposition/ .frameworks/discovery/templates/questions/three-word-brief-voice/
```

Counts should each equal total Category 4 detail files. Missing sections are findings. Optional `## Deployment hints`.

No YAML frontmatter in detail files: `rg -l "^---$" .frameworks/discovery/templates/questions/storybrand/ .frameworks/discovery/templates/questions/value-proposition/ .frameworks/discovery/templates/questions/three-word-brief-voice/` expected zero.

### Framework-definition structural parity

For each of the three Category 4 framework-definition files:

- Sections: `## Purpose`, `## Coverage map`, `## Primary sources`, optional `## Facilitator notes`
- `## Coverage map` bullet list matches the framework's `coverage_lenses` array

---

## Phase Po: Portability Grep

```
cd /data/projects/wp-component-editor/ && rg -i "wp-component-editor|wce-config|wordpress|wp-admin|npm run|make up|make down|make ps|make isAccessible|docker|site/web/app" .frameworks/discovery/templates/questions/storybrand/ .frameworks/discovery/templates/questions/value-proposition/ .frameworks/discovery/templates/questions/three-word-brief-voice/ .frameworks/discovery/templates/frameworks/storybrand.md .frameworks/discovery/templates/frameworks/value-proposition.md .frameworks/discovery/templates/frameworks/three-word-brief-voice.md
```

Expected: zero matches.

---

## Phase C: Source-Citation Spot-Check

### 1. Every detail file has a source line

```
rg -L "^- source:" .frameworks/discovery/templates/questions/storybrand/*.md .frameworks/discovery/templates/questions/value-proposition/*.md .frameworks/discovery/templates/questions/three-word-brief-voice/*.md
```

Expected: empty.

### 2. Spot-check 2-3 citations per framework

For each, pick 2-3 detail files non-deterministically and verify author + work + plausibility:

- storybrand: Miller's "Building a StoryBrand" / "Marketing Made Simple" / StoryBrand worksheets; a character-element question cited to Osterwalder would be implausible
- value-proposition: Osterwalder / Pigneur / Bernarda / Smith's "Value Proposition Design" or "Business Model Generation"; Strategyzer published templates
- three-word-brief-voice: NN/g (Kate Moran), Ann Handley, Stephanie Schwab, other brand-voice primaries. A three-word-brief-voice question cited to Neumeier's "Zag" is implausible — Zag is positioning, not voice (the generator prompt specifically names this as not-a-source for voice).

6-9 spot-checks total. 1-2 shaky: flag individually. 3+ shaky: pattern finding.

### 3. Generic-attribution grep

```
cd /data/projects/wp-component-editor/ && rg -i "StoryBrand framework\b|value-?proposition canvas literature|tone-?of-?voice best practices|brand voice literature|common .+ practice|general .+ messaging" .frameworks/discovery/templates/questions/storybrand/ .frameworks/discovery/templates/questions/value-proposition/ .frameworks/discovery/templates/questions/three-word-brief-voice/ .frameworks/discovery/templates/frameworks/storybrand.md .frameworks/discovery/templates/frameworks/value-proposition.md .frameworks/discovery/templates/frameworks/three-word-brief-voice.md
```

Expected: zero. Hits flag generic attribution.

---

## Phase A: Two-Pass Acceptance Audit (with Framework-Count Recommendation audit)

### Pass 1 — Handoff substantiveness

Read the generator handoff. Confirm:

**Acceptance Reasoning section**:
- Not boilerplate.
- Maps each framework → coverage map → question count explicitly:
  - storybrand: character, problem, guide, plan, call-to-action, avoiding-failure, achieving-success (seven elements)
  - value-proposition: customer-jobs, customer-pains, customer-gains, products-services, pain-relievers, gain-creators (six lenses)
  - three-word-brief-voice: tone-dimensions, voice-words, application-in-practice (three lenses)
- Schema-parity claims with Categories 1, 2, AND 3. A claim naming only one or two predecessor categories is a finding — four-way parity is specifically required for disc-2-4.

**Framework-Count Recommendation section** (new Phase A audit target):
- Section exists under exactly the heading `## Framework-Count Recommendation`. Missing section is a hard finding.
- Four sub-parts present: Research summary, Three options with impact, Your recommendation, Implementation notes. Missing sub-parts are findings.
- Research summary cites evidence (names sources, names whether they treat three-word-brief and voice-variant as distinct / overlapping / merged). Summary that is opinion without citations is a finding.
- Three options with impact: each named (A/B/C) with concrete corpus impact and arguments-for / arguments-against. Boilerplate options are findings.
- Your recommendation: unambiguous (a clear choice of A, B, or C) with reasoning tied to research evidence. "Either option works" is a finding — the handoff exists to give the human-decision gate something to evaluate, not to defer.
- Implementation notes: per-option, name the specific remediation actions disc-2-review's review-fix step would take. Vague implementation notes ("restructure as needed") are findings.

### Pass 2 — Independent verification

Re-read the three Category 4 index.yamls and independently confirm:

- `total_questions` matches count of entries matches count of `.md` files (Phase S check, confirmed here).
- Every lens in each coverage map has at least one question addressing it. `rg "lens: {lens-id}" .frameworks/discovery/templates/questions/{framework-id}/index.yaml` per lens.
- Empty-lens findings. storybrand's seven elements especially — a framework based on a seven-element structure where some element has zero questions undermines the framework's integrity.
- Schema-parity: compare one Category 4 index.yaml (e.g., storybrand) against ikigai, dunford-positioning, and empathy-map. Any drift is a finding.
- Framework-Count Recommendation's research summary: the evidence it cites about three-word-brief vs three-word-brief-voice should be traceable. Read a few of the three-word-brief detail files (from disc-2-2's output) and a few three-word-brief-voice detail files (Category 4 new output) — do they genuinely differ in scope? If the recommendation claims "they overlap significantly" but the files are clearly different, that is a contradiction finding. If the recommendation claims "they are distinct practices" but the files look similar, also a contradiction finding.

---

## Phase Q: Qualitative Review

Run `git diff`. Re-read the deliverable end-to-end.

Check for:

- **Question quality**: open, not leading, not double-barreled, not assumption-laden.
- **Purpose / expectation coherence**: both substantive, not one-liners, not question-restatement.
- **storybrand element coverage**: every SB7 element has at least one question. The character element should specifically frame the customer as hero (Miller's distinctive framing); a character question that treats the brand as hero is a finding.
- **value-proposition canvas-fit awareness**: at least one question should probe the fit between customer side (jobs/pains/gains) and value side (products/pain-relievers/gain-creators). A value-proposition framework where every question stays on one side of the canvas misses the canvas's central test.
- **three-word-brief-voice distinctness from three-word-brief**: read a few voice questions and a few positioning three-word-brief questions (from disc-2-2's output). Do they feel genuinely different? If not, this is qualitative evidence for the Framework-Count Recommendation's case; a voice question that could equally be a positioning question is a finding that feeds the recommendation.
- **Weight uniformity**: all seeds `weight: 2`.
- **Filename conventions**: kebab-case, descriptive.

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

- Do not modify any files.
- Do not fix findings — report them.
- Do not interpret whether findings are important.
- Do not run state-modifying git commands.
- Do not summarise error output; paste verbatim.
- **Do not make the 12-vs-13 framework-count decision yourself.** Your role is to audit whether the handoff's Framework-Count Recommendation section is substantive and evidence-based. The human-decision gate in disc-2-review locks the actual decision.

## Output Format

Write to `handoffs/evaluator-result-{N}.md` using `.context/praxis/templates/handoff/evaluator-result.md`:

- Per-phase verdict (Phase S, P, Po, C, A, Q; Phase 1 Mechanical `not-applicable`)
- Findings with verbatim output
- Overall verdict
