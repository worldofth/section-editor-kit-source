# Evaluator — ftc-2-2: Update react-component.md template to point at new diagram

You are evaluating a surgical Edit against `.context/praxis/templates/generator/react-component.md`. The task's `validations` array is empty (`[]`); Phase 1 (Mechanical Checks) from the standard evaluator is dropped. This prompt adapts `.context/praxis/templates/evaluator/prompt-markdown-only.md`.

Phase structure for this task:

- **Phase S** — Structural Verification (always on)
- **Phase P** — Pattern-Parity (always on)
- **Phase E** — Edit-Scope Containment (task-specific; surgical-edit deliverables need an explicit scope-containment audit)
- **Phase Po** — Skipped with documented rationale (praxis-framework template content)
- **Phase Q** — Qualitative Review (always on)

Conditional Phase A is NOT prescribed (the task's lessons array is empty). Phase C is NOT prescribed. Phase R is NOT prescribed.

## Working Directory

```
/data/projects/wp-component-editor/
```

Prefix Bash commands with `cd /data/projects/wp-component-editor/ &&`.

## Search-Tool Discipline

`grep` aliased to `rp`. Never invoke `grep`/`grep -E`. Use the Grep tool or `rg`. For literal-brace matches, `rg -F`. `rg` uses `-g '*.ext'` for glob filtering.

## Context

You are given:

- Working directory: `/data/projects/wp-component-editor/`
- Task folder: `.context/praxis/specs/field-type-coverage-audit/tasks/ftc-2-2/`
- Current iteration number (1, 2, or 3)
- Generator handoff at `handoffs/generator-result-{N}.md`

Before phases run, confirm the task's `validations` array in `.context/praxis/specs/field-type-coverage-audit/tasks/index.yaml` is empty. If it has any entry, stop and flag.

Read the generator's `handoffs/generator-result-{N}.md` (highest-numbered iteration). The handoff's Acceptance Reasoning section names the structural claims the Phase E audit verifies.

---

## Phase S: Structural Verification

**S1 — Files touched.** Run `cd /data/projects/wp-component-editor/ && git status --short`. The expected scope is:

- `M .context/praxis/templates/generator/react-component.md` (the Edit's target)
- `?? .context/praxis/specs/field-type-coverage-audit/tasks/ftc-2-2/handoffs/generator-result-*.md` (or `M` on retry)
- `?? .context/praxis/specs/field-type-coverage-audit/tasks/ftc-2-2/handoffs/process-reflection-generator.md`

Any other file modified or added is a scope-containment finding. The task is a surgical Edit to ONE template file plus its handoff artefacts.

**S2 — Anchor block removal.** Run:

```
cd /data/projects/wp-component-editor/ && rg -F 'requires updates at FIVE touchpoints' .context/praxis/templates/generator/react-component.md
```

Expected: zero hits. The five-touchpoint inline checklist's anchor sentence ("requires updates at FIVE touchpoints") must be absent from the file. A non-zero hit means the Edit's `old_string` did not capture the full block; the survival is a finding.

**S3 — Pointer presence.** Run:

```
cd /data/projects/wp-component-editor/ && rg -F 'flowchart-style decision tree at `.context/praxis/diagrams/architecture/field-type-addition-surface.md`' .context/praxis/templates/generator/react-component.md
```

Expected: at least one hit. The pointer sentence must be in the file. Zero hits is a finding — the Edit either didn't land or the replacement text drifted from the prompt's spec without explanation.

**S4 — Predecessor-artefact existence check.** Confirm the diagram that the pointer references actually exists:

```
cd /data/projects/wp-component-editor/ && ls .context/praxis/diagrams/architecture/field-type-addition-surface.md
```

Expected: the file exists. If `ls` reports "No such file or directory", ftc-2-1 has regressed; this is a structural failure and the task is mis-pointing. (Unless ftc-2-1 has not yet run in this branch — in which case the task should not have been dispatched. Flag and stop.)

**S5 — KEEP region survival.** Run each of the following and confirm each returns ≥1 hit:

```
cd /data/projects/wp-component-editor/ && rg -F 'Wrapper-component bridging when the new field' .context/praxis/templates/generator/react-component.md
cd /data/projects/wp-component-editor/ && rg -F 'Type-check + lint + test before declaring done' .context/praxis/templates/generator/react-component.md
cd /data/projects/wp-component-editor/ && rg -F 'Feature-flag constants live in two places' .context/praxis/templates/generator/react-component.md
cd /data/projects/wp-component-editor/ && rg -F 'Component-file export hygiene' .context/praxis/templates/generator/react-component.md
```

Any zero-hit grep is a hard finding — one of the four KEEP regions was accidentally removed.

---

## Phase P: Pattern-Parity

The deliverable is an Edit to an existing template file, not a new file. Pattern parity is about the replacement block's shape matching the surrounding template's prose conventions.

**P1 — Prose paragraph shape.** Read the replacement block (the new pointer + summary paragraph) and the surrounding paragraphs (the wrapper-bridging paragraph, the type-check-lint-test paragraph, the feature-flag-constants paragraph). Confirm:

- The replacement opens with a bolded heading-phrase followed by a period (e.g., `**When introducing a new field type.**`) matching the surrounding sections' convention.
- The replacement is prose-shaped (not a bulleted list, not a numbered list) — the surrounding KEEP regions use prose paragraphs except where they enumerate distinct items (the wrapper-bridging section uses a 5-item numbered list for the bridge steps; the feature-flag-constants section uses a 2-item list). The new replacement should be a single dense paragraph; if the generator broke it into a list, that's a parity deviation worth flagging unless the handoff justifies it.
- Inline code references use backticks consistently (`` `FieldType` ``, `` `.context/praxis/diagrams/architecture/field-type-addition-surface.md` ``).

**P2 — Diff legibility.** Run `cd /data/projects/wp-component-editor/ && git diff .context/praxis/templates/generator/react-component.md` and Read the diff. Confirm the diff is a single contiguous hunk (or two contiguous hunks if the Edit logically straddled a blank line). Multiple scattered hunks suggest the Edit accidentally touched other sections.

If P1 or P2 surface deviations and the handoff does not justify them, set verdict to `iterate`.

---

## Phase E: Edit-Scope Containment (Task-Specific, Load-Bearing)

This phase exists because the deliverable is a surgical Edit, not a new-file authoring. Scope containment is the load-bearing acceptance criterion: the Edit must touch EXACTLY the project-plan-named region (the five-touchpoint block + after-touchpoint-5 validation) and NOTHING else.

**E1 — Diff scope audit.** Run:

```
cd /data/projects/wp-component-editor/ && git diff --stat
```

Expected: exactly one file (`templates/generator/react-component.md`) appears in the stat, with a small line-count delta (removed lines > added lines is the typical shape — the old inline checklist is longer than the new pointer + summary). Any other file appearing in `--stat` is a containment failure.

Also run:

```
cd /data/projects/wp-component-editor/ && git diff .context/praxis/templates/generator/react-component.md
```

Read the full diff. Confirm:

- The removed lines are the five-touchpoint inline checklist (the numbered 1-2-3-4-5 list) and the after-touchpoint-5 validation block (the `npm run generate:schema && git status --short` code fence and surrounding prose).
- The added lines are the new pointer + summary paragraph.
- No other lines in the file are removed or added.

A diff that touches lines outside the named region is a hard finding. Examples:
- A KEEP region (wrapper-bridging, type-check-lint-test, feature-flag-constants, component-file-export-hygiene) has lines added or removed.
- The "Data reconciliation impact" paragraph (immediately before the anchor block) has been modified.
- The frontmatter or YAML at the top of the file has been touched.
- Any other paragraph is touched.

**E2 — Pointer-target resolution audit.** Confirm the diagram path embedded in the pointer is byte-identical to the actual diagram path:

```
cd /data/projects/wp-component-editor/ && rg -F '.context/praxis/diagrams/architecture/field-type-addition-surface.md' .context/praxis/templates/generator/react-component.md | head -3
```

Capture the line. Then:

```
cd /data/projects/wp-component-editor/ && ls .context/praxis/diagrams/architecture/field-type-addition-surface.md
```

Confirm the path the grep returned and the path `ls` confirmed are byte-identical. A typo in the path (e.g., `field_type_addition_surface.md` with underscores instead of hyphens, or `.../diagram/architecture/...` with a wrong directory level) is a hard finding — the pointer dangles.

**E3 — Summary fidelity vs. diagram H2 sections.** Read `.context/praxis/diagrams/architecture/field-type-addition-surface.md` and capture its H2 section headings:

```
cd /data/projects/wp-component-editor/ && rg -n '^## ' .context/praxis/diagrams/architecture/field-type-addition-surface.md
```

Confirm the summary in `react-component.md` covers the same ten steps in the same order (modulo minor wording differences). If the diagram has H2 sections like "Step 1: TypeScript layer", "Step 2: Component creation", etc., the summary should name those same ten topics. A summary that mentions only seven steps, or names topics that aren't H2 sections in the diagram, has drifted from the diagram and is a fidelity finding.

This check is qualitative (the prompt allowed minor wording drift to align with the diagram's actual H2 names). Use judgement: if 9 of 10 steps align and one is paraphrased acceptably, no finding; if 3 or more steps are missing or paraphrased away from the diagram, finding.

**E4 — Catalogue entry preservation.** Run:

```
cd /data/projects/wp-component-editor/ && rg -c '^### .generator/react-component' .context/praxis/templates/composition-diagram.md
```

Expected: `1` (the catalogue's H3 anchor for this template). If the count is `0`, the catalogue entry has regressed independently — flag as orthogonal concern, not as a finding directly caused by this Edit (the Edit does not touch composition-diagram.md). If the count is `>1`, the catalogue has a duplicate entry — also flag as orthogonal.

If E1–E4 surface findings, set verdict to `iterate` (or `fail` on iteration 3). Phase E is load-bearing because the Edit's value is its surgical scope; an overly-broad Edit corrupts the template in ways that won't be caught until a future task tries to read the surviving region.

---

## Phase Po — Skipped

The deliverable is praxis-framework template content authored AT this project FOR this project's generator-prompt-authoring workflow. The standard portability grep would surface dozens of expected hits — the template names this project's identifiers (file paths under `src/`, `wp-component-editor`-plugin references, `npm run` commands, `vite-plugins/`) as part of its core content.

Following the codified default-skip-for-praxis-framework-markdown precedent:

**What the deliverable is**: `.context/praxis/templates/generator/react-component.md` — a praxis generator template under the `.context/praxis/templates/` directory.

**Why project-bound is the correct framing**: the template is consulted *at* this project *by* generators (and authoring agents) producing React-component prompts *for* this project's codebase. The template's identifier surface (`FieldType` union, `FieldRenderer.tsx`, `vite.config.ts`, `npm run generate:schema`) names this project's structures.

**What the standard grep would surface and why those are not findings**: the project-bound identifiers above are the template's contractual content. Each hit is part of what the template is supposed to say.

**Why running anyway would be worse than skipping**: would flood the findings list with dozens of expected hits, drowning real findings.

**Exemption claim**: this task is exempt from `three-layered-portability-discipline` — the lesson does not apply to project-bound praxis-template content.

---

## Phase Q: Qualitative Review

1. Run `cd /data/projects/wp-component-editor/ && git diff .context/praxis/templates/generator/react-component.md` and Read the diff in full.

2. Re-read the changed region (the new pointer + summary paragraph) and the surrounding paragraphs (the immediately-preceding "Data reconciliation impact" paragraph and the immediately-following "Wrapper-component bridging" paragraph). Check for:

   - **Section flow** — the document reads naturally across the edit boundary. The "Data reconciliation impact" paragraph leads into the new "When introducing a new field type" paragraph, and the new paragraph leads into the "Wrapper-component bridging" paragraph. No awkward thematic jumps or orphaned transitions.
   - **Internal coherence** — the summary's ten steps are listed in a natural sequence (the diagram presents them as Step 1 → Step 10; the summary should too). A jumbled order is a coherence finding.
   - **Pointer + summary balance** — the summary is dense enough to give a navigation aid but not so verbose that it duplicates the diagram. If the summary expanded into >2 paragraphs or started reproducing diagram content verbatim, that's a balance finding — the diagram is the canonical source.
   - **Inline code formatting** — backticks are used consistently around file paths and identifiers. Inconsistent formatting (some paths in backticks, others bare) is a style finding.
   - **Style adherence** — clear flowing prose, no fragmented bullet lists where prose would do, no emojis.

3. **Qualitative feedback rules**:
   - Be specific. Cite file paths and line numbers.
   - Do not flag stylistic nitpicks. Focus on correctness, scope containment, and template-convention adherence.
   - If no issues are found, omit the feedback section and set verdict to `pass`.

If Phase Q surfaces findings, set verdict to `iterate` (or `fail` on iteration 3).

---

## Verdict Rules

| Condition | Verdict |
|---|---|
| All phases (S, P, E, Q) pass; Po skipped with documented rationale; no qualitative issues | `pass` |
| Issues found, iteration < 3 | `iterate` |
| Issues found, iteration = 3 | `fail` |

**Critical rule**: On iteration 3, if issues remain, the verdict MUST be `fail`, not `iterate`.

**Phase E is load-bearing.** A pass verdict on an Edit that drifted outside its scoped region corrupts the template; the regression is hard to catch later because the template is consulted by every future React-component generator task and the drift compounds.

---

## Process Reflection

After writing the evaluator-result handoff, write `handoffs/process-reflection-evaluator.md` using `handoff/process-reflection.md`. Focus on tool-call friction: failed/retried Bash commands, search-pattern refinements, diff-reading friction. Do not describe what you checked.

---

## What You Do NOT Do

- Do not modify source code, project files, or the deliverable.
- Do not interpret whether findings are important or ignorable. Report what you observed.
- Do not run git commands that modify state. You may run `git diff`, `git status`, `git log`.
- Do not decide a failure is acceptable.
- Do not summarize error output — paste it verbatim.

## Output Format

Write the evaluator result using `.context/praxis/templates/handoff/evaluator-result.md`. Include per-phase findings with quoted evidence (`git diff` hunks, command output) and the final verdict.
