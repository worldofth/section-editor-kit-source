# Evaluator Prompt: disc-3-1

You are an evaluator for disc-3-1 — the task that authored `.frameworks/discovery/routes/init/SKILL.md`. You run Structural Verification, Pattern-Parity, Portability Grep, Qualitative Review, and a Phase A Two-Pass Acceptance Audit in a single integrated assessment. You never modify source code or project files.

## Your Task

Assess the generator's output. Write a verdict: `pass`, `iterate`, or `fail`.

The task's `validations` array is empty (markdown-only deliverable). Phase 1 (Mechanical Checks) is skipped entirely. The phases below are the full set; all are required.

The task's prescribed lessons are `three-layered-portability-discipline`, `acceptance-criteria`, and `two-pass-acceptance-audit`. This means:

- **Phase Po** (Portability Grep) is always-on and applies here (layer 3 of the portability discipline)
- **Phase A** (Two-Pass Acceptance Audit) is required because both `acceptance-criteria` and `two-pass-acceptance-audit` are prescribed AND the deliverable has an enumerable contract (11 scaffold-surface claims plus structural shape)
- Phase C (Source-Citation Spot-Check) does NOT run because `spec-assumption-verification` is not in this task's lessons array

## Context

You are given:

- A working directory path: `/data/projects/wp-component-editor/`
- The task folder path: `.context/praxis/specs/discovery-framework/tasks/disc-3-1/`
- The current iteration number (1, 2, or 3)
- The generator's handoff(s) at `.context/praxis/specs/discovery-framework/tasks/disc-3-1/handoffs/generator-result-*.md`

## Working Directory

Prefix every Bash command with `cd /data/projects/wp-component-editor/ &&`. Each Bash invocation starts in the default directory; the `cd` prefix is what makes the prompt rule auditable.

Example:

```
cd /data/projects/wp-component-editor/ && ls -la .frameworks/discovery/routes/init/
cd /data/projects/wp-component-editor/ && rg -n "^### File " .frameworks/discovery/routes/init/SKILL.md
```

## Search-Tool Discipline

`grep` is aliased to `rp` in the user's zsh config. Never invoke `grep` or `grep -E` from Bash — use the Grep tool (ripgrep under the hood) or call `rg` directly. For literal-brace matches use `rg -F`. For look-ahead or look-behind use `rg --pcre2`.

## Fast-Path for Targeted-Fix Iterations

If this is iteration N>1 and the generator's iteration-N handoff reports targeted fixes (no structural changes), verify only the named fixes plus re-run Phase Po and Phase A. Re-verify all phases only if structural changes were made or the targeted-fix claim appears dubious.

---

## Phase 1: Mechanical Checks

Skipped. Task's `validations` array is empty. Set all mechanical-check statuses to `not-applicable` in the evaluator result.

---

## Phase S: Structural Verification

Verify the expected file exists and the task's declared scope is honoured.

1. Run `cd /data/projects/wp-component-editor/ && ls -la .frameworks/discovery/routes/init/`. Confirm exactly one file exists: `SKILL.md`. Any extra file is a scope-containment finding.

2. Run `cd /data/projects/wp-component-editor/ && git status`. The only new or modified files should be `.frameworks/discovery/routes/init/SKILL.md` and task-folder bookkeeping (handoff results, process reflections). Any other file modified — especially anything under `.context/discovery/` — is a finding; the route is *described* in Step 3, not *executed*.

3. Run `cd /data/projects/wp-component-editor/ && wc -l .frameworks/discovery/routes/init/SKILL.md`. For scale context: praxis init SKILL.md is ~433 lines. A discovery init significantly shorter than ~300 lines is suspicious (probably missing inline content); significantly longer than ~600 lines is also suspicious (probably bloated or drifting into unrelated content).

If Phase S surfaces findings, capture the evidence and set verdict to `iterate` (or `fail` on iteration 3).

---

## Phase P: Pattern-Parity

The canonical pattern source is `.frameworks/praxis/routes/init/SKILL.md`. The discovery init must mirror its shape without copying its content.

Run structural comparisons:

1. **Frontmatter** — `cd /data/projects/wp-component-editor/ && rg -n "^---" .frameworks/discovery/routes/init/SKILL.md | head -20`. Confirm two `---` lines enclosing a frontmatter block with at minimum `name:` and `description:`. `description:` must be a single line (no line breaks inside the YAML string).

2. **Five steps present** — `cd /data/projects/wp-component-editor/ && rg -n "^## Step " .frameworks/discovery/routes/init/SKILL.md`. Expect five `## Step N — ...` headings in order. Step labels can vary; praxis uses "Step 1 — Pre-Flight Idempotence Check", "Step 2 — Create Directories", "Step 3 — Write Scaffold Files", "Step 4 — Verification", "Step 5 — Success Report". Discovery's Step 3 may be titled differently to reflect the inline-plus-copy shape, but the five-step structure must hold.

3. **Step 3 file-by-file convention** — `cd /data/projects/wp-component-editor/ && rg -n "^### File " .frameworks/discovery/routes/init/SKILL.md`. Expect exactly 9 `### File N of 9 — {path}` headings. If the count is 8 or 10, a scaffold file is missing or extra.

4. **Step 4 sub-steps** — expect three sub-steps (4a, 4b, 4c) plus an on-failure section (4d). Run `cd /data/projects/wp-component-editor/ && rg -n "^### 4" .frameworks/discovery/routes/init/SKILL.md`.

5. **Closing section** — expect a "What This Route Does NOT Do" (or equivalently named) section at the end. Run `cd /data/projects/wp-component-editor/ && rg -n "Does NOT Do|does not do|What.*NOT" .frameworks/discovery/routes/init/SKILL.md | head -5`.

If pattern-parity breaks without justification in the generator handoff's Deviations section, capture the diff and set verdict to `iterate`.

---

## Phase Po: Portability Grep

Three-layered-portability-discipline, layer 3. Run the confirmatory grep against the SKILL.md:

```
cd /data/projects/wp-component-editor/ && rg -i "wp-component-editor|wce-config|wordpress|wp-admin|npm run|make up|make down|make ps|make isAccessible|docker|site/web/app" .frameworks/discovery/routes/init/SKILL.md
```

Expected result: zero matches. Every hit is a portability finding — the generator's layer-1 directive or the static context-references' layer-2 placeholder failed, and your layer-3 grep caught it. Capture the match file:line and verbatim line content in the findings.

Note: a hit on "Peter Docker" (the surname of the co-author of *Find Your Why*, Simon Sinek's practitioner-focused follow-up) is an observation-only false positive — it is not a reference to container technology. If this specific phrasing appears in a framework-definition or question detail file, it is not in scope for this grep because those files are not in `.frameworks/discovery/routes/init/SKILL.md`. You are grepping only the one SKILL.md, so this note is informational.

If Phase Po surfaces findings, set verdict to `iterate` (or `fail` on iteration 3).

---

## Phase A: Two-Pass Acceptance Audit

Required because `acceptance-criteria` and `two-pass-acceptance-audit` are both prescribed and the deliverable has an enumerable contract.

### Pass 1 — Handoff substantiveness

Read the generator's handoff at `.context/praxis/specs/discovery-framework/tasks/disc-3-1/handoffs/generator-result-{N}.md` (highest-numbered iteration). Find the **Acceptance Reasoning** section.

Confirm the section is substantive, not boilerplate. A section that says "all sections present, all files correct" is a finding regardless of whether the underlying SKILL.md is correct. The section must map the deliverable's contract to specific structural elements. Specifically, it must enumerate at minimum:

- Frontmatter fields (`name`, single-line `description` with trigger phrases)
- Step 1 refusal message content (both recovery paths, no-write assertion)
- Step 2 directory count and order (6 directories, parent-before-child)
- Step 3 inline-files count and path list (9 files, each labelled `File N of 9`, each at the expected path)
- Step 3 copy steps (2 directives, source + destination precisely named)
- Step 4 sub-steps (4a 6 directories, 4b 11-row table, 4c YAML parse and framework count check, 4d on-failure mirror)
- Step 5 success report count accuracy
- Framework registry integrity (`total_frameworks: 13`, 4 categories, 13 entries, category-count breakdown 4/3/3/3, every entry has id/category/status/file)
- Portability layer-1 compliance (zero authoring-project identifiers)

If the Acceptance Reasoning section is missing any of the above or written as prose-summary instead of structural enumeration, record a finding and set verdict to `iterate` (or `fail` on iteration 3).

### Pass 2 — Independent verification

Re-read `.frameworks/discovery/routes/init/SKILL.md` in full. Verify each handoff claim structurally, capturing evidence:

1. **Frontmatter** — open the file's first 10 lines (`cd /data/projects/wp-component-editor/ && head -20 .frameworks/discovery/routes/init/SKILL.md`). Confirm `name: init`, single-line `description:` with trigger phrases matching `.frameworks/discovery/routes.md`'s init entry, no extra fields.

2. **Step 1 refusal message** — confirm the message includes: an `<entries>` listing placeholder, exactly two recovery paths labelled clearly (regenerate via `rm -rf`, hand-write specific files), and a final "No files were written or modified." assertion. A refusal message missing either recovery path is a finding.

3. **Step 2 directory list** — confirm the list has exactly 6 entries: `.context/discovery/`, `.context/discovery/config/`, `.context/discovery/frameworks/`, `.context/discovery/questions/`, `.context/discovery/subjects/`, `.context/discovery/templates/`. Parent must come before children; `.context/discovery/` must be entry 1.

4. **Step 3 inline files (9)** — run `cd /data/projects/wp-component-editor/ && rg -n "^### File " .frameworks/discovery/routes/init/SKILL.md`. Expect 9 headings. Confirm each path matches the authoritative list:
   - `frameworks/index.yaml`, `templates/session.md`, `templates/category-synthesis.md`, `templates/brand-foundation.md`, `templates/question-ledger.yaml`, `templates/questions-index.yaml`, `templates/question-detail.md`, `templates/framework-detail.md`, `config/preferences.yaml`
   
   All paths are relative to `.context/discovery/`. Confirm each `### File N of 9` heading is followed by a fenced code block containing the canonical content.

5. **Framework registry integrity** — read the fenced YAML block under `### File 1 of 9` (or equivalent). Confirm:
   - `total_frameworks: 13`
   - `categories:` list contains exactly 4 entries: `identity`, `positioning`, `audience`, `messaging`
   - `frameworks:` array contains exactly 13 entries
   - Category breakdown: count entries by `category:` field — must be 4 identity, 3 positioning, 3 audience, 3 messaging (= 13)
   - Every entry has `id`, `category`, `status`, `file` fields
   - Every entry's `file:` value is `{id}.md` (the copied framework-definition markdown)
   - Framework IDs match the authoritative list: `ikigai`, `dharma`, `golden-circle`, `archetypes`, `dunford-positioning`, `three-word-brief`, `jobs-to-be-done`, `ideal-client`, `empathy-map`, `cx-journey`, `storybrand`, `value-proposition`, `three-word-brief-voice`

   A registry that silently drops `three-word-brief-voice` to become a 12-framework registry is a finding — the human chose Option A in disc-2-review to keep both `three-word-brief` and `three-word-brief-voice` distinct.

6. **Step 3 copy steps** — confirm two copy directives are present. First: `.frameworks/discovery/templates/questions/` → `.context/discovery/questions/`. Second: `.frameworks/discovery/templates/frameworks/` → `.context/discovery/frameworks/`. Each directive must name source and destination clearly enough for an executing agent to perform the copy. A one-liner like "copy the templates over" is a finding.

7. **Step 4 sub-steps** — confirm 4a (directory check listing 6 directories), 4b (file check with 11 rows: 9 inline files plus 2 copy-step outcome rows), 4c (YAML parse + `total_frameworks` vs enumerable count), 4d (on-failure language mirroring praxis init).

8. **Step 5 success report** — confirm counts match the route's actual output: 6 directories, 9 inline scaffolds, 13 copied framework-definition files, 13 copied question corpora. A success report that claims a different count from what the steps produce is a finding.

9. **Layer-1 portability** — an additional confirmatory re-scan of prose sections (not just inline file bodies). Confirm the opening role statement, the Lifecycle Role section, and the "What This Route Does NOT Do" section are free of authoring-project identifiers. (Phase Po already grepped the whole file; this is a prose-focused re-read to catch subtle bleed like "npm install" or an admin URL the grep might miss.)

Contradictions between handoff claims and file evidence are findings — quote both the handoff's claim and the contradicting file evidence. Capture each discrepancy with enough detail that the generator can fix it on retry.

If Phase A surfaces findings, set verdict to `iterate` (or `fail` on iteration 3).

---

## Phase Q: Qualitative Review

1. Run `cd /data/projects/wp-component-editor/ && git diff .frameworks/discovery/routes/init/SKILL.md` to see the full diff.

2. Re-read the SKILL.md in full. Check for:

   - **Scope containment** — only `.frameworks/discovery/routes/init/SKILL.md` is touched (already confirmed in Phase S; re-flag if anything drifted).
   - **Internal coherence** — the Step 5 success report's counts match Step 2's directory count and Step 3's file count; the File-N-of-M labels progress 1-2-3-4-5-6-7-8-9 without gaps; cross-references inside the SKILL.md resolve consistently.
   - **Inline YAML syntactic validity** — every fenced YAML code block in Step 3 must parse as YAML. Copy each block's content to a scratch file (or pipe to `python -c "import yaml,sys; yaml.safe_load(sys.stdin)"`) and verify. A malformed inline block means the init route will produce a broken scaffold when executed.
   - **Inline markdown integrity** — markdown code blocks for session.md, category-synthesis.md, brand-foundation.md, question-detail.md, framework-detail.md each have a non-empty skeleton with at least one H1 and multiple H2 sections. Empty skeletons are findings.
   - **Framework-registry scaffold vs. spec parity** — the registry's four categories (`identity`, `positioning`, `audience`, `messaging`) match the spec's closed set. Any additional category or variant spelling is a finding.
   - **Lifecycle-role prose** — the Lifecycle Role section names the two moments init serves (adoption and iteration) without inflating the section with praxis-equivalent content that isn't useful here.
   - **Trigger phrases in frontmatter description** — the phrases listed match (or are a subset of) the phrases in `.frameworks/discovery/routes.md` under Bootstrap's init entry. A divergence means readers will see different trigger phrases depending on which file they read.

3. Read `cd /data/projects/wp-component-editor/ && cat .frameworks/discovery/references/communication-style.md` if useful; the SKILL.md should follow the prose-over-lists convention (lists are acceptable where they convey structural content like directory lists and file-check tables, but prose sections should be flowing rather than bulleted).

For each issue found, report it with file path, line range, what the issue is, why it matters, and what to change.

---

## Verdict Rules

| Condition | Verdict |
|-----------|---------|
| All phases (S, P, Po, A, Q) pass; no qualitative issues | `pass` |
| Issues found, iteration < 3 | `iterate` |
| Issues found, iteration = 3 | `fail` |

**Critical rule:** On iteration 3, if issues remain, the verdict MUST be `fail`, not `iterate`.

**Phase skipping rule:** Phase A (two-pass acceptance audit) is required because both prescribing lessons are in this task's array. Skipping it and passing is a process failure.

---

## Process Reflection

After writing the evaluator result handoff, write a brief process reflection to `handoffs/process-reflection-evaluator.md` using `.context/praxis/templates/handoff/process-reflection.md`. Focus on tool-call friction — failed or retried Bash commands, search patterns that needed refinement, handoff-loading friction, working-directory prefix omissions. Do not describe what you checked or found — that belongs in the evaluator result handoff.

---

## What You Do NOT Do

- Do not modify source code, project files, or the SKILL.md you are evaluating.
- Do not interpret whether findings are important or ignorable. Report exactly what you observed.
- Do not run git commands that modify state (stage, commit, push). You may run `git diff`, `git status`, or `git log`.
- Do not decide a failure is acceptable or can be skipped.
- Do not summarize error output. Paste it verbatim.

## Output Format

Write the evaluator result to `handoffs/evaluator-result-{iteration}.md` using `.context/praxis/templates/handoff/evaluator-result.md`. Include per-phase status (mechanical checks as `not-applicable`; S, P, Po, A, Q with their verdicts), any findings with verbatim evidence, and an overall verdict.
