# Code Review: audit-route — Phase 1: Catalogue Foundation

## Summary

Phase 1 delivered the audit category catalogue starter set: an `index.md` plus 14 detail files under `.frameworks/praxis/routes/audit/categories/`, authored across three implementation tasks (audit-1-1 → audit-1-2 → audit-1-3). Each detail file declares the canonical six-H2 schema, four-field frontmatter, and a pin sentence anchoring the schema to `spec.md` § Data Models. Two project-aware first-class categories (`lessons-compliance`, `diagram-drift`) declare their explicit checkable subsets (11-lesson v1 corpus, 5 implemented architecture diagrams). Five categories declare runnable Bash pre-filters; seven declare `none` (or partial for `test-quality`) with rationale.

The phase is markdown-only — no source code touched. Type-check, lint, test (1777/1777), and build all pass. The catalogue is structurally sound: 14/14 files share H2 ordering, 14/14 share frontmatter field order, 14/14 carry the byte-identical pin sentence at line 8, and 13/14 carry ≥5 concrete `## Do NOT flag` bullets (the 14th, `entry-point-audit.md`, carries 4 — still ≥3). The entry-point ↔ config-and-environment demarcation is bidirectional and scope-distinct. All 11 lesson IDs in `lessons-compliance.md` resolve to real lesson files; all 5 diagram paths in `diagram-drift.md` resolve to real diagrams marked `status: implemented`.

The primary process finding is **not in the deliverable** but in the bookkeeping path: the documentation steps for audit-1-2 and audit-1-3 staged files selectively and omitted the actual category `.md` deliverables plus generator/evaluator handoff artefacts from their commits. The orchestrator issued a corrective commit (`4ec6e952`) that recovered the 12 missing deliverables and 8 missing handoff artefacts. This is a documentation/staging discipline failure that did not affect catalogue correctness but did delay the audit trail by one commit. It is captured below as a Medium process finding.

## Changes Overview

Phase 1 spans four commits: `ccff2d81` (audit-1-1), `bfcd22b8` (audit-1-2), `2a982653` (audit-1-3), and `4ec6e952` (corrective commit recovering audit-1-2 / audit-1-3 deliverables and handoffs).

| File | Changes | Assessment |
|------|---------|------------|
| `.frameworks/praxis/routes/audit/categories/index.md` | +32 | PASS |
| `.frameworks/praxis/routes/audit/categories/lessons-compliance.md` | +83 | PASS |
| `.frameworks/praxis/routes/audit/categories/diagram-drift.md` | +59 | PASS |
| `.frameworks/praxis/routes/audit/categories/subprocess-injection.md` | +58 | PASS |
| `.frameworks/praxis/routes/audit/categories/barrel-files.md` | +72 | PASS |
| `.frameworks/praxis/routes/audit/categories/dead-code.md` | +64 | PASS |
| `.frameworks/praxis/routes/audit/categories/premature-abstraction-and-overengineering.md` | +84 | PASS (just over the ≤80 soft target; expected per subset rationale) |
| `.frameworks/praxis/routes/audit/categories/inconsistent-patterns.md` | +76 | PASS |
| `.frameworks/praxis/routes/audit/categories/comments.md` | +53 | PASS |
| `.frameworks/praxis/routes/audit/categories/error-handling-theater.md` | +53 | PASS |
| `.frameworks/praxis/routes/audit/categories/test-quality.md` | +58 | PASS |
| `.frameworks/praxis/routes/audit/categories/documentation-code-mismatch.md` | +58 | PASS |
| `.frameworks/praxis/routes/audit/categories/entry-point-audit.md` | +58 | PASS |
| `.frameworks/praxis/routes/audit/categories/boundary-contract-drift.md` | +56 | PASS |
| `.frameworks/praxis/routes/audit/categories/config-and-environment.md` | +61 | PASS |
| `.context/praxis/specs/audit-route/tasks/audit-1-1/**` | bookkeeping | PASS |
| `.context/praxis/specs/audit-route/tasks/audit-1-2/**` | bookkeeping (corrective commit recovered missing handoffs) | WARN — see M1 |
| `.context/praxis/specs/audit-route/tasks/audit-1-3/**` | bookkeeping (corrective commit recovered missing handoffs) | WARN — see M1 |
| `.context/praxis/specs/audit-route/progress/index.yaml` + `session-{001,002,003}.md` | session bookkeeping | PASS |

## Validation Results

| Check | Status | Notes |
|-------|--------|-------|
| Type-check | PASS | `tsc -b --noEmit` exits 0 with no output (no `.ts`/`.tsx` files touched in this phase) |
| Lint | PASS | `eslint .` exits 0 |
| Tests (Vitest) | PASS | 112/112 test files, 1777/1777 tests pass; markdown-only diff did not perturb the test corpus |
| Build | PASS | `vite build` completes in 2.87s; bundle output normal |

## What's Good

- **Cross-source schema parity discipline held at scale.** 14 detail files share byte-identical H2 ordering, frontmatter field order, and pin sentence wording. The three-layered defence (prompt directive table + predecessor-briefing static context + Acceptance Reasoning enumeration) prevented every observable schema-drift surface across the three-task corpus. This is the strongest single signal in the phase.
- **Predecessor-output runtime-read protocol executed cleanly twice.** audit-1-2's runtime-read of audit-1-1's deliverables and audit-1-3's two-predecessor runtime-read both produced verbatim schema mirrors with zero divergence. The "latest-predecessor-wins" clause was never invoked because audit-1-1 and audit-1-2 agreed on every structural point.
- **`## Do NOT flag` discipline is concrete throughout.** 13 files carry 5 concrete bullets, 1 (`entry-point-audit`) carries 4 — and the bullets name specific code-shapes, file paths, or markers the finder can verify (e.g., `@internal` tag, `src/lib/iconRegistry.ts`, `status: planned`, `${VAR:-default}` empty-default form). Zero generic-attribution phrasings (`minor issue`, `stylistic`, `cosmetic`, `not a real bug`) found in any file. This satisfies the post-review-fix concreteness gate the spec/plan added preemptively.
- **Entry-point ↔ Config-and-environment demarcation is bidirectional and scope-distinct.** Both files name each other in `## What it looks for`, `## Deterministic pre-filter`, and `## Do NOT flag`. A function reading an env var produces one entry-point finding (validation) and one potential config-and-environment finding (propagation) for distinct evidence bases. No scope overlap on concrete examples.
- **Project-aware first-class scopes hold against research.** All 11 lesson IDs in `lessons-compliance.md` resolve to real lesson files. All 5 diagram paths in `diagram-drift.md` resolve to real diagrams and each carries `status: implemented` in its frontmatter. The 4-category exclusion set (lessons-compliance) and the 2-diagram planned-exclusion set (diagram-drift) are named with rationale, not silently dropped.
- **Pre-filter executability is sound.** All five audit-1-2 files declare runnable Bash with no `glob '...'` shorthand left untranslated. External-dependency declarations for `ts-prune` and `ts-morph` carry explicit blocker-handling and fallback approaches. audit-1-3's six `none` files retain the `## Deterministic pre-filter` H2 (the schema-presence requirement) with one-line rationale; `test-quality` correctly distinguishes scope-filter from finding-filter.
- **Size budget held.** Largest detail file is `premature-abstraction-and-overengineering.md` at 84 lines, only 5% over the soft ≤80 target. `lessons-compliance.md` (83) and `inconsistent-patterns.md` (76) carry their extended subsets / multi-pattern enumeration within reason. Index file is 32 lines, well within ≤200.

---

## Section 1: Code Findings

### Critical (C)

None.

### High (H)

None.

### Medium (M)

**M1 — Documentation-step staging gap dropped 20 files from the audit-1-2 and audit-1-3 commits**

The documentation steps for audit-1-2 (commit `bfcd22b8`) and audit-1-3 (commit `2a982653`) staged files selectively and omitted the actual category `.md` deliverables under `.frameworks/praxis/routes/audit/categories/` plus the generator and evaluator handoff artefacts that should have shipped with each task commit. A corrective commit (`4ec6e952`, "[audit-1-2,audit-1-3]: fix - Commit missing category deliverables and handoffs") recovered:

- 12 category deliverable `.md` files (5 from audit-1-2, 7 from audit-1-3)
- 4 generator/evaluator handoff artefacts (audit-1-2 evaluator-result-1, audit-1-2 generator-result-1, audit-1-3 evaluator-result-1, audit-1-3 generator-result-1)
- 4 process-reflection artefacts (audit-1-2 evaluator and generator; audit-1-3 evaluator and generator)
- 3 `handoffs/index.yaml` bookkeeping updates

Severity is Medium, not High, because (a) the deliverables themselves are correct (verified independently across all nine appendix dimensions), (b) the corrective commit recovered the full set with no content loss, (c) the final tree at HEAD shows all 15 catalogue files present and lint/type-check/test/build green, and (d) no downstream task or phase was blocked by the gap. The risk vector is process discipline, not correctness: a documentation step that stages selectively can silently lose deliverables in any future task where the orchestrator does not eyeball the post-commit `git show --stat` against the deliverables array. The fix surface is documentation-template prose (Section 2 / Section 3) and the orchestrator's post-dispatch verification (Section 3).

This is the only Medium finding in the catalogue itself — every other appendix dimension (1, 2, 3, 4, 5, 6, 7, 8, 9) passed cleanly.

**M2 — audit-1-3 documentation step omitted `process-reflection-documentation.md` artefact**

audit-1-1 and audit-1-2 both produced a `process-reflection-documentation.md` capturing the documentation agent's tool friction and clean-runs notes. audit-1-3's `handoffs/` directory does not contain this artefact (see `ls .context/praxis/specs/audit-route/tasks/audit-1-3/handoffs/`). The two predecessors' documentation reflections were near-empty (zero friction) so the missing artefact is a low-content loss, but the asymmetry is a process-completeness drift — the standard documentation template's contract should produce this artefact uniformly across tasks. Medium because the asymmetry costs nothing in this case but the precedent erodes the audit trail's regularity.

### Low (L)

**L1 — Generator handoff prose miscount in audit-1-1 and audit-1-3**

Two task handoffs contain prose statements that the evaluator's Pass-2 independent verification flagged as inaccurate:

1. audit-1-1 generator-result-1 sub-block 2 states "No H3 subsections introduced" and describes the subsections as "bold paragraphs", but the files contain three `###` headings at `lessons-compliance.md:14,28` and `diagram-drift.md:22`. The structural requirement (no H3 *elevated to H2*) is met; H3s within H2 sections are not prohibited. The inaccuracy is in the handoff's self-description, not the deliverable.
2. audit-1-3 generator-result-1 sub-block 1 claims `comments.md` has "4 concrete items" in `## Do NOT flag`, but the file contains 5 (the fifth is "Don't flag comments in test files that describe test intent or expected outcomes"). The numeric floor is satisfied in either case; the handoff's enumeration undercounted by one.

Both are noted-only findings. Generator handoffs are not load-bearing for downstream consumers (the deliverable is); a future review-template tweak could add "evaluator verifies handoff counts against file content" as an explicit Pass 2 step.

**L2 — `premature-abstraction-and-overengineering.md` is 84 lines (5% over the 80-line soft target)**

Research-05's size budget names ≤80 lines per detail file. This file lands at 84 lines because the four-step grep fallback for ts-morph requires the most enumeration. The overage is 5% — below the >20% threshold for Medium and the >50% threshold for High. No action needed; recorded for size-budget telemetry across future phases.

### Process Observations

#### Common Friction Points

Aggregated from `process-reflection-*.md` across audit-1-1, audit-1-2, audit-1-3:

1. **grep alias instinct vs zsh aliasing** (audit-1-2 generator). The user's zsh aliases `grep` to `rg`. The CLAUDE.md reminder is visible in the system-reminder, but the generator's instinct still triggers `grep -E` on the first call. Mitigation suggestion: surface "Never use grep; always use rg or the Grep tool" at the top of every task prompt rather than buried in CLAUDE.md. This is a recurrent pattern across multiple specs and weight-5 lesson `cross-source-schema-parity` itself prescribes `rg -F` workflows.
2. **awk range-pattern collapse on generic `^## ` stop pattern** (audit-1-3 evaluator). `awk '/^## Deterministic pre-filter$/,/^## /'` collapses when the next H2 follows immediately, returning only the heading. The fix is to use the exact next heading (`/^## Exemplar findings/` or `/^## Lesson references/` for the Do NOT flag block). The evaluator prompt's example commands carry the generic-stop-pattern bug.
3. **rg exit-code 1 (no matches) ambiguity vs syntax error** (audit-1-2 generator). The pre-filter syntax-check command `rg -F 'exec(' src/ tests/ vite-plugins/` returns exit code 1 on no matches, which can look like a syntax failure. Generator added `|| echo 'exit code: $?'` as a workaround. The mitigation is one line in the predecessor-briefing's syntax-check section noting "rg exits 1 for no matches (not a syntax error)".

#### Effective Patterns

1. **Three-layered cross-source schema parity defence held at every observable surface.** Layer 1 (prompt directive table) + Layer 2 (predecessor-briefing static context with verbatim canonical quotes) + Layer 3 (Acceptance Reasoning enumeration with per-element confirmation) prevented schema drift across 14 files authored by three different generator sessions. Pin sentence parity was byte-identical; H2 ordering was byte-identical; frontmatter field order was byte-identical. This is the strongest demonstration of the discipline since its weight-5 promotion.
2. **Predecessor-output runtime-read protocol scaled cleanly from one predecessor (audit-1-2) to two predecessors (audit-1-3).** No "latest-predecessor-wins" conflicts arose because audit-1-1 and audit-1-2 agreed on every structural point. audit-1-3's process reflection suggested a "stop at first consensus" optimisation but the current protocol's safety margin is sound.
3. **Acceptance Reasoning enumeration with per-element sub-blocks prevented boilerplate handoffs.** audit-1-1 used 4 sub-blocks, audit-1-2 used 6 sub-blocks, audit-1-3 used 9 sub-blocks. Each per-category sub-block named line numbers and verbatim values, which made evaluator Pass 2 verification mechanical (`rg -F` against handoff claims). This is the structural enabler that made the two minor prose miscounts (L1) catchable.
4. **Two-side simultaneous demarcation authoring** (audit-1-3) prevented scope overlap between entry-point-audit and config-and-environment. Writing the boundary from both sides at once, anchored to a concrete example (function reading an env var), produced a clean two-finding split that neither file could re-claim.

#### Prompt Improvement Recommendations

These three recommendations are derived from the friction points above and target specific template files:

1. **Add a "rg, not grep" header banner to the generator base prompt template** (`templates/generator/skill-implementation.md` or the project-level CLAUDE.md preamble). The current reminder is buried; surfacing it as a one-line top-of-prompt note would intercept the instinctive `grep -E` on the first call. Cited by audit-1-2's process-reflection-generator.
2. **Update evaluator prompt-markdown-only.md's `awk` example commands to use the exact next-heading stop pattern** (e.g., `/^## Lesson references/` rather than `/^## /` for the `## Do NOT flag` block). The generic stop pattern collapses silently on adjacent H2s. Cited by audit-1-3's process-reflection-evaluator.
3. **Add a one-line "rg exit codes" note to the predecessor-briefing template's syntax-check section** (or to the audit-pipeline's pre-filter discipline section in `templates/generator/skill-implementation.md`). The note: "`rg` exits 1 when no matches are found (not a syntax error); add `|| echo 'exit code: $?'` to your Bash call to distinguish no-match from command-not-found." Cited by audit-1-2's process-reflection-generator.

These are minor template tweaks. None block Phase 2.

---

## Section 2: Lesson Recommendations

### Prescribed vs Applied Analysis

Two lessons were prescribed across Phase 1; both were applied and both held cleanly.

**`cross-source-schema-parity`** (weight 5) — prescribed for all three tasks; three applications.

- **audit-1-1 (Phase 1 origin)**:
  - Prescribed: `lessons: [cross-source-schema-parity]` in tasks/index.yaml.
  - Self-reported: progress/session-001.md `lessons_applied: [cross-source-schema-parity]`. Generator's handoff `## Lessons applied` section names all three layers (prompt directive table / predecessor-briefing static context / Acceptance Reasoning enumeration). Documentation result mirrors the three layers in its synthesis.
  - Code evidence: The 3 files (index.md, lessons-compliance.md, diagram-drift.md) carry the verbatim pin sentence at line 8. Six H2 sections in canonical order. Four frontmatter fields in canonical order. The 11 lesson IDs and 5 diagram paths all verify against disk. **Self-report matches code evidence. Effective.**

- **audit-1-2 (sequel; first predecessor-output runtime-read)**:
  - Prescribed: `lessons: [cross-source-schema-parity, cross-category-schema-parity-via-predecessor-read]`.
  - Self-reported: session-002.md names both lessons. Generator handoff's `## Lessons applied` enumerates the three-layer defence and the four-step runtime-read protocol.
  - Code evidence: All 5 new files mirror audit-1-1's schema verbatim. Pin sentence is byte-identical. H2 order is byte-identical. **Self-report matches code evidence. Effective.**

- **audit-1-3 (closer; two-predecessor runtime-read)**:
  - Prescribed: same as audit-1-2.
  - Self-reported: session-003.md narrative confirms the two-predecessor protocol executed in full. Generator handoff names reading audit-1-2's generator-result-1 first (highest-N iteration; shape-winner) then audit-1-1's.
  - Code evidence: All 7 new files mirror the canonical schema. The H3 usage divergence between audit-1-1 (uses H3s in `lessons-compliance.md`) and audit-1-2 (no H3s in any of its five files) was correctly handled — audit-1-3's seven files do not require named H3 subsets and use plain paragraphs. **Self-report matches code evidence. Effective.**

**`cross-category-schema-parity-via-predecessor-read`** (weight 2) — prescribed for audit-1-2 and audit-1-3; two applications.

- **audit-1-2 (one-predecessor protocol)**: Generator handoff enumerates the four-step runtime-read (read audit-1-1's handoff → ls categories/ → read both detail files → apply predecessor-over-spec rule to H3 usage). Process-reflection-generator confirms the protocol executed cleanly with no friction. Code evidence: schema parity holds across audit-1-1's 3 + audit-1-2's 5 files. **Effective.**

- **audit-1-3 (two-predecessor extension)**: Generator handoff enumerates a five-step runtime-read protocol (read audit-1-2's generator-result-1 → read audit-1-1's generator-result-1 → ls 8 predecessor files → read three representative files spanning schema variation → apply predecessor-wins-over-spec). audit-1-3 explicitly identified audit-1-2 as the shape-winner per "latest predecessor wins" but found no conflicts. Code evidence: schema parity holds across all 14 files. **Effective. The two-predecessor extension is a useful generalisation of the lesson's original one-predecessor framing.**

### Suggested Actions

**Action 1: Promote `cross-category-schema-parity-via-predecessor-read` from weight 2 to weight 3.**

Rationale: The lesson now has three demonstrated applications (audit-1-2 one-predecessor; audit-1-3 two-predecessor; the original Phase 2 of discovery-framework's four sequential applications). The lesson's Validation section already names "candidate for weight 3 promotion after one additional phase in a different framework type applies the same discipline" — Phase 1 of audit-route is that additional phase, and it applies the discipline in a new framework type (catalogue authoring) with a new extension (two-predecessor protocol with latest-wins resolution rule). The two-predecessor extension generalises the lesson cleanly and is worth codifying. Suggested edit to `.context/praxis/lessons/cross-category-schema-parity-via-predecessor-read.md` Validation section: append a paragraph naming Phase 1 of audit-route, the two-predecessor extension, and the latest-wins clause.

**Action 2: No change to `cross-source-schema-parity` (weight 5).** The discipline held cleanly at N=14 (14 detail files describing the same schema) across three tasks. The lesson is already at its maximum weight. Phase 1 reinforces the existing Validation narrative without changing its operational shape — no rewrite required.

**Action 3: Consider a new candidate lesson — "Documentation-step deliverable staging discipline" — weight 1 (emerging).**

Rationale: Finding M1 (the documentation step staging gap that dropped 12 category .md files and 8 handoff artefacts from audit-1-2 and audit-1-3's commits) is the kind of process-discipline failure that, if it recurs in any future spec, would justify codifying as a lesson. The operational shape would be:

- When a documentation step commits a task, the orchestrator (or the documentation prompt itself) MUST verify that all files named in the generator's `## Files changed` section are present in the post-commit `git show --stat`. The verification is a `git ls-tree HEAD -- <path>` per declared file vs a cross-check against the handoff.
- Alternatively, the documentation prompt should use `git add -A` (with explicit `.gitignore` reliance) rather than `git add <specific files>` for task commits where the deliverable set is fixed by the task description.

A Phase 1-only occurrence does not yet meet the bar for a lesson (single phase, single spec). If a second documentation-step staging gap surfaces in Phase 2 or in a different spec, this becomes a weight-1 candidate. For now, the recommendation is to surface it as a Phase 1 finding (above, M1) and a Section 3 template recommendation (below) rather than a new lesson.

---

## Section 3: Template Catalogue Recommendations

### Task Design Assessment

All three implementation tasks share the same base pipeline (`templates/base/standard-pipeline.yaml`) and the same three step templates (`coding/skill-implementation.md`, `evaluator/prompt-markdown-only.md`, `documentation/standard.md`). Each task carries 3 customisations per its manifest.yaml. Task-creation-result handoffs are detailed and surface the same intent uniformly: schema-precedent authoring (audit-1-1), schema-mirroring under heterogeneous category types (audit-1-2), schema-mirroring with the two-predecessor extension plus null-finding-anxiety prevention (audit-1-3).

**Prompt effectiveness**: All three tasks passed on iteration 1. No retries. No deviations counted. The generator produced exactly what the task-creation reasoning intended in each case — the three-layered parity defence, the runtime-read protocol, the `(none)` rationale pattern, the bidirectional demarcation language all landed verbatim. Effective.

**Prompt issues**: Two minor friction surfaces were noted in process reflections (grep alias, awk range collapse) and one (rg exit-code ambiguity) — none caused a re-iteration. The "Prompt Improvement Recommendations" subsection of Section 1 above captures the specific template tweaks.

**Template catalogue usage**: All three tasks adapt `coding/skill-implementation.md` — the markdown-content authoring template. The fit is good but not perfect: catalogue entries are not skills (they're shorter, denser, and have a different consumer — finder agents, not Claude Code). The adapter customisations for each task carry the catalogue-specific structure (eight-element schema, pin sentence, pre-filter discipline, etc.) that the base template does not directly model. If the audit-route's category-detail pattern recurs across future framework-content phases, a first-class `coding/catalogue-entry.md` template would consolidate the three current adaptations into a single template. See Recommendation 1 below.

**Validations accuracy**: All three tasks used `validations: [lint]` — appropriate for markdown-only diffs. Lint correctly caught nothing (because nothing was wrong). Type-check / test / build are pre-existing-baseline state and were not run by the evaluator (correctly — they would only echo green). Phase Po (Portability Grep) was skipped with documented project-bound rationale matching the e2e-4-1 precedent. The evaluator phase set (S / P / Q / A) caught the structural and qualitative dimensions cleanly. No over-strict or under-strict validation surfaces.

### Manifest Summary

| Task | Base Pipeline | Customisations | Template Deviations |
|------|--------------|----------------|---------------------|
| audit-1-1 | `templates/base/standard-pipeline.yaml` | 3 customisations | Stripped Predecessor-Output Runtime-Read Pattern (no predecessor); added Catalogue Entry Schema section; added Project-Aware Scope Discipline section |
| audit-1-2 | `templates/base/standard-pipeline.yaml` | 3 customisations | Added Pre-Filter Command Discipline section with per-category Translation Notes table; reinstated Predecessor-Output Runtime-Read Pattern; added Phase P (Pattern-Parity) comparing each new file vs audit-1-1's deliverables |
| audit-1-3 | `templates/base/standard-pipeline.yaml` | 3 customisations | Extended runtime-read protocol to two predecessors with latest-wins resolution; added Pre-Filter Is `none` (Or Partial) section; added Do NOT Flag List Is Load-Bearing section; added Entry-Point vs Config-and-Environment Demarcation section |

### Pattern Observations

- **Customisation candidates**: The three task generators each add a "Catalogue Entry Schema" or equivalent enumeration of the 6 H2 sections + 4 frontmatter fields. Three identical customisations against the same base template = a candidate for a `coding/catalogue-entry.md` first-class template variant. See Recommendation 1.
- **Context removal candidates**: None. Each task's `predecessor-briefing.md` and `canonical-sources.md` context files were directly cited and demonstrably used (process reflections confirm).
- **Optional step candidates**: Phase Po (Portability Grep) was skipped in all three tasks with the same project-bound rationale. The standard `evaluator/prompt-markdown-only.md` template should mark Phase Po as optional-by-default for content authored AT this project FOR this project's framework workflow, with documented-skip rationale required. See Recommendation 2.
- **Handoff format candidates**: The Acceptance Reasoning enumeration sub-block count scaled with task complexity (4 for audit-1-1, 6 for audit-1-2, 9 for audit-1-3) — and in audit-1-3, two prose miscounts (the H3-subsection inaccuracy and the comments.md bullet count) slipped past the generator's own enumeration. Adding a final "verify each handoff prose claim against the file" pre-publish step to the generator template would catch these. See Recommendation 3.

### Specific Recommendations

**Recommendation 1** (priority: medium)
- **Template**: new file `templates/generator/coding/catalogue-entry.md`
- **Change**: Extract the three catalogue-specific customisations (Catalogue Entry Schema section / Pre-Filter Command Discipline section / Catalogue Index Shape section / Do NOT Flag List Is Load-Bearing section / Entry-Point vs Config-and-Environment Demarcation pattern) into a first-class template variant for catalogue-entry authoring. The variant would inherit `coding/skill-implementation.md`'s YAML-frontmatter discipline, prompt-structure conventions, Cross-Source Schema Parity Directive, Acceptance Reasoning Enumeration, and Predecessor-Output Runtime-Read Pattern, and add the catalogue-specific scaffolding above as first-class sections.
- **Evidence**: audit-1-1, audit-1-2, and audit-1-3 each carry 3 customisations that re-derive the same catalogue-entry scaffolding from the parent skill-implementation template. The customisation prose is near-identical in shape across the three manifests, differing only in per-task scope (which categories, which lesson references, which pre-filter forms).
- **Rationale**: If audit-route's Phase 2 (Pipeline Templates) or any future framework-authoring spec needs to author catalogue-shape content, the first-class template would eliminate three near-identical customisations per task. Priority is medium because the current adapters work cleanly — this is consolidation, not correction.

**Recommendation 2** (priority: low)
- **Template**: `templates/evaluator/prompt-markdown-only.md`
- **Change**: Mark Phase Po (Portability Grep) as optional-by-default for praxis-framework content authored AT this project FOR this project's framework workflow. The task-creation step would set `phase_po: skipped_with_rationale` in the evaluator prompt when the deliverable is project-bound framework content. The skip rationale would be the e2e-4-1 precedent (project-bound naming is the contract; running the standard portability grep would surface expected project identifiers as noise).
- **Evidence**: audit-1-1, audit-1-2, audit-1-3 all skipped Phase Po with the same rationale. e2e-4-1 set the precedent. Two specs now apply the same skip pattern → it should be a first-class evaluator-template option, not a per-task customisation.
- **Rationale**: Reduces customisation drag on future framework-content tasks. Priority low because the current per-task skip works cleanly.

**Recommendation 3** (priority: low)
- **Template**: `templates/generator/coding/skill-implementation.md` (Acceptance Reasoning Enumeration section)
- **Change**: Add a final "Pre-publish verification" sub-step to the Acceptance Reasoning Enumeration directive: "After writing each Acceptance Reasoning sub-block, re-grep the deliverable file for every numeric count or verbatim string claim the sub-block names. If the file's count differs, correct the handoff prose before publishing."
- **Evidence**: audit-1-1 handoff claimed "no H3 subsections" when files contain 3 H3 headings (caught by evaluator Pass 2). audit-1-3 handoff claimed `comments.md` has 4 Do NOT flag bullets when the file has 5 (caught by evaluator Pass 2). Both are prose miscounts that the generator could self-correct with a final grep pass.
- **Rationale**: Catches the same class of inaccuracy the evaluator's Pass 2 catches, but earlier in the pipeline. Priority low because both inaccuracies were caught by the evaluator and did not affect deliverable correctness.

**Recommendation 4** (priority: medium)
- **Template**: `templates/documentation/standard.md`
- **Change**: Add an explicit post-commit verification step to the documentation template: "After running `git commit`, run `git show --stat HEAD` and verify every file named in the generator's `## Files changed` section appears in the stat output. If any file is missing, stage it and run `git commit --amend` (or a follow-up commit with `[fixup]` prefix). Do not advance task status to `passed` until the deliverable set is fully committed."
- **Evidence**: Finding M1 — the documentation steps for audit-1-2 and audit-1-3 silently dropped 12 category .md files and 8 handoff artefacts from their commits; the orchestrator caught and corrected via commit `4ec6e952`. The drop happened because the documentation step staged files selectively (no `git add -A` or equivalent cross-check against the generator's declared deliverable list).
- **Rationale**: This is the primary process-discipline gap from Phase 1. Catching it at the documentation template prevents the same silent drop in any future task. Priority medium because the cost of recurrence is real (a corrective commit per task) but the cost of prevention is one paragraph in the template.

---

## Phase 1-Specific Analyses

### Dimension 1: Schema parity across 14 detail files

H2 ordering grep (14 files × 6 sections = 84 expected matches): every file shows the six H2s in canonical order — `## What it looks for`, `## Deterministic pre-filter`, `## Exemplar findings`, `## Prompt fragment`, `## Do NOT flag`, `## Lesson references`. Zero divergence.

Frontmatter field-order grep (14 files × 4 fields = 56 expected matches): every file shows `id` → `title` → `applicability` → `project_aware` in order. Zero divergence.

Pin sentence grep: 14 matches at line 8 across the 14 detail files; zero matches in `index.md` (correct — the pin sentence belongs only on detail files). All 14 wordings are byte-identical (`sort -u` of the matches returned exactly one unique line).

No findings rooted in this dimension. (Pin-sentence parity is also independently verified at Dimension 8.)

### Dimension 2: Index completeness and link resolution

`rg -n '^\| ' index.md` returns 15 lines: 1 header row (line 13) + 14 data rows (lines 15–28). The separator row (line 14) is captured in the structural shape but not in the `^\| ` count because it begins with `|----`. Column header verbatim: `| id | title | applicability | has-pre-filter | project-aware |`. Five columns, matching the spec's prescribed set.

`ls .frameworks/praxis/routes/audit/categories/` returns 15 files: `index.md` plus all 14 expected detail files (alphabetical: barrel-files, boundary-contract-drift, comments, config-and-environment, dead-code, diagram-drift, documentation-code-mismatch, entry-point-audit, error-handling-theater, inconsistent-patterns, lessons-compliance, premature-abstraction-and-overengineering, subprocess-injection, test-quality). No missing files, no extras.

All 14 links in the index table resolve. No findings rooted in this dimension.

### Dimension 3: Project-aware first-class scope

`lessons-compliance.md` — the 11-lesson v1 checkable subset:

Verbatim ID grep across the file returned all 11 IDs `OK` (barrel-files, subprocess-injection-via-args-array, wp-apifetch-parse-false-rejects, strict-mode-mounted-ref, portal-container-radix, schema-generation-invariant, wp-cross-plugin-hook-contract, fixture-isolation-for-round-trip-tests, mock-referential-stability, refactors-replace, out-of-scope-validation). `ls .context/praxis/lessons/{barrel-files,subprocess-injection-via-args-array,...,out-of-scope-validation}.md` returned all 11 files cleanly. The four exclusion categories are named with rationale per the spec's framing.

`diagram-drift.md` — the 5 `status: implemented` diagrams:

Verbatim path grep returned all 5 diagrams `OK` (overall-architecture.md, validation-flow.md, crud-operations.md, reconciliation-flow.md, recursive-nesting.md). `rg -n '^status: implemented$'` against the five diagram files returned 5 matches, one per file at line 4. The 2 planned-exclusions are named with rationale per research 03.

No findings rooted in this dimension.

### Dimension 4: Pre-filter executability

audit-1-2's five files (subprocess-injection, barrel-files, dead-code, premature-abstraction-and-overengineering, inconsistent-patterns): each declares runnable Bash with no `glob '...'` shorthand left untranslated.

- `subprocess-injection.md`: three independent `rg -F` greps in a code block, all syntactically valid.
- `barrel-files.md`: two-step approach — `rg --files -g '**/index.{ts,tsx}' src/` then per-file re-export check via `rg -n '^export \* from|^export \{'` and `rg -nv '^export '`. Both steps in code blocks.
- `dead-code.md`: two-command approach — `npx ts-prune --project tsconfig.json` and `npx tsc --noEmit --noUnusedLocals --noUnusedParameters --project tsconfig.json`. Both declared with install-dependency state (ts-prune not in package.json, blocker-handling explicit; tsc available via TypeScript devDependency).
- `premature-abstraction-and-overengineering.md`: ts-morph AST primary (declared as not in package.json) + four-step grep fallback. Fallback is declared explicitly with the "finder records which approach was used" note.
- `inconsistent-patterns.md`: three file-grouped `rg -n` commands piped to `head -100`, with inter-file-only judgement framing in `## Prompt fragment`.

audit-1-3's seven files: six declare `none` with rationale; `test-quality` declares `partial` with the scope-filter vs finding-filter distinction.

- All six `none` files retain the `## Deterministic pre-filter` H2 section (schema-presence requirement met).
- `test-quality` declares `rg --files -g '**/*.test.{ts,tsx}' .` as the scope filter, with explicit note that every test file enters the candidate set.

No findings rooted in this dimension.

### Dimension 5: `## Do NOT flag` ≥3-items invariant

Per-file bullet counts: lessons-compliance: 5, diagram-drift: 5, subprocess-injection: 5, barrel-files: 5, dead-code: 5, premature-abstraction-and-overengineering: 5, inconsistent-patterns: 5, comments: 5, error-handling-theater: 5, test-quality: 5, documentation-code-mismatch: 5, **entry-point-audit: 4**, boundary-contract-drift: 5, config-and-environment: 5.

Every file meets or exceeds the ≥3 floor. The lowest count (entry-point-audit: 4) is still ≥3 and the bullets are concrete (`@internal` tag, internal helper functions, integration-tested entry points, config-propagation scope-boundary). Generic-attribution grep (`minor issue|stylistic|style preference|cosmetic|not a real bug|nitpick`) returned zero matches across all 14 files. Concreteness ceiling satisfied.

No findings rooted in this dimension.

### Dimension 6: Entry-point ↔ Config-and-environment demarcation

`rg -n 'entry-point' config-and-environment.md` returned 3 cross-references (lines 12, 33, 57): one in `## What it looks for` framing, one in `## Exemplar findings` as a BAD example, one in `## Do NOT flag`.

`rg -n 'config-and-environment|configuration' entry-point-audit.md` returned 2 cross-references (lines 16, 54): one in `## What it looks for` Demarcation paragraph, one in `## Do NOT flag`.

Both files name each other. Scope demarcation is explicit and bidirectional. The single concrete example (a function reading an env var) produces one entry-point finding (does it validate?) and one potential config-and-environment finding (is it propagated?) — distinct evidence bases, no scope overlap.

No findings rooted in this dimension.

### Dimension 7: Predecessor-vs-predecessor divergence audit

Generator handoffs flagged the surface for two divergence candidates: audit-1-1's H3 usage in `lessons-compliance.md` (carried via `### Lessons in scope` and `### Lessons NOT in scope`) vs audit-1-2's no-H3 pattern in its five files. audit-1-2's handoff correctly noted this as "audit-1-1's structural choice for that specific category; the five new files do not require equivalent named subsets". audit-1-3's handoff confirmed no conflicts arose between audit-1-1 and audit-1-2 on any structural point.

Independent verification via `diff <(rg -n '^## ' file1) <(rg -n '^## ' file2)` returned empty diff output for every pair tested (lessons-compliance.md vs comments.md; subprocess-injection.md vs config-and-environment.md). No silently-absorbed drift.

No findings rooted in this dimension.

### Dimension 8: Pin-sentence byte-identical wording

`rg -F 'This schema mirrors' .frameworks/praxis/routes/audit/categories/ | awk -F: '{$1=""; print}' | sort -u` returned exactly one unique line:

```
This schema mirrors `.context/praxis/specs/audit-route/spec.md` § Data Models > Catalogue entry format; any drift is a finding.
```

14 matches, all at line 8, one unique wording. The prescribed `cross-source-schema-parity` lesson's pin-sentence discipline held byte-for-byte across all 14 detail files.

No findings rooted in this dimension.

### Dimension 9: Size budget

`wc -l` per file: lessons-compliance: 83, diagram-drift: 59, subprocess-injection: 58, barrel-files: 72, dead-code: 64, premature-abstraction-and-overengineering: 84, inconsistent-patterns: 76, comments: 53, error-handling-theater: 53, test-quality: 58, documentation-code-mismatch: 58, entry-point-audit: 58, boundary-contract-drift: 56, config-and-environment: 61. index.md: 32.

Soft target is ≤80 per detail file (per research 05). Two files exceed: `lessons-compliance.md` at 83 (4% over; expected due to 11-lesson subset + 4-exclusion-category listing) and `premature-abstraction-and-overengineering.md` at 84 (5% over; due to four-step ts-morph fallback enumeration). Both overages are under the >20% Medium threshold. No file exceeds 100 lines. Index is well under ≤200.

One Low finding rooted in this dimension (L2 — `premature-abstraction-and-overengineering.md` 5% over the soft target). Recorded; no action required.

---

## Root-Cause Analysis: Documentation-Step Commit Discipline (M1 follow-up)

Appended after initial review on user request: "can you check the prompts to see why the handoff index was not updated correctly? As this feels like a task creation issue."

### What was checked

The three task-specific documentation prompts (`tasks/audit-1-{1,2,3}/documentation/prompt.md`) and the standard template they adapt (`templates/documentation/standard.md`) were inspected for any instruction to run git commands. The work-next SKILL.md was inspected for the corresponding orchestrator commit responsibility.

### Findings

- **Task-specific prompts are clean.** `rg 'git (commit|add)'` against all three documentation prompts returned zero matches. The task-creation step did not introduce any instruction to commit; the per-task prompts only describe what to write, what status to set, what commit message to *produce*, and which deviation/assumption-log audit to run.

- **The standard template explicitly forbids commits.** Line 16 of `templates/documentation/standard.md`: *"You do not run git commands (no `git add`, `git commit`, `git push`, etc.) — the orchestrator handles all commits after the documentation step returns."*

- **The handoff format reinforces this.** `templates/handoff/documentation-result.md` defines a `commit_message` field that the documentation step *returns to the orchestrator* for the orchestrator to use with `git commit`. The contract is: doc step prepares the commit message; orchestrator executes the commit.

- **The work-next SKILL.md owns the commit.** Lines 519–531 ("Task Completion → Step 2: Commit") instruct the orchestrator to run `git add -A && git commit -m "$(cat <<'EOF' ... EOF)"` after the documentation step returns. Lines 587–590 ("What You Do NOT Do") name the *only* git commands the orchestrator should execute.

### So this is NOT a task-creation issue

The per-task prompts are correctly silent on git. The standard template is correctly explicit ("do not commit"). The handoff format correctly routes the commit message back to the orchestrator. The work-next protocol correctly assigns commit responsibility to the orchestrator.

The failure is in two enforcement gaps:

1. **Agent-side discipline failure.** All three documentation agents (audit-1-1, audit-1-2, audit-1-3) ran `git commit` despite the template forbidding it. The audit-1-1 agent staged comprehensively and the commit was correct by accident; the audit-1-2 and audit-1-3 agents staged selectively (likely only files they themselves wrote, missing the deliverable category files written by their generators and the generator/evaluator handoffs) and produced incomplete commits.

2. **Orchestrator-side discipline failure.** The orchestrator (work-next session) did not run its own commit per Task Completion Step 2 after the documentation step returned — likely because the working tree was already clean (the agent had committed) and the orchestrator interpreted "nothing to commit" as success. There is no defensive check in work-next that says: "if the doc agent has produced a commit, undo it and let the orchestrator drive."

### Why the handoff index was uncommitted

The orchestrator updates `handoffs/index.yaml` *after* each pipeline step (per work-next "Post-step bookkeeping", lines 106–128). The execution order in audit-1-2 and audit-1-3 was:

1. Documentation agent writes documentation-result.md, session-NNN.md, updates progress/index.yaml + tasks/index.yaml.
2. Documentation agent commits (against template instruction) — staging only what it wrote, missing handoffs/index.yaml because the orchestrator had not yet edited it.
3. Orchestrator edits handoffs/index.yaml to record the documentation step entry.
4. Next task pipeline starts with a dirty working tree carrying the index.yaml edit.

If the agent had not committed at all, the orchestrator would have done a single `git add -A && git commit` capturing everything including the handoff-index entry. The dirty-tree symptom is a downstream consequence of the upstream "agent commits rogue" failure.

### Fix surface

**Documentation template (`templates/documentation/standard.md`)**: Strengthen the no-commit instruction from a single sentence on line 16 to:
- A dedicated `## DO NOT COMMIT` H2 section near the top of the template, framed as a hard constraint with rationale (the orchestrator commits — running git here corrupts the audit trail).
- A reminder inside Step 5 (Craft the Commit Message) restating that the message goes back to the orchestrator, not into a `git commit -m`.
- A symmetrical reminder in the handoff-result template (`templates/handoff/documentation-result.md`) on the `commit_message` field.

**Work-next SKILL.md (`.frameworks/praxis/routes/work-next/SKILL.md`)**: Add a defensive recovery step to Task Completion (between current Step 1 "Pass success intent" and Step 2 "Commit"):
- *Pre-commit verification*: After the documentation step returns, run `git log -1 --format=%s` and compare the HEAD commit subject against the documentation handoff's `commit_message` first line. If they match (or if HEAD was created since dispatch started — checked via a `pre_doc_head` snapshot taken before launching the documentation agent), the documentation agent ran a rogue commit. Run `git reset --soft HEAD~1` to undo the commit while preserving the staged files, then drop into the normal Step 2 commit path so the orchestrator captures the full deliverable set (including any handoff-index edits the orchestrator just made).
- Narrate the recovery: *"Documentation agent ran a rogue commit. Soft-reset to recover, re-committing under orchestrator control."*

### Recommendation update

The original review's **Recommendation 4** (post-commit verification step inside the documentation template) is now superseded by the dual fix above. Replace Recommendation 4's "amend if files are missing" approach with: (a) hard prohibition in the documentation template, (b) soft-reset recovery in work-next. The hard prohibition is more effective than verification because verification only catches the failure after the commit is published; the soft-reset recovery catches it before downstream tasks read a dirty tree.

### Severity recalibration

M1 is now confirmed as a process-discipline failure with a clear two-surface fix. The catalogue itself remains correct (no recalibration of correctness findings). M1's severity stays at Medium; it is documented here, not promoted, because the fix is well-defined and the corrective commit (`4ec6e952`) already restored the audit trail. The dual fix lands as a pre-condition for Phase 2 to avoid recurrence in the next three implementation tasks.

---

## Recommendation: APPROVE

Phase 1 delivers the audit-categories catalogue starter set in a structurally sound, schema-parity-clean, size-budget-respecting form. All 9 appendix dimensions pass cleanly. The two prescribed lessons (`cross-source-schema-parity`, `cross-category-schema-parity-via-predecessor-read`) were applied and held at scale (14-file pin-sentence parity; two-predecessor runtime-read protocol with no latest-wins conflicts). Validation gates (lint, type-check, test, build) all green.

The only Medium finding (M1 — documentation-step staging gap that dropped 20 files from audit-1-2 and audit-1-3 commits) is a process-discipline failure that the orchestrator already corrected via commit `4ec6e952`. The fix surface is the documentation template (Recommendation 4) and is non-blocking for Phase 2.

Phase 2 (Pipeline Templates) builds on this catalogue. The catalogue's structural soundness means Phase 2's pipeline-template authoring inherits a stable, demonstrated shape to reference — no schema rework propagates from Phase 1 into Phase 2.

APPROVE. Proceed to Phase 2.
