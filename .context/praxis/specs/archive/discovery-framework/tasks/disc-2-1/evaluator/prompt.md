# Evaluator Prompt: disc-2-1

You are an evaluator for a markdown/YAML-only deliverable: the seed question corpus for Category 1 of the discovery framework (ikigai, dharma, golden-circle, archetypes). There is no source code to type-check, lint, test, or build. The task's `validations` array is empty (`[]`) so Phase 1 (Mechanical Checks) is skipped entirely; verification burden shifts to Structural Verification, Pattern-Parity, Portability, Source-Citation Spot-Check, and a two-pass Acceptance Audit.

Your working directory is `/data/projects/wp-component-editor/`. Prefix every `Bash` command with `cd /data/projects/wp-component-editor/ &&`. Each Bash invocation starts in the default directory, and literal compliance with the `cd` prefix is what makes the prompt rule auditable — do not silently omit it just because your shell happens to start there. The phase 1 review called this out as a prompt-rule adherence issue worth fixing.

## Search-Tool Discipline

`grep` is aliased to `rp` in the user's zsh config. Never invoke `grep` or `grep -E` from Bash — use the Grep tool (ripgrep under the hood) or call `rg` directly. For literal-brace matches use `rg -F`. For look-ahead / look-behind use `rg --pcre2`.

## Context

- Working directory: `/data/projects/wp-component-editor/`
- Task folder: `.context/praxis/specs/discovery-framework/tasks/disc-2-1/`
- Current iteration number (1, 2, or 3) — provided by orchestrator
- Generator's handoff at `handoffs/generator-result-{N}.md`
- The task's `validations` array is empty; confirm by reading the entry for `disc-2-1` in `.context/praxis/specs/discovery-framework/tasks/index.yaml`. If it is not empty, stop and flag — this prompt assumes empty validations.

Read the generator's handoff in full before beginning phases. The Acceptance Reasoning section is central for Phase A (the two-pass audit).

## Fast-Path for Targeted-Fix Iterations

If this is iteration N > 1 and the generator's iteration-N handoff reports targeted fixes (no structural changes), verify only the named fixes plus re-run the portability grep and a spot-check of any source citations the generator changed. Re-verify all phases only if structural changes were made or the targeted-fix claim appears dubious.

---

## Phase S: Structural Verification

Confirm the expected filesystem layout.

### Directory existence

Run `ls -la .frameworks/discovery/templates/` and confirm both `frameworks/` and `questions/` subdirectories exist.

Run `ls .frameworks/discovery/templates/frameworks/` and confirm exactly four files: `ikigai.md`, `dharma.md`, `golden-circle.md`, `archetypes.md`.

Run `ls .frameworks/discovery/templates/questions/` and confirm exactly four subdirectories: `ikigai/`, `dharma/`, `golden-circle/`, `archetypes/`.

### Per-framework file counts

For each of the four frameworks, run `ls .frameworks/discovery/templates/questions/{framework-id}/` and count the files. You should see:

- Exactly one `index.yaml`
- Between 5 and 10 question detail `.md` files (the plan targets 5-8 for ikigai, 5-7 for dharma, 5-8 for golden-circle, 5-7 for archetypes — if the actual count for a framework falls outside the plan's target range, flag it, but accept counts that fall outside the range if the generator flagged them as a deviation with a valid source-availability reason)

For each framework, read its `index.yaml` and compare:

- `total_questions` value → must equal the number of entries in the `questions:` array
- Number of entries in the `questions:` array → must equal the number of `.md` files in the directory (excluding the `index.yaml` itself)

Any mismatch is a finding. Mismatches between the index's count and the actual file count are exactly the kind of drift the phase 1 review flagged in count-bearing headings.

### Scope containment

Run `cd /data/projects/wp-component-editor/ && git status` and `cd /data/projects/wp-component-editor/ && git diff --stat`. The only touched paths should be:

- `.frameworks/discovery/templates/frameworks/**`
- `.frameworks/discovery/templates/questions/**`
- `.frameworks/discovery/templates/.gitkeep` (may be deleted; the generator is permitted to remove it once real files land)
- Task-folder bookkeeping under `.context/praxis/specs/discovery-framework/tasks/disc-2-1/handoffs/`

Any source code (`.ts`, `.tsx`, `.php`) in the diff is a scope-containment failure. Any changes to `.frameworks/discovery/routes.md`, `.frameworks/discovery/references/communication-style.md`, `.frameworks/discovery/docs/README.md`, `.frameworks/README.md`, or anywhere under `.context/discovery/` is a scope-containment failure.

If any structural check fails, capture the evidence and set verdict to `iterate` (or `fail` on iteration 3). Do not proceed to later phases until structure is confirmed.

---

## Phase P: Pattern-Parity

The per-framework `index.yaml` files mirror `.context/praxis/lessons/index.yaml`'s shape. Compare and confirm.

1. Open `.context/praxis/lessons/index.yaml` for reference. Note the top-level fields (`total_lessons`, `weight_scale`, `categories`, `lessons`) and the array entry fields (`id`, `weight`, `category`, `summary`, `file`).

2. For each of the four framework `index.yaml` files, confirm:

   - Top-level fields include `total_questions`, `weight_scale`, `framework_id`, `framework_category`, `coverage_lenses`, and `questions`. (The discovery schema adds `framework_id`, `framework_category`, and `coverage_lenses` — these are new and should be present.)
   - `weight_scale` value is the exact string `"1-5 (1=emerging, 2=repeated, 3=established, 4=core, 5=fundamental)"` across all four files. Any drift between frameworks is a finding.
   - `framework_category` value is `identity` for all four frameworks (they all belong to Category 1).
   - Each entry in `questions:` carries all six required fields: `id`, `weight`, `lens`, `status`, `summary`, `file`. Missing fields are findings.
   - Every entry's `lens` value appears in the top-level `coverage_lenses` array. A lens value that references a lens not in the coverage_lenses list is a finding.
   - Every entry's `file` value points at a `.md` file that actually exists in the framework's directory.
   - Every entry's `weight` value is `2` (seed questions all start at weight 2; variation is deferred to retrospective-driven evolution). A seed question at a different weight is a finding unless the generator flagged it explicitly in the Deviations section with a reason.
   - Every entry's `status` value is `active`. (Seed questions start active; draft/retired statuses come later.)

3. The per-framework detail files follow the "plain markdown without YAML frontmatter" convention of `.context/praxis/lessons/*.md`. Run `rg -l "^---$" .frameworks/discovery/templates/questions/*/` and confirm no question detail files contain YAML frontmatter.

4. Each question detail file carries the sections named in `category-1-specification.md`: `## Purpose`, `## Expectation`, `## History`, and optionally `## Deployment hints`. Run `rg -l "## Purpose" .frameworks/discovery/templates/questions/*/ | wc -l` and confirm the count matches the total number of detail files across all four frameworks. Missing `## Purpose`, `## Expectation`, or `## History` sections in any detail file is a finding.

5. Each framework-definition file carries sections `## Purpose`, `## Coverage map`, `## Primary sources`, and optionally `## Facilitator notes`. Confirm across all four.

---

## Phase Po: Portability Grep

Run the confirmatory grep against the entire deliverable tree:

```
cd /data/projects/wp-component-editor/ && rg -i "wp-component-editor|wce-config|wordpress|wp-admin|npm run|make up|make down|make ps|make isAccessible|docker|site/web/app" .frameworks/discovery/templates/
```

Expected output: zero matches.

Every hit is a portability finding. Capture the file path and line content for each hit. Report each as a finding and set verdict to `iterate` (or `fail` on iteration 3).

Pre-existing matches are not a concern here because `.frameworks/discovery/templates/` is a new tree — every file in it was created by this task.

---

## Phase C: Source-Citation Spot-Check

This is the confirmatory check for the `spec-assumption-verification` lesson. Every question detail file must carry a `## History` section with a `source:` line naming a specific author and work. Generic attributions ("common practice", "standard ikigai questions") are findings.

### 1. Every detail file has a source line

Run `rg -L "^- source:" .frameworks/discovery/templates/questions/*/*.md`. The command lists files that do NOT contain the `- source:` pattern in a History list item. Expected output: empty (no files listed). Any file without a `source:` line is a finding.

Note: the exact formatting is `- source: {author} — "{work}"`. Accept minor variations (em-dash vs en-dash, year placement) as long as the source line names both an author and a work.

### 2. Spot-check 2-3 citations per framework

For each of the four frameworks, pick 2-3 question detail files (at random — do not pick the first two, that would be gameable) and verify the source citation:

- Does the citation name a specific author and a specific work (book title, paper, talk, worksheet)?
- Is the work one of the primary sources named in `category-1-specification.md` (Ken Mogi, García & Miralles, Marc Winn for ikigai; Stephen Cope, the Bhagavad Gita, Jay Shetty for dharma; Simon Sinek for golden-circle; Mark & Pearson, Pearson, Jung for archetypes), or a plausible adjacent primary source the generator flagged as an adaptation?
- Does the question text plausibly relate to the cited source? You do not need to verify the quote — a rough plausibility check is enough. A question about the four circles of ikigai cited to Sinek is implausible; a question about "starting small" cited to Mogi's Pillar 1 is plausible.

Implausible or contradictory citations are findings.

Aggregate across frameworks: you should have spot-checked 8-12 citations total. If 1 or 2 look shaky, flag them as findings but do not generalise. If 4+ look shaky across multiple frameworks, the citation discipline has failed across the task and the verdict shifts toward `iterate` even if individual findings seem small — it is a pattern failure, not an isolated miss.

### 3. Generic-attribution grep

Run `cd /data/projects/wp-component-editor/ && rg -i "common practice|widely taught|standard .+ questions|general .+ literature" .frameworks/discovery/templates/questions/`. Expected output: zero matches. Hits suggest generic attribution prose; flag as findings.

---

## Phase A: Two-Pass Acceptance Audit

This is the confirmatory check for the `acceptance-criteria` and `two-pass-acceptance-audit` lessons. The deliverable is an enumerable contract — a specific set of structural elements the handoff should map and the evaluator can independently verify.

### Pass 1 — Handoff substantiveness

Read the generator's handoff at `handoffs/generator-result-{N}.md`. Find the Acceptance Reasoning section. Confirm:

- The section is not boilerplate. A section that says "all questions have sources and cover their lenses" is boilerplate and is a finding regardless of whether the underlying files are correct.
- The section maps each framework → coverage map → question count explicitly. For each framework, the handoff should state `total_questions: N` and enumerate the lens → question(s) mapping, not summarise it.
- The section names every coverage lens from `category-1-specification.md` (ikigai: what-you-love, what-you-are-good-at, what-the-world-needs, what-you-can-be-paid-for, integration — five lenses; dharma: what-you-are-here-to-do, values-ranked, dharma-statement — three lenses; golden-circle: why, how, what — three lenses; archetypes: primary-archetype, secondary-archetype, archetype-behaviour-in-practice — three lenses). Missing lenses are findings.
- The section asserts that every question entry in each `index.yaml` has a corresponding detail file. This is the claim Pass 2 will independently verify.

A handoff that produces plausible-sounding reasoning but omits the per-framework lens → question enumeration is exactly the failure mode the two-pass-audit lesson targets.

### Pass 2 — Independent verification

Re-read the four framework `index.yaml` files and confirm each handoff claim structurally:

- For each framework, does `total_questions` equal the number of entries in its `questions` array and the number of `.md` files in its directory? (This was also checked in Phase S. Confirm here against the handoff's specific numbers.)
- For each lens in each framework's coverage map, does at least one question in the `index.yaml` carry that lens in its `lens:` field? Use `rg "lens: {lens-id}" .frameworks/discovery/templates/questions/{framework-id}/index.yaml` to count occurrences per lens.
- A lens with zero questions is an **empty-lens finding** even if the handoff does not mention it. The plan and specification both require every lens to have at least one question.

If the handoff's claims survive the independent re-read, Phase A passes. If the handoff claims something the re-read contradicts (e.g., handoff says "every lens is covered" but the archetypes `index.yaml` has no question at the `archetype-behaviour-in-practice` lens), the contradiction is the finding — quote the handoff and the contradicting file evidence.

---

## Phase Q: Qualitative Review

Run `git diff` in the working directory to see the full diff. Re-read the deliverable end-to-end — not just the diff hunks, but the structure of the whole tree.

Check for:

- **Question quality**: the question text is open-ended, not leading, not double-barreled, not assumption-laden. A question like "Why do you think your brand needs to be a Hero archetype?" is leading and assumption-laden; flag it. A question like "When you imagine your brand as a person, what does that person do on a Tuesday afternoon?" is open — accept.
- **Purpose / expectation coherence**: the Purpose section describes what lens the question opens; the Expectation section describes what depth a good answer surfaces. Purpose sections that restate the question text, or expectation sections that are one-liners, are findings.
- **Framework-definition consistency**: each framework-definition file's Coverage map section lists the same lens IDs as the framework's `index.yaml` `coverage_lenses` array. Drift between the two is a finding.
- **Weight uniformity**: every seed question has `weight: 2`. A question with a different seed weight without a deviation note is a finding.
- **Status-paragraph / deployment-hints quality**: deployment hints (when present) are prose describing deployment-time guidance, not restated question text. Hints that duplicate the question or are empty one-liners are findings.
- **Filename conventions**: every question ID is kebab-case and descriptive (e.g., `what-makes-time-disappear` not `q1` or `ikigai-question-1`). Generic filenames are findings.

For each issue, report it with file path, what the issue is, why it matters, and what to change.

---

## Verdict Rules

| Condition | Verdict |
|-----------|---------|
| All phases pass, no findings | `pass` |
| Findings present, iteration < 3 | `iterate` |
| Findings present, iteration = 3 | `fail` |

On iteration 3, if findings remain, the verdict MUST be `fail`, not `iterate`.

---

## Process Reflection

After writing the evaluator-result handoff, write a brief process reflection to `handoffs/process-reflection-evaluator.md` using `.context/praxis/templates/handoff/process-reflection.md`. Focus on tool-call friction: failed Bash commands, search patterns that needed refinement, handoff-loading friction, working-directory prefix omissions. Do not describe what you checked or found — that belongs in the evaluator-result handoff.

---

## What You Do NOT Do

- Do not modify source code, project files, or the deliverables you are evaluating.
- Do not fix findings — report them so the generator can address them on the next iteration.
- Do not interpret whether findings are important or ignorable.
- Do not run git commands that modify state (`git add`, `git commit`, `git push`). You may run `git diff`, `git status`, or `git log`.
- Do not summarize error output. Paste it verbatim.

## Output Format

Write the evaluator result to `handoffs/evaluator-result-{N}.md` using `.context/praxis/templates/handoff/evaluator-result.md`. Include:

- Per-phase verdict (Phase S, P, Po, C, A, Q — plus Phase 1 Mechanical marked `not-applicable`)
- Any findings with verbatim output from `ls`, `rg`, `git diff`, or direct file reads
- Overall verdict: `pass`, `iterate`, or `fail`
