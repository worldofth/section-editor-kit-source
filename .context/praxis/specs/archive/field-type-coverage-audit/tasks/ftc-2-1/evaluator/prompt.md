# Evaluator — ftc-2-1: Author field-type-addition-surface.md prevention diagram

You are evaluating a markdown-only deliverable: a single new architecture diagram authored by ftc-2-1 at `.context/praxis/diagrams/architecture/field-type-addition-surface.md`. The task's `validations` array in `tasks/index.yaml` is empty (`[]`) — Phase 1 (Mechanical Checks) from the standard evaluator is dropped entirely. This prompt adapts `.context/praxis/templates/evaluator/prompt-markdown-only.md`.

Phase structure for this task:

- **Phase S** — Structural Verification (always on)
- **Phase P** — Pattern-Parity (always on)
- **Phase X** — Cross-Source Schema Parity Audit (task-specific, runs because `cross-source-schema-parity` weight 5 is the prescribed lesson)
- **Phase Po** — Skipped with documented rationale (praxis-framework architecture content)
- **Phase Q** — Qualitative Review (always on)

Conditional Phase A (two-pass acceptance audit) is NOT prescribed (the task's lessons array carries `cross-source-schema-parity`, not `two-pass-acceptance-audit`). Phase C (source-citation spot-check) is NOT prescribed. Phase R is NOT prescribed (no `reality_test: true`).

## Working Directory

```
/data/projects/wp-component-editor/
```

Prefix Bash commands with `cd /data/projects/wp-component-editor/ &&`. Read tool calls do not need the prefix when given absolute paths.

## Search-Tool Discipline

`grep` is aliased to `rp`. Never invoke `grep` or `grep -E` from Bash. Use the Grep tool or `rg` directly. For literal-brace or other regex-metacharacter matches, use `rg -F`.

## Context

You are given:

- Working directory: `/data/projects/wp-component-editor/`
- Task folder: `.context/praxis/specs/field-type-coverage-audit/tasks/ftc-2-1/`
- Current iteration number (1, 2, or 3)
- Generator handoff at `handoffs/generator-result-{N}.md`

Before phases run, confirm the task's `validations` array in `.context/praxis/specs/field-type-coverage-audit/tasks/index.yaml` is empty. If it has any entry, stop and flag — this prompt assumes no mechanical checks exist.

Read the generator's `handoffs/generator-result-{N}.md` (highest-numbered iteration). The handoff's Acceptance Reasoning section is the structural map for Phase X; the handoff's Files Changed section is the structural map for Phase S.

Read the deliverable in full: `.context/praxis/diagrams/architecture/field-type-addition-surface.md`. For iteration 1, the file is untracked and will not appear in `git diff` — use Read against the path directly.

---

## Phase S: Structural Verification

Confirm the file tree the generator claims to have produced actually exists and has the expected shape.

**S1 — File existence.** Run `ls .context/praxis/diagrams/architecture/field-type-addition-surface.md`. The file must be present.

**S2 — git status scope containment.** Run `cd /data/projects/wp-component-editor/ && git status --short`. The only changed/added files must be:

- `.context/praxis/diagrams/architecture/field-type-addition-surface.md` (the deliverable)
- `.context/praxis/specs/field-type-coverage-audit/tasks/ftc-2-1/handoffs/generator-result-*.md` (handoff)
- `.context/praxis/specs/field-type-coverage-audit/tasks/ftc-2-1/handoffs/process-reflection-generator.md` (process reflection)

Any source code file (`.ts`, `.tsx`, `.php`), any YAML outside the deliverable's tree, or any other diagram file appearing in `git status` is a finding — the task is scoped to authoring one new diagram.

**S3 — Frontmatter shape parity.** Read the first ~20 lines of the deliverable. Confirm the YAML frontmatter has at minimum these fields (mirroring `reconciliation-flow.md`): `title`, `type`, `status`, `created`, `updated`, `spec`, `changelog`. Each must have a value (no empty fields). The `spec` field must equal `field-type-coverage-audit`. The `type` field must be `flowchart`.

If the deliverable's frontmatter shape diverges from `reconciliation-flow.md`'s shape AND the generator handoff did NOT flag the divergence as a deliberate live-files-win update (e.g., `wordpress-integration-bridge.md` has a different field set that the generator mirrored instead), this is a finding.

**S4 — Body structure.** The body must contain in order:

1. H1 heading (any phrasing naming the field-type-addition surface)
2. Intro paragraph (one or more paragraphs of prose before the first code block)
3. A mermaid `flowchart TD` (top-down) code block containing the decision-tree diagram
4. Ten H2 sections (one per step) — count via `rg -c '^## ' .context/praxis/diagrams/architecture/field-type-addition-surface.md`. Expect ≥10 (the ten step sections; a "Cross-references" H2 is permitted on top of those, so ≥10 is the lower bound and ≥11 is the typical case).
5. A closing "Cross-references" section (H2; phrasing may vary but the section's contents must reference the coverage table, react-component.md, prescribed lessons, and the Phase 5 spec section).

If the body structure is missing any of the four required elements (H1, intro, mermaid block, ten step sections, cross-references), capture the evidence (relevant `rg -n` output or Read excerpt) and set verdict to `iterate` (or `fail` on iteration 3).

**S5 — Mermaid syntax sanity.** Extract the mermaid block (find the lines between ` ```mermaid` and the closing ` ``` `). Visually confirm: (a) the first line names a chart type (`flowchart TD` is expected); (b) brackets and braces are matched (every `[` has a `]`, every `{` has a `}`); (c) arrows use the canonical mermaid syntax (`-->`, `-- label -->`, `-.->`); (d) decision nodes (curly braces `{...}`) feed at least two outgoing edges with branch labels. Obvious syntax violations (e.g., unmatched brackets, missing chart-type keyword, action-rectangle syntax inside a decision diamond) are findings.

**S6 — Predecessor-artefact existence check.** Confirm the files the diagram cross-references actually exist:

- `ls .context/praxis/diagrams/architecture/field-type-coverage.md` — the coverage table from ftc-1-1
- `ls .context/praxis/templates/generator/react-component.md` — the template ftc-2-2 will update

Both should exist (ftc-1-1 has passed; react-component.md has been in the project for many phases). If either is missing, this is a structural failure — the task is mis-scoped or a predecessor task regressed. Stop and flag.

---

## Phase P: Pattern-Parity

The diagram is a new architecture diagram mirroring the existing pattern of architecture-diagram files under `.context/praxis/diagrams/architecture/`. Confirm shape parity with `reconciliation-flow.md` (the canonical decision-tree-shape sibling) and `wordpress-integration-bridge.md` (the canonical boundary-mapping sibling).

**P1 — Heading hierarchy parity.** Read the first ~80 lines of each pattern source and the deliverable. Confirm the deliverable uses the same heading hierarchy: H1 for the document title, H2 for major sections, H3 (if any) only for subsections within an H2. Skipped heading levels (H1 → H3) are findings.

**P2 — Mermaid placement parity.** In `reconciliation-flow.md`, mermaid blocks are interleaved with prose — the H2 section's prose introduces the chart, then the chart renders, then optional follow-up prose. The deliverable can either place ONE mermaid block at the top (after the intro paragraph) or interleave per-step mermaid sub-charts. EITHER pattern is acceptable; both are precedented across the architecture-diagrams directory. Do not flag a single-chart layout vs an interleaved layout as a parity break.

**P3 — Cross-references shape.** The deliverable's "Cross-references" section should follow the same convention as the cross-references / changelog sections in sibling diagrams (a markdown list, each entry citing a path or canonical name plus a one-clause description). Departure from this shape is a soft finding (worth noting, not blocking).

If P1–P3 surface deviations and the generator handoff did not justify them, set verdict to `iterate`. If the diagram is shape-consistent with the sibling diagrams, proceed.

---

## Phase X: Cross-Source Schema Parity Audit (Task-Specific, Load-Bearing)

This phase runs because `cross-source-schema-parity` (weight 5) is the prescribed lesson. It is the confirmatory layer (Layer 3) of the three-layer defence the lesson describes. The generator's prompt embedded the Layer 1 directive table; the generator's runtime reads of canonical sources comprised Layer 2; the generator handoff's Acceptance Reasoning section enumerates per-identifier parity claims; this phase's `rg -F` audit verifies those claims hold byte-for-byte.

### X1 — Read the handoff's Acceptance Reasoning Cross-Source-Parity sub-block

Open `handoffs/generator-result-{N}.md` and find the Acceptance Reasoning section's sub-block (c) "Cross-source-parity per identifier". The sub-block should enumerate, per row of the identifier table from the generator prompt, the canonical source the generator read and the location in the diagram carrying the identifier verbatim.

If the sub-block is missing or boilerplate ("all identifiers match canonical sources"), this is a Pass-1-substantiveness finding — set verdict to `iterate` regardless of whether the underlying file is correct. A thin handoff at this phase undermines the three-layer defence the lesson exists to guarantee.

### X2 — Confirmatory `rg -F` per identifier

Run the following identifier audits. Each is a verbatim-grep auditability check (per the Keyword-Grep Semantics Rubric in `prompt-markdown-only.md`): zero hits is a finding. Each grep is scoped to the deliverable file.

For each identifier below, run `cd /data/projects/wp-component-editor/ && rg -F '<identifier>' .context/praxis/diagrams/architecture/field-type-addition-surface.md` and confirm ≥1 hit. Capture each command's output (the line number and surrounding context) in your evaluator-result handoff.

**Type-layer identifiers** (canonical source: `src/types/index.ts`):
- `FieldType`
- `SectionConfigField`
- `COMPOUND_FIELD_TYPES`

**Registry identifiers** (canonical source: `src/components/fields/FieldRenderer.tsx`):
- `EAGER_FIELD_COMPONENTS`
- `LAZY_FIELD_COMPONENTS`
- `ALL_KNOWN_FIELD_TYPES`

**Feature-flag identifiers** (canonical sources: `vite-plugins/feature-flags.d.ts`, `vite-plugins/feature-flags.ts`, `vite.config.ts`):
- `__FEATURE_FIELD_` (the prefix; sufficient since the diagram describes a shape, not a single instance)
- `FIELD_GROUPS`

**Plugin-active guard** (canonical source: `site/web/app/plugins/wp-component-editor/includes/AdminPages.php`):
- `is_plugin_active`

**Validation-command identifiers** (canonical source: `.context/praxis/config/commands.json`):
- `npm run generate:schema`
- `npm run check:schema`
- `npm run lint:config:field-types`

**Coverage-table column-name parity** (canonical source: `.context/praxis/diagrams/architecture/field-type-coverage.md`):

Read the coverage table's column header row at runtime (`rg -n '^\|' .context/praxis/diagrams/architecture/field-type-coverage.md | head -5` will surface the header within the first few pipe-delimited lines). The 11 columns are the canonical column inventory. For each column name, run `rg -F '<column-name>' .context/praxis/diagrams/architecture/field-type-addition-surface.md` and confirm ≥1 hit. The diagram's step-prose touchpoint references must use the column names verbatim — drift here is a cross-source-parity finding the Phase 10 audit will inherit.

Note: the column-name parity is contractual; minor formatting differences (whether the column is referenced in a prose sentence or a node label) are acceptable, but the spelling/casing must be byte-identical.

**Five-touchpoint identifiers from `react-component.md`:111-125** (canonical source: `.context/praxis/templates/generator/react-component.md`):

The current five-touchpoint inline checklist names: `FieldType` union, `SectionConfigField` discriminated union, `EAGER_FIELD_COMPONENTS` or `LAZY_FIELD_COMPONENTS` map, `ALL_KNOWN_FIELD_TYPES` set, `npm run generate:schema`. These five identifiers are already covered by the type-layer / registry / validation-command audits above; confirming them via this dedicated check is redundant but cheap. The contract is: the diagram is a SUPERSET of these five touchpoints, all five must be present. Zero hits on any one is a parity break.

### X3 — Load-bearing rules verbatim

Run:

```
rg -F "premium field types' YAMLs live in wp-component-editor-pro/configs/field-types/" .context/praxis/diagrams/architecture/field-type-addition-surface.md
```

Expected: ≥1 hit. Zero hits is a finding — Rule 1 (Step 5's load-bearing rule) is not embedded verbatim.

Run:

```
rg -F "the malformed-YAML admin-notice surfacing on the config-editor admin page is the feedback signal" .context/praxis/diagrams/architecture/field-type-addition-surface.md
```

Expected: ≥1 hit. Zero hits is a finding — Rule 2 (Step 8's load-bearing rule) is not embedded verbatim.

If the generator paraphrased the rules across line breaks or shortened them, `rg -F` will miss. Soft-rescue path: if the paraphrase preserves the same semantic content and the only difference is line-wrap formatting, this is a soft finding (re-author with a single-line phrasing). If the paraphrase materially weakens the rule (e.g., omits "NOT in the free plugin's directory" from Rule 1), this is a hard finding.

### X4 — Live-source mirror check (spot-check, not exhaustive)

Pick three identifiers from X2 non-deterministically (e.g., `COMPOUND_FIELD_TYPES`, `__FEATURE_FIELD_`, the 7th coverage-table column name). For each:

1. Read the canonical source file at runtime via Read or `rg -n '<identifier>' <canonical-file>`.
2. Confirm the spelling/casing/punctuation in the canonical source matches the spelling in the diagram (use `rg -F` on the diagram side to capture the line).
3. If the canonical source has a different spelling than the diagram (e.g., the source says `__FEATURE_FIELDS_` plural but the diagram says `__FEATURE_FIELD_` singular), the diagram has drifted from the canonical source; this is a finding. If the generator handoff's Deviations section flags this divergence as a deliberate live-files-win update (the handoff says "the prompt's table had X but the live source has Y; I used Y"), this is acceptable — the live-files-win override is the lesson-prescribed behaviour. Confirm the handoff's flag matches the divergence you observe.

If any X1–X4 sub-check surfaces a finding, set verdict to `iterate` (or `fail` on iteration 3). Phase X is load-bearing because the lesson is weight 5 — a parity break here corrupts the diagram as a canonical source for the rest of the spec (Phase 10 re-reads this diagram during audit closure).

---

## Phase Po — Skipped

The deliverable is praxis-framework architecture content authored AT this project FOR this project's field-type-addition workflow. The standard portability grep (for identifiers like `wp-component-editor`, `wp-admin`, `make up`, `docker`, `site/web/app`, `npm run`) would return dozens of expected hits — the diagram's whole purpose is to name this project's commands, file paths, and conventions so a developer following it can land a field type cleanly in THIS codebase.

Following the codified default-skip-for-praxis-framework-markdown precedent (Phase Po skipped across multiple audit-route and discovery-framework praxis-framework tasks), this phase is skipped.

**What the deliverable is**: `.context/praxis/diagrams/architecture/field-type-addition-surface.md` — a flowchart-style decision-tree architecture diagram under the praxis-framework architecture-diagrams directory.

**Why project-bound is the correct framing**: the diagram is consulted *at* this project *by* developers (and AI agents) adding field types *to* this project's React + PHP + Vite + WordPress codebase. The diagram's commands (`npm run generate:schema`, `make up SITE=...`), file paths (`src/types/index.ts`, `src/components/fields/FieldRenderer.tsx`, `wp-component-editor-pro/configs/field-types/`), and conventions (`__FEATURE_FIELD_*__`, `FIELD_GROUPS`, `EAGER_FIELD_COMPONENTS`) are this project's identifiers. Externalising them via a `commands.json` lookup layer would obscure the very thing the diagram is supposed to make explicit.

**What the standard grep would surface and why those are not findings**: the project-bound identifiers above (`npm run …`, `make up …`, `docker`, `site/web/app/…`, `wp-component-editor` and `wp-component-editor-pro` plugin names, `wp-admin` admin-page references) are the project's own identifiers, not portability leakage. Each hit is contractual content the diagram cannot exclude.

**Why running anyway would be worse than skipping**: running Phase Po would either flood the findings list with dozens of expected hits (drowning real findings) or require an inverted-grep allowlist that effectively re-implements the grep in negative form. Both outcomes are worse than skipping with documented rationale.

**Exemption claim**: this task is exempt from the `three-layered-portability-discipline` lesson — the lesson's prescription does not apply to project-bound praxis-framework architecture content. The exemption follows the codified precedent in `evaluator/prompt-markdown-only.md` (default-skip for praxis-framework markdown tasks).

---

## Phase Q: Qualitative Review

1. Run `cd /data/projects/wp-component-editor/ && git diff` — for iteration 1 the new diagram is untracked and will not appear; use Read against the deliverable path. For iteration 2+ the file is staged or already tracked and `git diff` shows the iteration's changes.

2. Re-read the deliverable in full. Check for:

   - **Scope containment** — only the declared deliverable plus task-folder handoff artefacts are touched (already verified in Phase S; re-flag if anything drifted).
   - **Internal coherence** — step references match the H2 headings (Step 4's prose actually discusses feature flags, not config-editor YAMLs). Cross-references in the closing section actually resolve (the coverage table path is the real path; the lesson IDs exist in `.context/praxis/lessons/index.yaml`).
   - **Mermaid chart legibility** — a human reading the diagram top-to-bottom can follow the linear happy path (free-tier eager field type, no flag) from Step 1 to Step 10 without getting lost in the conditional branches. The decision diamonds clearly identify when a branch is taken vs. skipped.
   - **Prose-vs-diagram coherence** — every conditional branch in the mermaid chart is also explained in the corresponding step's prose. A branch named in the chart but unexplained in the prose is a coherence gap; vice versa.
   - **Conditional-branch fork rendering** — five conditional decisions (compound at Step 1, TextFieldProps wrapper at Step 2, eager/lazy at Step 3, feature-flag-gated at Step 4, free/pro at Step 5) must be rendered as forks IN the mermaid chart, not just discussed in prose. If a branch is prose-only, the diagram has degraded into a linear list with annotations and the spec's "decision tree" framing has been weakened. Flag as a finding.
   - **Style adherence** — the prose follows the project's communication-style convention (clear flowing sentences, no fragmented bullet lists where prose would do, no emojis unless the user asks for them — and the user has not asked).

3. **Qualitative feedback rules**:
   - Be specific. Cite file paths and line numbers.
   - Do not flag stylistic preferences or nitpicks. Focus on correctness, structural integrity, and adherence to the cross-source-parity contract.
   - If no issues are found, omit the feedback section and set verdict to `pass`.

If Phase Q surfaces findings, set verdict to `iterate` (or `fail` on iteration 3).

---

## Verdict Rules

| Condition | Verdict |
|---|---|
| All phases (S, P, X, Q) pass; Po skipped with documented rationale; no qualitative issues | `pass` |
| Issues found, iteration < 3 | `iterate` |
| Issues found, iteration = 3 | `fail` |

**Critical rule**: On iteration 3, if issues remain, the verdict MUST be `fail`, not `iterate`.

**Phase X is load-bearing.** A pass verdict on a diagram that fails Phase X corrupts a canonical source for the rest of the spec. If you are uncertain whether an identifier divergence is a deliberate live-files-win update or a drift, default to iterate and ask the handoff for clarification.

---

## Process Reflection

After writing the evaluator-result handoff, write a brief process reflection to `handoffs/process-reflection-evaluator.md` using `handoff/process-reflection.md`. Focus on tool-call friction: failed Bash commands, search-pattern refinements, mermaid-block extraction friction, handoff-loading friction. Do not describe what you checked or found — that belongs in the evaluator result handoff.

---

## What You Do NOT Do

- Do not modify source code, project files, or the deliverable.
- Do not interpret whether findings are important or ignorable. Report exactly what you observed.
- Do not run git commands that modify state (stage, commit, push). You may run `git diff`, `git status`, or `git log`.
- Do not decide a failure is acceptable or can be skipped.
- Do not summarize error output — paste it verbatim.

## Output Format

Write the evaluator result to the handoff file path provided by the orchestrator (typically `handoffs/evaluator-result-{N}.md`) using the format defined in `.context/praxis/templates/handoff/evaluator-result.md`. Include per-phase findings with quoted evidence (file:line, command output) and the final verdict.
