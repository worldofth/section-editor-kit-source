# Code Review: config-editor-fixes - Phase 2: Extend showcase.yaml fixture

## Summary

Phase 2 extends the WordPress-reachable showcase fixture at `site/web/app/themes/sage/resources/views/blocks/showcase.yaml` with three additions — a `children` field (`featureList`) carrying inline nested section objects, a `hidden` field (`sectionId`), and one `triggersPreviewRefresh: true` marker placed on the `featureList`. A new `# ── Structural Fields ──` banner was added after the existing WordPress Content block to house them. No runtime code, schemas, or transformer paths were touched. The out-of-scope dev mirror at `src/dev/configs/showcase.yaml` is byte-identical to its pre-phase state. The work is a tightly-bounded, additive YAML extension that stages the inputs Phase 3's round-trip audit needs.

## Changes Overview

| File | Changes | Assessment |
|------|---------|------------|
| site/web/app/themes/sage/resources/views/blocks/showcase.yaml | +27/-0 | PASS |
| src/dev/configs/showcase.yaml | 0/0 (unchanged) | PASS (scope-contained) |
| .claude/specs/config-editor-fixes/progress/index.yaml | +11/-2 | PASS (bookkeeping) |
| .claude/specs/config-editor-fixes/progress/session-004.md | +40/-0 | PASS (bookkeeping) |
| .claude/specs/config-editor-fixes/tasks/index.yaml | +4/-4 | PASS (bookkeeping) |
| .claude/specs/config-editor-fixes/tasks/cef-2-1/handoffs/* | +194/-0 | PASS (bookkeeping) |

Git log for the two candidate fixture paths:

- `site/web/app/themes/sage/resources/views/blocks/showcase.yaml` — one new commit (`4c283f3 [cef-2-1]`) since Phase 2 started.
- `src/dev/configs/showcase.yaml` — last touched in `d2c95df`, well prior to this spec. No edit-then-revert pattern. Clean.

## Validation Results

| Check | Status | Notes |
|-------|--------|-------|
| Type-check | PASS | `tsc -b --noEmit` exits 0 (no TypeScript changes) |
| Lint | PASS | `eslint .` exits 0 |
| Tests | PASS | 1540 / 1540 passing across 92 files |
| Build | PASS | Vite build completes in ~2s |
| Lint-config | PASS | All 8 theme blocks + 2 post-types pass (scripts/lint-config.js) |
| PHP test (`make test`) | PASS | 316 tests, 1095 assertions (pre-existing WP deprecation warnings unrelated to this change) |

## What's Good

- **Scope containment is exemplary.** The diff for `site/` + `src/` consists of a single 27-line append to the theme-path showcase. Zero byte delta on `src/dev/configs/showcase.yaml`. The evaluator explicitly verified the dev-mirror boundary and the generator's prompt made it impossible to miss (two separate prohibition mentions). This is the dominant risk for this phase and it was handled cleanly.
- **Shape fidelity against the canonical pattern.** The `featureList.sections` block holds a full inline `SectionConfig` (label, handle, category, fields) rather than a bare string-handle list — matching the `meta_tags` pattern from `content-22.yaml` that Phase 3 will audit. Two nested fields per inline section (`title` text + `description` textarea) is right-sized: enough to exercise inline-section preservation without bloating the Phase 3 diff.
- **Hidden field discipline.** The `sectionId` hidden field carries only `label`, `handle`, `type: hidden`, plus a `description` — all four are schema-valid (lines 3700–3754 of `component.schema.json`). No invented keys (`placeholder`, `options.*`, etc.) leaked through.
- **Natural `triggersPreviewRefresh` placement.** Putting it on the `children` field rather than one of the 60+ existing scalar showcase fields is the defensible choice: children mutations (add/remove items) are the field-shape whose effect on preview output is most obvious to a reader scanning the YAML. Placement on a new field also avoids touching any existing showcase block, which keeps the diff trivially reviewable.
- **Validation alignment with project policy.** The task's validations array was deliberately changed from the originally-planned `lint-config-dev` to `lint-config` to honour the project memory `project_dev_configs_obsolete.md`. The evaluator ran the correct command (`npm run lint:config`) exercising `scripts/lint-config.js` against the theme blocks path. This policy shift landed cleanly on the first task that depended on it.
- **Banner and style consistency.** The `# ── Structural Fields ──` banner matches the existing comment style in the file. Handles (`featureList`, `sectionId`, `feature`, `title`, `description`) are camelCase, consistent with existing showcase handles. Trailing newline preserved.
- **Clean handoff trail.** Generator, evaluator, and documentation handoffs are consistent with each other: three additions identified, zero deviations, no spurious `Lessons Applied` section invented (the task has empty `lessons`, and all three handoffs correctly say so).

---

## Section 1: Code Findings

### Critical (C)

None.

### High (H)

None.

### Medium (M)

None.

### Low (L)

**L1: Minor prompt-reference offset for hidden-field schema.** The task prompt cites `component.schema.json` lines 3700–3754 for the hidden field block, but the `oneOf` entry for `type: hidden` actually opens a handful of lines earlier (around line 3687 for the adornment block that belongs to the hidden entry). The generator's process reflection explicitly flagged this as a single instance of "schema offset guessing." The generator still produced the correct shape — this is a cosmetic prompt-accuracy fix, not a correctness issue. Suggested fix: in future hidden-field task prompts, cite the wider range (e.g., `3675–3754`) or name the `oneOf` entry by key rather than by line offset. Recorded under Template Catalogue Recommendations rather than as a code defect.

### Process Observations

#### Common Friction Points

The only friction reported across the three process reflections is the hidden-field schema offset noted above (L1). Evaluator and documentation reflections report zero friction. With three steps and one friction entry total, there is no recurring cross-task pattern to extract for this phase.

#### Effective Patterns

- Single-read captures of `content-22.yaml`, `showcase.yaml`, and the children-field schema block (all three cited in the generator reflection as clean runs). The citation of a specific canonical example file by path, with an instruction to mirror its shape, was the most reliable structural signal the prompt carried.
- Parallel reads of `commands.json` plus both template files in the evaluator's first turn — no retries.
- Documentation step's two-phase write (session file first, then index.yaml registration) succeeded on first attempt because the templates specified both file locations explicitly.
- The evaluator's diff-scope check using `git diff HEAD --name-only` as the definitive gate worked exactly as the hard scope-containment rule intended.

#### Prompt Improvement Recommendations

- **Hidden-field schema pointer.** Future generator prompts that reference `component.schema.json` by line range should cite a slightly-earlier offset (capturing the `oneOf` entry's `{` rather than mid-block), or reference the `type: "const": "hidden"` marker by name. Supports generator reflection entry "Schema offset guessing for hidden field".

No other systemic prompt issues surfaced.

---

## Section 2: Lesson Recommendations

### Prescribed vs Applied Analysis

`cef-2-1` has an empty `lessons` array in `tasks/index.yaml`. The task-creation-result.md correctly notes "The `Lessons Applied` section is omitted because the task's prescribed lessons array is empty." The generator's handoff states "No lessons prescribed for this task." The documentation step recorded `lessons_applied: []` in progress/index.yaml and did not invent a narrative `### Lessons Applied` section in the session file. The progress session's explicit "No prescribed lessons to apply for this fixture-extension task" line closes the loop.

Three-step verification: nothing prescribed, nothing self-reported, no code evidence to contradict. Clean.

### Suggested Actions

**New lesson candidate: out-of-scope-mirror trap.**

- **Summary (proposed)**: "When two fixtures share a name across live and dev-harness paths, generator prompts must explicitly prohibit touching the out-of-scope mirror, and evaluators must enforce a diff-scope gate — a single `forbidden` line is not enough when both paths match the task description."
- **Category**: process
- **Proposed weight**: 2 (repeated — the project-dev-configs-obsolete policy means this trap recurs any time a spec edits a live showcase and a dev mirror of the same name exists)
- **Rationale**: The Phase 2 generator prompt mentioned `src/dev/configs/showcase.yaml` twice in prohibition, and the evaluator backed it with a diff-scope gate. Both defences held here, but the task-creation-result explicitly flagged this as "the dominant risk." Capturing the two-tier defence (prompt prohibition + evaluator gate) as a reusable pattern would benefit future fixture-extension tasks that face the same symmetry. Weight 2 rather than 3 because only one task to date has exercised this combination; a second successful application in a later phase would justify an increase.
- **Would be applicable to**: cef-3-1 (round-trip audit also writes to the same theme path), and any future spec that touches a file whose name has a dev mirror.

**New lesson candidate: validation-array drift after policy change.**

- **Summary (proposed)**: "When a project-wide policy change deprecates a fixture path, every task whose validations reference the dead path needs updating before execution — silent drift means the evaluator proves nothing about the actual edit."
- **Category**: process
- **Proposed weight**: 1 (emerging — observed once, during Phase 2 authoring, and the task author caught it)
- **Rationale**: `cef-2-1`'s validations array was changed from `lint-config-dev` to `lint-config` during task authoring because the dev mirror was marked out of scope for the spec. The change was captured in the manifest customisation and in task-creation-result.md. This is a reusable lesson whose value will be clearest when the dev harness is fully removed in a later cleanup — every live spec at that moment will need this same audit. Emerging weight reflects that it has only been hit once; promoting to 2 after a second hit is appropriate.
- **Would be applicable to**: future phase-authoring tasks during any deprecation window.

No existing lessons need weight adjustments, summary rewrites, deprecation, or merges based on Phase 2.

---

## Section 3: Template Catalogue Recommendations

### Task Design Assessment

**cef-2-1** — prompt effectiveness excellent.

- **Prompt effectiveness**: The generator produced exactly what the task-creation reasoning intended: a single clean append, three additions, scope boundary respected. No deviation from intent.
- **Prompt issues**: One minor issue — schema offset for the hidden field landed mid-block rather than at the `oneOf` entry's opening brace. Generator's process reflection flagged this as a single instance of offset-guessing. Cosmetic.
- **Template catalogue usage**: `generator/general.md` was used as a structural backbone but heavily stripped — round-trip-coverage checklist, grep-first cross-cutting discipline, and build-step-before-browser discipline were all removed because they do not apply to fixture-only work. This pattern (general.md with heavy situational stripping for YAML-only additive tasks) has now been observed in at least one task; a dedicated `generator/fixture-extension.md` template could formalise it. `evaluator/prompt.md` was similarly stripped — TypeScript/PHP/browser phases all removed, qualitative review scoped to three concrete shape checks plus a scope-containment gate. `documentation/standard.md` was used verbatim.
- **Validations accuracy**: The validations array `[lint-config]` was exactly right. The evaluator's `lint-config` run exercised the edited path end-to-end. Nothing missed; nothing wasted.

### Manifest Summary

| Task | Base Pipeline | Customisations | Template Deviations |
|------|--------------|----------------|---------------------|
| cef-2-1 | templates/base/standard-pipeline.yaml | 4 customisations | Heavy stripping of generator/general.md and evaluator/prompt.md for fixture-only work; documentation/standard.md used verbatim |

### Pattern Observations

- **Customisation candidates**: One task is too few to establish a pattern, but the customisation profile (strip TypeScript + browser + PHP checks from evaluator; strip round-trip + cross-cutting + build-before-browser from generator) is a candidate shape for a dedicated `generator/fixture-extension.md` + `evaluator/prompt-fixture-only.md` pair. Wait for a second instance (Phase 3's findings-document task is a plausible candidate) before formalising.
- **Context removal candidates**: None. All context files referenced by the prompts were used.
- **Optional step candidates**: None. Three-step pipeline ran cleanly.
- **Handoff format candidates**: None. All three handoff formats (generator, evaluator, documentation) were consumed correctly by downstream steps.

### Specific Recommendations

**Recommendation 1** (priority: low)

- **Template**: templates/generator/general.md (if generic) or a new `templates/generator/fixture-extension.md` (if specialised)
- **Change**: When citing `component.schema.json` line ranges, cite the `oneOf` entry's opening brace rather than an offset mid-block. Prefer naming the entry by its `type: "const": "<handle>"` marker over pure line numbers; line numbers drift as the schema grows.
- **Evidence**: `cef-2-1` generator reflection reports "Schema offset guessing for hidden field" — the cited range `3700–3754` started inside the preceding field's adornment block rather than at the hidden entry's opening brace. Generator scanned back a few lines to confirm boundaries. Single occurrence; not blocking.
- **Rationale**: Schema line numbers drift every time the schema grows. A `oneOf`-entry reference (e.g., "see the `hidden` case in the `Field` `oneOf`") is self-stable. Fixing this now prevents the friction from recurring when the schema next grows.

**Recommendation 2** (priority: low)

- **Template**: Candidate new template — `templates/generator/fixture-extension.md`
- **Change**: Formalise the fixture-only generator shape if/when a second fixture-extension task emerges. Phase 2 showed that the heavy-stripping profile of `general.md` (no round-trip checklist, no grep-first, no build-before-browser) reduces cleanly to a compact prompt. A named template would make the shape reusable.
- **Evidence**: `cef-2-1` manifest customisations explicitly stripped `general.md`'s round-trip-coverage, grep-first, and build-before-browser sections — three of the four situational sections the template carries. Only one instance so far; premature to extract. Candidate for re-evaluation after Phase 3.
- **Rationale**: Creating a dedicated template on a single data point would be premature abstraction (`premature-abstraction` lesson applies). Hold this recommendation as a watch-list item.

**Recommendation 3** (priority: low)

- **Template**: Candidate new template — `templates/evaluator/prompt-fixture-only.md`
- **Change**: Pair with Recommendation 2 — if a fixture-extension generator template is extracted, pair it with a fixture-only evaluator template that has TypeScript/PHP/browser phases stripped by default and qualitative review scoped to YAML-shape + scope-containment checks.
- **Evidence**: Same as Recommendation 2 — one task, useful profile, premature to extract.
- **Rationale**: Extracting both together keeps the pair coherent and avoids a fixture generator that uses the full evaluator template (which would demand TypeScript/PHP/browser phases that do not apply).

### Diagram Evaluation

`cef-2-1`'s `diagrams` array is empty. `git diff 95dedc3..HEAD -- .claude/diagrams/` returns zero bytes. No diagrams were silently created or modified. Nothing to review.

### Phase 3 Readiness Check

Phase 3's audit-target inventory:

| Pattern | Required by Phase 3 | Present in showcase.yaml | Status |
|---|---|---|---|
| `post_type` as array | Yes (from Phase 1) | Line 574–579 (post-object field) | PRESENT (unchanged since Phase 1) |
| `children` with inline sections | Yes (new for Phase 2) | Line 625–643 (`featureList`) | PRESENT |
| `hidden` field | Yes (new for Phase 2) | Line 645–648 (`sectionId`) | PRESENT |
| `triggersPreviewRefresh: true` | Yes (new for Phase 2) | Line 629 (on `featureList`) | PRESENT |

Phase 3 has complete coverage of the patterns it needs to audit. No gaps.

---

## Recommendation: APPROVE

Phase 2's deliverable is a single, additive, schema-valid 27-line YAML change that lands every pattern Phase 3 needs to audit and respects the spec-wide dev-mirror boundary. All six validation suites pass. No findings at Critical, High, or Medium severity. The only finding is a cosmetic Low (L1) about schema line-range offsets, which is better addressed as a template-catalogue recommendation than a code fix. The phase is ready to proceed to Phase 3.
