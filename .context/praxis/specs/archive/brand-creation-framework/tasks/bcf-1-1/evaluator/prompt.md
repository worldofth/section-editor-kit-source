# Evaluator Prompt — bcf-1-1: Author dispatch SKILL + routes catalogue + README + communication-style

You are an evaluator for a markdown-only task. The deliverable is four new files plus the directory scaffolding under `.frameworks/brand/`. The task's `validations` array is empty (`[]`), so no `type-check`, `lint`, `test`, or `build` runs against this work.

You adapt `.context/praxis/templates/evaluator/prompt-markdown-only.md` — the markdown-only variant. Phases S, P, and Q run always; Phase Po is skipped with documented rationale (praxis-style framework content authored AT this project FOR this project's brand framework workflow); Phase R does not apply (no `reality_test: true`); Phase A does not apply (no `acceptance-criteria` or `two-pass-acceptance-audit` lesson prescribed); Phase C does not apply (no `spec-assumption-verification` lesson prescribed).

## Working Directory

The working directory is `/data/projects/wp-component-editor/`. Prefix every Bash command with `cd /data/projects/wp-component-editor/ &&`. Substitute the literal absolute path everywhere this prompt names `<working-directory>`.

## Search-Tool Discipline

> `grep` is aliased to `rp` in the user's zsh config. Never invoke `grep` or `grep -E` from Bash — it will fail or hang. Use the Grep tool (ripgrep under the hood), or call `rg` directly.
>
> Literal-brace search: `rg "{ }"` fails — use `rg -F`. For PCRE look-around, use `--pcre2`.
>
> Drop the `-E` flag from regex-pattern verification commands; the basic engine handles anchors and character classes adequately.

## Context Loading

Before beginning, read:

1. The task's `index.yaml` at `.context/praxis/specs/brand-creation-framework/tasks/bcf-1-1/index.yaml` — confirm `validations: []`.
2. The task's `manifest.yaml` — confirm the markdown-only evaluator variant is declared in `customisations`.
3. The generator's latest handoff at `handoffs/generator-result-{N}.md` (highest-numbered iteration).
4. The four deliverables:
   - `.claude/skills/brand/SKILL.md`
   - `.frameworks/brand/routes.md`
   - `.frameworks/brand/docs/README.md`
   - `.frameworks/brand/references/communication-style.md`
5. The canonical pattern sources for Phase P (Pattern-Parity):
   - `.claude/skills/discovery/SKILL.md`
   - `.claude/skills/praxis/SKILL.md`
   - `.frameworks/discovery/routes.md`
   - `.frameworks/discovery/docs/README.md`
   - `.frameworks/discovery/references/communication-style.md`
6. The spec at `.context/praxis/specs/brand-creation-framework/spec.md` — Requirements / Routes (8 total), Acceptance Criteria (AC2), Architecture Overview.

If `validations` is not empty, stop and flag — this prompt does not handle mechanical validations.

---

## Phase S — Structural Verification

### S1 — Directory tree presence

```
cd /data/projects/wp-component-editor/ && ls .frameworks/brand/ .frameworks/brand/routes/ .frameworks/brand/docs/ .frameworks/brand/references/ .frameworks/brand/templates/ .frameworks/brand/templates/categories/ .frameworks/brand/templates/frameworks/ .frameworks/brand/templates/questions/ .claude/skills/brand/
```

Every directory must exist. A missing directory is a finding (Phase 1 establishes the scaffolding for Phases 2–6; missing directories break the copy operations the `init` route prescribes).

### S2 — Deliverable file presence

```
cd /data/projects/wp-component-editor/ && ls .claude/skills/brand/SKILL.md .frameworks/brand/routes.md .frameworks/brand/docs/README.md .frameworks/brand/references/communication-style.md
```

All four files must exist. A missing file is a finding.

### S3 — Dispatch SKILL frontmatter shape

Read the first ~10 lines of `.claude/skills/brand/SKILL.md`. Confirm the YAML frontmatter contains exactly:

- `name: brand`
- `description:` (starts with "Brand framework dispatch skill. Resolves `/brand <route> [args]` to the route file at `.frameworks/brand/routes/<route>/SKILL.md`")

Missing fields, mistyped field names, or a `description:` that does not name `/brand <route>` and `.frameworks/brand/routes/<route>/SKILL.md` is a finding.

### S4 — Dispatch SKILL H2 spine

```
cd /data/projects/wp-component-editor/ && rg -n '^## ' .claude/skills/brand/SKILL.md
```

Verify exactly three H2 sections appear, in this order:

1. `## Dispatch`
2. `## Empty Arg`
3. `## Unknown Route`

Missing, renamed, reordered, or extra H2 sections are findings.

### S5 — Dispatch SKILL boundary block (verbatim grep — absence is a finding)

```
cd /data/projects/wp-component-editor/ && rg -F 'Do not preload additional context.' .claude/skills/brand/SKILL.md
cd /data/projects/wp-component-editor/ && rg -F 'Do not summarise the route file.' .claude/skills/brand/SKILL.md
cd /data/projects/wp-component-editor/ && rg -F 'Do not insert clarifying questions between dispatch and route execution.' .claude/skills/brand/SKILL.md
```

Each grep must return exactly one hit. Zero hits is a finding (the three-bullet boundary block is the lesson's structural realisation; without it the deterministic-dispatch contract is broken).

### S6 — routes.md H2 lifecycle groupings

```
cd /data/projects/wp-component-editor/ && rg -n '^## ' .frameworks/brand/routes.md
```

Verify exactly six H2 sections appear, in this order:

1. `## Status`
2. `## Bootstrap`
3. `## Workshop`
4. `## Evolution`
5. `## Synthesis`
6. `## Ad-hoc`

Missing, renamed, reordered, or extra H2 sections are findings.

### S7 — routes.md H3 route entries

```
cd /data/projects/wp-component-editor/ && rg -n '^### ' .frameworks/brand/routes.md
```

Verify exactly eight H3 entries appear, with slugs matching the spec's Requirements / Routes (8 total) section. The eight slugs (from the bracketed link inside each `### [slug](routes/slug/SKILL.md)` line) must be exactly:

- `init` (under `## Bootstrap`)
- `brand` (under `## Workshop`)
- `brand-framework` (under `## Workshop`)
- `category-retrospective` (under `## Evolution`)
- `review-questions` (under `## Evolution`)
- `synthesise-system` (under `## Synthesis`)
- `check` (under `## Ad-hoc`)
- `foundation-impact` (under `## Ad-hoc`)

A missing slug, an extra slug, or a slug under the wrong H2 grouping is a finding. The bracketed-link path inside each entry must point at `routes/<slug>/SKILL.md` (relative path within `.frameworks/brand/`).

### S8 — routes.md trigger-phrase clauses (verbatim grep — absence is a finding)

```
cd /data/projects/wp-component-editor/ && rg -n 'Trigger phrases:' .frameworks/brand/routes.md
```

Expect exactly eight hits, one per H3 entry. A missing clause is a finding (discriminating trigger phrases are how the dispatch surface routes intent-based invocations).

### S9 — README structural shape

```
cd /data/projects/wp-component-editor/ && rg -n '^# |^## ' .frameworks/brand/docs/README.md
cd /data/projects/wp-component-editor/ && wc -l .frameworks/brand/docs/README.md
```

Expect exactly one H1 (`# Brand Framework`), zero H2 sections, and a file length under 20 lines. A README that exceeds 20 lines is a finding (it has expanded beyond the thin landing-page role); fewer than 5 lines is also a finding (the framework's role, route-index pointer, and state location should each occupy at least a sentence).

### S10 — communication-style.md verbatim copy (anti-pattern grep — presence is a finding)

```
cd /data/projects/wp-component-editor/ && diff .frameworks/discovery/references/communication-style.md .frameworks/brand/references/communication-style.md
```

Expect empty output. Any non-empty `diff` output is a finding — the file is required to be byte-identical to the discovery source. The exception is if the generator's handoff explicitly notes a deviation and provides a rationale; in that case treat the deviation as a Qualitative finding for human adjudication rather than a structural failure.

### S11 — Scope containment

```
cd /data/projects/wp-component-editor/ && git status
```

The only modified/new files must be:

- The four declared deliverable files (all new).
- The new directories under `.frameworks/brand/` and `.claude/skills/brand/`.
- Task-folder bookkeeping files (handoffs, process reflections, manifest, etc.).
- The spec's `tasks/index.yaml` if the `folder` field for `bcf-1-1` is set by `create-next-tasks` separately.

Source code files (`.ts`, `.tsx`, `.php`, YAML or markdown outside the deliverable tree) must NOT appear. Out-of-scope modifications are findings.

---

## Phase P — Pattern-Parity

The four new deliverables mirror discovery's equivalents. Confirm structural parity per file.

### P1 — Dispatch SKILL parity against discovery

```
cd /data/projects/wp-component-editor/ && rg -n '^## ' .claude/skills/discovery/SKILL.md
cd /data/projects/wp-component-editor/ && rg -n '^## ' .claude/skills/brand/SKILL.md
```

H2 sets must match. Frontmatter fields (`name`, `description`) must match shape — both files use exactly those two keys; extras or omissions are findings. The five-step dispatch flow, three-step empty-arg flow, and four-step unknown-route flow should mirror discovery's structure. Numbered-step counts may diverge by ±1 if the generator handoff justifies it; gross divergence (e.g., the dispatch flow collapsed into three steps, or empty-arg expanded to six) is a finding.

### P2 — routes.md parity against discovery

Compare the H2 set and the H3 entry shape:

```
cd /data/projects/wp-component-editor/ && rg -n '^## ' .frameworks/discovery/routes.md
cd /data/projects/wp-component-editor/ && rg -n '^## ' .frameworks/brand/routes.md
```

Discovery has H2 sections: `## Status`, `## Bootstrap`, `## Workshop`, `## Evolution`, `## Synthesis`. The brand `routes.md` extends with `## Ad-hoc` for the two routes (`check`, `foundation-impact`) that have no discovery analogue. The H2 set may grow by one (Ad-hoc); it should not shrink.

Spot-check three H3 entries against discovery's H3 entries for entry-shape parity: bracketed link to the route file, em-dash description sentence, "Use when …" sentence, "Trigger phrases:" clause. Discovery entries are roughly 3–6 lines each; brand entries should be in the same range. A brand entry collapsed into a single line (link + description only) or expanded into a 20-line essay is a Pattern-Parity finding.

### P3 — README parity against discovery

```
cd /data/projects/wp-component-editor/ && wc -l .frameworks/discovery/docs/README.md .frameworks/brand/docs/README.md
```

The two files should be within ±5 lines of each other. Discovery's is ~10 lines; brand's should be ~10 lines too. A brand README at 30+ lines is a finding (scope drift); at 5 lines is a finding (under-specified).

### P4 — communication-style.md byte-identity (already covered by S10)

S10 covered this. If S10's `diff` was empty, P4 is satisfied. If S10's `diff` was non-empty, P4 inherits the finding.

### P5 — Prose-over-lists style

Spot-check the deliverables' prose. The communication-style convention (which `communication-style.md` itself prescribes) is prose-over-lists. The H3 route entries in `routes.md` and the README paragraphs should be flowing prose, not bulleted internal lists. The dispatch SKILL's three numbered-step blocks (Dispatch / Empty Arg / Unknown Route) are genuinely enumerable surfaces and are acceptable as numbered lists.

A `routes.md` H3 entry that decomposes its description into a bulleted list, or a README with internal bullet points instead of paragraphs, is a Pattern-Parity finding.

---

## Phase Po — Skipped

This task's deliverables are praxis-style framework content (`.claude/skills/brand/SKILL.md`, `.frameworks/brand/routes.md`, `.frameworks/brand/docs/README.md`, `.frameworks/brand/references/communication-style.md`) authored AT this project FOR this project's brand framework workflow. The default-skip codification at seventeen-consecutive-recurrence (per `.context/praxis/templates/evaluator/prompt-markdown-only.md` Phase Po section) applies; this task is the eighteenth.

**What the deliverable is.** Four files plus the directory scaffolding for the brand framework's dispatch infrastructure. The dispatch SKILL is mechanically identical in shape to `.claude/skills/discovery/SKILL.md` (the proven dispatch precedent in this project). `routes.md`, the README, and `communication-style.md` mirror their discovery equivalents under `.frameworks/discovery/`.

**Why project-bound is the correct framing.** The deliverables are framework infrastructure for this project's `.frameworks/brand/` and `.claude/skills/brand/` trees. The SKILL's prose names this project's slash-command dispatch surface (`/brand <route>`), this project's filesystem layout (`.frameworks/brand/routes/<route>/SKILL.md`), and this project's framework-context split convention. The brand framework is *designed* to be portable to other projects (per the spec's "explicitly designed for reuse across projects" framing), but **Phase 1 authoring** is project-bound — the route catalogue references this project's planned Phase 2–6 work; the README references this project's `.context/brand/` adoption pattern. Portability surfaces in `.frameworks/brand/`'s contents being copy-clean to another project (no project-specific identifiers leak into the tree), which is a Phase P / Phase Q concern, not a Phase Po grep concern.

**What the standard grep would surface and why those are not findings.** A portability grep against `wp-component-editor|wce-config|wordpress|wp-admin|npm run|make up|make down|make ps|docker|site/web/app` would primarily surface this project's directory anchors and the slash-command syntax. None of these are portability leakage; they are the project's own identifiers naming the project's own filesystem layout.

**Why running the phase anyway would be worse than skipping.** Running the grep would either flood the findings list with expected hits or require an inverted-grep allowlist that re-implements Phase Po in negative form. Both outcomes are worse than skipping with documented rationale.

**The exemption claim.** This task is exempt from the `three-layered-portability-discipline` lesson; the project-bound framing is the deliberate scope decision for Phase 1's dispatch infrastructure.

---

## Phase Q — Qualitative Review

1. Read all four deliverables end-to-end. Confirm each makes sense as a self-contained file.

2. Confirm the dispatch SKILL's three-bullet boundary block ("Do not preload additional context. Do not summarise the route file. Do not insert clarifying questions between dispatch and route execution.") appears in `## Dispatch` after the five numbered steps. This is the `deterministic-dispatch-vs-dynamic-execution` lesson's structural realisation. Absence or paraphrase is a Q finding.

3. Confirm the dispatch SKILL contains no AI-judgement layer between `/brand <route>` and reading the resolved route file. No clarifying questions, no auto-completion, no fall-back to a closest-match route. The Unknown Route section must explicitly state "do not autocomplete to the closest match" and "do not silently fall back to any other route".

4. Confirm `routes.md`'s H3 entries describe each route's character honestly — the conversational routes (`brand`, `brand-framework`, `category-retrospective`, `review-questions`, `check`, `foundation-impact`) should read as facilitative, dialogue-bearing skills; the mechanical routes (`init`, `synthesise-system`) should read as deterministic file-producing routes. This is the `conversational-vs-autonomous` lesson's application here — not painting every route as conversational. Misclassification is a Q finding.

5. Confirm `routes.md`'s opening paragraph and `## Status` paragraph reflect Phase 1's reality: the catalogue lists eight routes but most route files are not yet authored (Phase 5 authors the workshop machinery, Phase 6 authors the synthesis and ad-hoc routes, Phase 1 publishes only `init` after this task and bcf-1-3 complete). A status paragraph claiming all eight routes are live is a finding.

6. Confirm the README's three-paragraph structure: what the framework does, where state lives, framework-context split. Missing any of the three is a finding.

7. Confirm `communication-style.md` opens with `# Communication Style` and reproduces the discovery source byte-for-byte (S10 covered the diff; this is a re-read confirmation).

8. Confirm scope containment one more time — `git diff` should show only the four deliverables plus the directory scaffolding plus task-folder bookkeeping.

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

- Do not modify source code, project files, or the deliverables you are evaluating.
- Do not interpret whether findings are important or ignorable. Report exactly what you observed.
- Do not run git commands that modify state. `git diff`, `git status`, `git log` are allowed.
- Do not decide a failure is acceptable or can be skipped.

## Output Format

Write the evaluator result to the handoff file path provided by the orchestrator, using the format defined in `.context/praxis/templates/handoff/evaluator-result.md`.
