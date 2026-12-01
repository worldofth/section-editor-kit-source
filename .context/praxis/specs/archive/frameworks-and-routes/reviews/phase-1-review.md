# Code Review: frameworks-and-routes - Phase 1: Framework tree

## Summary

Phase 1 of the frameworks-and-routes spec built the new `frameworks/praxis/` tree by copying 48 framework-classified files out of `.claude/` and applying per-family path rewrites. The work landed in a single atomic commit (`ce1fa6d0 [far-1-1]: chore - Build frameworks/praxis tree with path rewrites`), produced a 48-row sweep table in the generator handoff, passed all six evaluator phases on iteration 1, and left every `.claude/` source content tree byte-identical to its pre-task state. I independently re-ran the primary stale-path sweep, a `.claude/*` grep across the whole `frameworks/praxis/` tree, the `dirname "$0"` preservation check, and byte-level diffs of seven representative files against their sources. Everything is consistent with what the handoffs claim.

The overall verdict is **APPROVE**. There are no critical or high findings. I have three medium findings (a file-count contract discrepancy between the manifest and the implementation, a `scout/` disposition whose recorded rationale appears to describe contents that don't actually exist on disk, and two pre-existing stale `.claude/worktrees/` comments inside the copied scripts whose correct handling is ambiguous and warrants a human call) plus a handful of minor observations. Lesson alignment for both prescribed lessons (`fix-all-errors`, `sweep-table-in-handoff`) is strong. Several process improvements surface as Template Catalogue candidates.

## Changes Overview

| Area | Files | Lines | Type |
|---|---|---|---|
| `frameworks/praxis/templates/` | 27 | ~3,000 | additive (copied + path rewrites) |
| `frameworks/praxis/references/` | 4 | ~430 | additive |
| `frameworks/praxis/docs/` | 4 | ~1,060 | additive |
| `frameworks/praxis/diagrams/` | 4 | ~800 | additive |
| `frameworks/praxis/scripts/` | 9 | ~900 | additive (byte-identical copies) |
| `frameworks/praxis/routes/` | 0 | 0 | empty dir placeholder |
| Spec bookkeeping (`.claude/specs/frameworks-and-routes/…`) | 9 | ~720 | task-folder + progress records |
| **Total** | **57** | **~8,139 insertions / 6 deletions** | additive migration |

`git diff HEAD -- .claude/templates/ .claude/references/ .claude/docs/ .claude/diagrams/praxis/ .claude/scripts/` returns empty. The additive-migration rule is intact.

## Validation Results

Standard validation array was empty by design (per `tasks/index.yaml` and `task-creation-result.md`: no TypeScript/PHP/browser work). The substitute validation is the evaluator's six-phase migration-sweep plus the primary grep contract from `spec.md`'s acceptance criteria.

Independent re-runs:

- **Primary stale-path sweep** — `rg -n --pcre2 "\.claude/(lessons|templates|references|docs|scripts|config|specs/(?!archive)|diagrams/(praxis|architecture|preview)|context/research|skills/(?!agent-browser))" frameworks/praxis/` returns exactly **one hit**: `frameworks/praxis/templates/generator/skill-implementation.md:33:- **Skills** (`.claude/skills/`): ` — host-layer prose, documented in the sweep table as intentional. PASS.
- **File count** — `find frameworks/praxis -type f | wc -l` → **48**. The manifest's Section F tally says 46 but its A–E per-file enumeration adds to 48 (see finding M1). Implementation matches the per-file enumeration.
- **Directory shape** — 12 subdirectories + root, all expected; `routes/` present and empty; no project-bleed subdirs (no `browser-testing/`, no `scout/`).
- **Dirname preservation** — `rg 'dirname "\$0"' frameworks/praxis/scripts/` matches `.claude/scripts/` byte-for-byte at the two sites that use that pattern.
- **`.claude/` source preservation** — `git status .claude/` clean; content-tree diffs clean.
- **Archive references in diagrams** — all four diagrams' frontmatter `spec:` fields rewritten to `.claude/specs/archive/...`; referenced archive directories exist on disk (`.claude/specs/archive/praxis-v3`, `.claude/specs/archive/praxis-v3.1`).
- **Composition-diagram line 5 wording gotcha** — applied correctly (`diff` shows exactly the one-line wording change).
- **Preserved `.claude/parallel-worktrees/` sites** — 4 expected sites present.

`type-check`, `lint`, `test`, `build`, `browser` are N/A.

## What's Good

The sweep-table discipline came off. The generator's 48-row table in `generator-result-1.md` has all five columns the task-creation-result prescribes (source, destination, families applied, refs remaining, notes), every row cross-references to what `rg` actually shows in the destination file, and every preserved `.claude/` reference is called out with an explicit reason rather than left implicit. Spot-checking three rows (`composition-diagram.md`, `manifest-schema.md`, `worktree-cleanup.sh`) against disk confirmed the table is accurate, not fabricated.

Both non-mechanical gotchas (line-5 wording, frontmatter archive rewrites) were caught and applied correctly on first pass. The Mermaid node label in `template-composition-flow.md` line 65 was an in-the-spirit `fix-all-errors` extension beyond the explicit rewrite families and was documented as a judgement call. Byte-identical copies where no rewrites applied (review templates, base pipelines, several handoff templates, byte-identical scripts) came through cleanly — `diff` against sources returns no output.

The separation of concerns between `generator/file-manifest.md` (authoritative inventory) and `generator/gotchas.md` (non-mechanical rules) is a clean factoring and gave the generator an unambiguous scope. The three gotcha rules all landed.

Shell-script handling deserves a callout: the nine copied scripts are byte-identical to their sources. No shebang was altered. No `$(dirname "$0")` expression was mangled. The internal `.claude/parallel-worktrees/` references were preserved intentionally. The one judgement call (leave `.claude/worktrees/` stale comments as-is) was documented in the sweep table rather than silently modified.

## Section 1: Code Findings

### Critical (0)

None.

### High (0)

None.

### Medium

**M1. File-count contract mismatch between manifest Section F and per-file enumeration (documented deviation).**

The manifest's Section F states "Files copied: 46 (27 templates + 4 references + 4 docs + 4 praxis diagrams + 9 scripts, plus the single composition-diagram.md counted in templates)." The summation is 27+4+4+4+9 = 48, not 46. The explicit A–E per-file enumeration totals 48 files (3 base + 9 generator + 2 evaluator + 3 documentation + 5 handoff + 4 review + 1 composition-diagram = 27 templates; + 4 references + 4 docs + 4 diagrams + 9 scripts = 48). The generator built to 48 (correct per enumeration), documented the deviation in its handoff, and the evaluator accepted it. The review concurs: 48 is the right number, not 46.

But this is a **process finding** about the spec/manifest rather than the implementation. The spec.md states the inventory as "42 templates splitting across framework and context, 30 lessons moving to context, 4 praxis diagrams moving to framework, 8 project diagrams moving to context, 4 docs and 4 references moving to framework, 9 worktree scripts moving to framework, 2 live spec indexes." The Phase 1 scope is "framework templates (base pipelines, generator variants excluding the three project-bleed ones, evaluator variants, documentation variants, review templates, handoff schemas, composition-diagram.md), docs, references, praxis pipeline diagrams, and all worktree scripts" — which per the plan's listing (project-plan.md Phase 1) enumerates 25 framework templates but actually lists 27. The Section F tally repeated that "25" and added everything else to land on 46.

Recommendation: fix both the project-plan.md Phase 1 "25 framework templates" count and the manifest's Section F tally to say 27 and 48 respectively before Phase 2's own sweep logic anchors on the wrong number. The fix is text-only; no implementation change is needed. Document the correction when closing Phase 1 so the pattern ("the per-file enumeration is the authoritative scope; Section F totals are derived and may be wrong") is captured for future migration tasks.

Severity: Medium. It did not block this phase because both the generator and evaluator followed the enumeration over the tally, but Phase 2's evaluator and later grep-sweep contracts could re-anchor on the wrong number unless corrected.

**M2. `scout/` disposition recorded with an inaccurate rationale.**

The generator's handoff section "Discovered surprise: `templates/scout/` directory" states:

> "On inspection, `ls -la .claude/templates/scout/` returned no files — only sub-directories were present (the listing showed `basic-field-types`, `compound-fields`, etc.). These appear to be per-spec task context directories that accumulated under a misplaced path, not template files."

On the actual disk, `.claude/templates/scout/` exists but is empty — `find .claude/templates/scout/ -type f` returns zero results and `ls .claude/templates/scout/` returns nothing. The directory names the generator cited (`basic-field-types`, `compound-fields`, etc.) are spec folder names from `.claude/specs/`, not contents of `.claude/templates/scout/`. The generator appears to have misread an `ls` output at some point.

The **decision** it reached (skip scout/ because the manifest excludes it) is the correct decision under either reading — an empty directory and a directory full of spec-specific subdirectories both belong outside the framework tree. But the recorded rationale points at the wrong evidence, which makes the audit trail misleading.

Additional observation: the scout/ directory itself is empty on disk. The fact that it exists at all is a pre-existing cleanup artefact. This is not Phase 1's problem to solve, but it is an implicit signal for future maintenance. The human-decision step should decide whether the spec wants Phase 1 to update its handoff rationale, leave the misrecorded rationale in place, or raise the scout/ cleanup as a follow-up item.

Severity: Medium (process/visibility). The wrong evidence does not affect disk state but degrades the sweep table's audit value — part of the point of the table is that a future reader can reason about the decisions without re-doing the investigation.

**M3. Stale `.claude/worktrees/` comments in two scripts — no rewrite family covers them, generator flagged but did not rewrite.**

`frameworks/praxis/scripts/worktree-merge.sh` line 7 contains `echo "  worktree-path       Absolute path to the task worktree (e.g. .claude/worktrees/<name>)"` and `frameworks/praxis/scripts/worktree-wp-setup.sh` line 52 contains `# Worktrees live under .claude/worktrees/ within the project, so container path is:`. Both comments are **byte-identical to the source** — they are pre-existing stale references in `.claude/scripts/` that survived the copy verbatim. The generator's sweep table documented both sites explicitly under the scripts' "Notes" columns ("no rewrite family covers them, stale comment, leave as-is; flagged for human awareness").

The decision to leave them was correct per the strictest reading of the gotchas file (no family matches `.claude/worktrees/`). But the effect is that the framework copies now contain references to a `.claude/worktrees/` directory that neither exists in the repo nor is mentioned in the spec's Architecture Overview. Under a `fix-all-errors` reading the comments should either be:

1. Rewritten to match reality (`.claude/parallel-worktrees/`, which is what the harness actually uses), OR
2. Removed entirely if they're stale, OR
3. Logged as a known issue to address alongside the Phase 7 CLAUDE.md rewrite (at which point the scripts' runtime wiring is likely being reconsidered anyway).

The human-decision step should pick one. My recommendation is option 1 (rewrite both sites to `.claude/parallel-worktrees/` for internal consistency) and also fix the sources in `.claude/scripts/` with the same change so the two trees don't diverge. If the spec wants `fix-all-errors` strictly applied to in-scope copy-and-rewrite tasks, this is the right call; if the spec wants to preserve byte-identicality to sources regardless of staleness, leave as-is and surface the fix in a dedicated follow-up.

Severity: Medium. Not blocking, but touches the architectural honesty of the framework copies and the `fix-all-errors` lesson's application. This is also a reasonable human-decision gate — the reviewer flags the issue; the human chooses disposition.

### Low

**L1. Mermaid node label terminology update went beyond a path rewrite.**

`frameworks/praxis/diagrams/template-composition-flow.md:65` changed from `(skills, agents, templates,<br/>reference docs under .claude/)` to `(routes, templates,<br/>reference docs under frameworks/praxis/)`. The generator documented this as a deliberate judgement call in its Deviations section and recorded it in the sweep table. The change also updates terminology (skills → routes, drops "agents") which is more than a path-family rewrite.

For this phase it is defensible — the Mermaid diagram in the *copy* teaches the template-selection flow; if the copy is read at its new location, the terminology in the diagram should reflect the new architecture. The source `.claude/diagrams/praxis/template-composition-flow.md` still has the old terminology (correct — `.claude/` originals are untouched). No action required, just acknowledging this as a subtle non-mechanical intervention.

**L2. `.claude/` source preservation check has one small nuance worth documenting.**

`git status .claude/` in the evaluator's Phase 4 output shows:

```
modified:   .claude/specs/frameworks-and-routes/tasks/far-1-1/handoffs/index.yaml
Untracked files:
    .claude/specs/frameworks-and-routes/tasks/far-1-1/handoffs/generator-result-1.md
    .claude/specs/frameworks-and-routes/tasks/far-1-1/handoffs/process-reflection-generator.md
```

These are all task-folder artefacts under the spec's own tracking tree, which `tasks/index.yaml` meta.rules explicitly allows. The evaluator's output is correct but the discipline is load-bearing: future phase reviews should verify that the *content* trees (`.claude/templates/`, `.claude/references/`, `.claude/docs/`, `.claude/diagrams/praxis/`, `.claude/scripts/`) are untouched — not just that the whole `.claude/` tree is untouched, because the spec's own tracking artefacts under `.claude/specs/frameworks-and-routes/` will always show as modifications during each task.

No finding for this phase (correctly applied). Recorded as a reminder for subsequent phase reviews.

**L3. Evaluator prompt bug: `rg` primary sweep requires `--pcre2` but the prompt-level command does not include the flag.**

From `process-reflection-evaluator.md`:

> "The evaluator prompt Phase 2a command should include the `--pcre2` flag explicitly: `rg -n --pcre2 "..."`. The current command will always fail on first attempt because ripgrep's default engine does not support lookaheads."

This is a defect in the task-author's evaluator prompt, not the generator's output. The evaluator detected and worked around it in one retry. For re-use of the migration-sweep pattern in Phase 6 and beyond, the evaluator template variant should have the `--pcre2` flag baked into the sample command. Captured in Section 3 as a Template Catalogue candidate.

### Process Observations

**Generator friction** (from `process-reflection-generator.md`):

- Read-before-Edit required for fresh copies: the generator had to Read files that it had just copied via `cp` before Edit calls would succeed. Two specific files (`documentation/deviation.md`, `diagrams/feedback-loop.md`) hit this. The generator absorbed the friction and retried; nothing lost. Prompt-level mitigation: add a line to `generator/general.md` (or to the task-specific prompt) noting that files produced by `cp`/`bash` still need a `Read` call before `Edit` lands.
- `replace_all=false` + non-unique `old_string` risk: several files shared identical spec_path example strings. The generator handled each file separately rather than using `replace_all` across files. No failures, but it required deliberate attention. Consider elevating this pattern to a note in `generator/general.md`.

**Evaluator friction** (from `process-reflection-evaluator.md`):

- `rg` lookahead needed `--pcre2` (see L3 above).
- `ls | rg -E '(pattern)'` failed due to a shell-alias collision (`grep` is aliased to `rp` in this user's shell, per `CLAUDE.md`). The evaluator abandoned the pipe and inspected `ls` output directly. No impact on correctness.

**Documentation friction** (from `process-reflection-documentation.md`):

- The `progress/index.yaml` update was permission-denied (expected in parallel mode — orchestrator owns the write). The documentation agent recorded this as a correct design rather than a friction point. No action needed.

## Section 2: Lesson Recommendations

### `fix-all-errors` (weight 3) — prescribed

- **Prescribed**: Yes (`tasks/index.yaml`).
- **Self-reported**: Generator's handoff "Lessons applied" section explicitly describes how the lesson influenced decisions: every file with any `.claude/` reference was scanned, not just ones with obvious need; the Mermaid node label update and the `.claude/worktrees/` stale comments were caught because of proactive scanning; decisions were recorded rather than left implicit.
- **Code evidence**: The sweep catches hold up. Only one sweep hit (the documented host-layer prose in `skill-implementation.md`) survived into the copies. The Mermaid node-label catch (L1) is direct evidence of "fix what you see, don't scope-gate." The `.claude/worktrees/` flag (M3) is the more interesting case — `fix-all-errors` surfaced the issue explicitly but the generator correctly identified "no rewrite family covers this" as a scope boundary and escalated to the human rather than unilaterally rewriting. That is the lesson's correct application: surface and recommend, don't overreach.

**Verdict**: APPLIED CORRECTLY. No recommendation.

### `sweep-table-in-handoff` (weight 2) — prescribed

- **Prescribed**: Yes.
- **Self-reported**: The 48-row sweep table in the generator's handoff is the self-report. It has all the prescribed columns (source, destination, families applied, refs remaining, notes), one row per source file, and explicit notes for every judgement call.
- **Code evidence**: Spot-checking three rows (`composition-diagram.md`, `manifest-schema.md`, `worktree-cleanup.sh`) against what `rg` actually finds in each destination file confirmed the table's accuracy. The table's "refs remaining" column is consistent with disk truth at every site I checked. The three gotcha rows (composition-diagram line 5, praxis diagrams frontmatter, scripts `$(dirname)`) all have explicit Notes. The discovered surprise (`scout/`) has a row with decision and reason.

**Verdict**: APPLIED CORRECTLY, with the one caveat from M2 — the scout/ row's recorded evidence is inaccurate even though the decision is right. Consider this a pattern refinement rather than a lesson violation: when recording a discovered surprise, save the actual command output that justified the decision, not a recollection of it.

### New lesson candidates

**Candidate 1: `manifest-scope-as-authoritative`.** When a spec or task-creation manifest has both a per-file enumeration and an aggregate count, and they disagree, the per-file enumeration is authoritative. Aggregate counts in manifests are summaries that can drift; per-file lists are scope. When they diverge, the generator builds to the per-file list and the evaluator validates against the per-file list — the aggregate is treated as a stale number to fix, not as a scope constraint.

This phase already operated under this rule tacitly (both generator and evaluator did the right thing). A codified lesson would make the pattern transferable to future migration tasks.

Recommendation: **add as a new lesson** in `.claude/lessons/` at weight 2 (or append as a sub-pattern under `sweep-table-in-handoff`). Cross-reference from `generator/file-manifest.md` author guidance when the template is adapted for future migrations.

**Candidate 2: `preserve-byte-identical-or-document-change`.** For copy-and-rewrite tasks, any line in a copy that differs from its source must be explained by a rewrite family or flagged in the sweep table as a judgement call. Byte-identicality is the default; deviations are surfaced. This is the discipline the generator actually followed — the Mermaid node label (L1) was flagged, the `scout/` decision was flagged, the stale comments were flagged. Codifying it would lift the implicit contract into a rule Phase 2, Phase 6, and Phase 8 generators can cite.

Recommendation: **add as a new lesson** at weight 2, or fold into the existing `sweep-table-in-handoff` lesson's description.

## Section 3: Template Catalogue Recommendations

### Task design assessment

The task author (far-1-1 task-creation-result) picked `generator/general.md` as the advisory template, which fit the "markdown/YAML/shell file copying" profile. The React-specific and TypeScript-specific guidance in `general.md` was explicitly called out as not applying. The choice was correct — there is no migration-specific generator template in the catalogue today, and `general.md` with task-specific supplementary material is the right workaround.

The evaluator prompt is a heavy adaptation of `evaluator/prompt.md`. Phase 1 (type-check/lint/test/build) was stripped. Phase 2 (browser) was stripped. A six-phase migration-sweep structure (structural verification, stale-path grep sweep, spot-check rewrite correctness, `.claude/` source preservation, sweep-table audit, qualitative review) replaced the standard qualitative-review phase. This adaptation is extensive enough to suggest it should become its own template variant rather than being re-invented for each future migration task.

Two static context files (`generator/file-manifest.md`, `generator/gotchas.md`) were authored specifically for this task and proved their worth — both were cited by the generator in its reasoning, both landed correctly. The pattern of "authoritative inventory + non-mechanical rules as separate context files" is a strong template-catalogue candidate in its own right.

### Manifest summary

From `tasks/far-1-1/manifest.yaml`:

- Base: `templates/base/standard-pipeline.yaml`
- Steps: `generator/general.md` → `evaluator/prompt.md` → `documentation/standard.md`
- Customisations recorded: four — (1) generator prompt adaptation with explicit file manifest + rewrite table + sweep-table deliverable, (2) evaluator prompt heavy adaptation (Phase 1 stripped, Phase 2 browser stripped, six-phase migration-sweep replaces qualitative-review phase), (3) two static context files authored (`file-manifest.md`, `gotchas.md`), (4) empty `validations` array with the path-sweep discipline living inside the evaluator.

These customisations are exactly the shape of reusable migration pattern. Phase 6 (populate context/praxis) will repeat the pattern on a different file set; Phase 8's end-to-end sweep will re-use the evaluator variant.

### Pattern observations

The four customisations above cluster into three reusable concerns:

1. **Migration-flavoured evaluator** — the six-phase migration-sweep structure with structural verification, stale-path grep sweep, spot-check, source-preservation, sweep-table audit, and qualitative review. Currently inline in this task's evaluator prompt; worth promoting to a template variant.

2. **Static context pairing for scoped copy+rewrite tasks** — `file-manifest.md` (inventory) + `gotchas.md` (non-mechanical rules) as a folder-level convention. Currently one-off for this task; worth adding to the task-folder schema reference as an option.

3. **Sweep-table handoff shape** — the per-file rows with the five prescribed columns. Currently described in prose inside the task-specific generator prompt; worth promoting to a reusable handoff-template variant.

### Specific recommendations

**Recommendation 1: Add `evaluator/migration.md` to the template catalogue.**

A migration-flavoured evaluator variant that keeps the structural verification / grep-sweep / source-preservation / sweep-table-audit / qualitative-review phases and drops the type-check/lint/test/build scaffolding. Include `--pcre2` in the sample rg command (see L3). Update `composition-diagram.md` to list it as the evaluator choice for copy-with-rewrite migration tasks. Future migration specs would reference this directly rather than re-inventing the adaptation.

Estimated effort: 1hr (copy-adapt `evaluator/prompt.md` + catalogue entry).

**Recommendation 2: Add a `sweep-table` variant to `handoff/generator-result.md` or as `handoff/sweep-table.md`.**

Codify the five-column table shape (source, destination, families applied, refs remaining, notes). Document the accompanying "one row per file, including byte-identical copies, with notes for judgement calls" discipline. Cross-reference from the `sweep-table-in-handoff` lesson and from the migration evaluator (Recommendation 1).

Estimated effort: 30min.

**Recommendation 3: Bake the `file-manifest.md` + `gotchas.md` convention into the task-folder schema.**

The `task-folder-schema.md` reference currently describes standard files (manifest.yaml, handoffs/, generator/, evaluator/, documentation/). Add an optional `generator/file-manifest.md` and `generator/gotchas.md` pattern for copy-and-rewrite tasks with scoped inventory. This gives future task authors a named convention to reach for rather than re-deciding how to split scope.

Estimated effort: 15min (schema doc update).

**Recommendation 4: Fix `evaluator/prompt.md` sample rg command to use `--pcre2`.**

Mechanical. Add `--pcre2` to the sample `rg` command that uses lookahead syntax in the evaluator prompt or any evaluator variant. Without the flag, the command fails on first attempt; with the flag, it works on all modern ripgrep installations. This unblocks every future evaluator that uses lookaheads.

Estimated effort: 5min.

**Recommendation 5: Note the "Read-before-Edit after cp" friction in `generator/general.md`.**

One sentence in `generator/general.md`'s "Tool usage" section noting that files produced by `cp`/shell-write still require a Read call before Edit will land. This would eliminate the two retries observed in this task's generator-result handoff.

Estimated effort: 5min.

## Recommendation: APPROVE

Rationale: no critical or high findings; three medium findings all have clear remediation paths (fix the 25/46 counts in spec/plan text, re-record the scout/ rationale, decide on the `.claude/worktrees/` stale-comment disposition). The implementation itself is correct and verifiable — the sweep table is accurate, the gotchas were applied, the additive-migration rule is honoured, both prescribed lessons landed. The medium findings warrant attention before Phase 2 re-anchors on the wrong file-count contract (M1), but they are remediable via text edits and a human-decision call rather than requiring any re-implementation of Phase 1's copy work.

The human-decision step should specifically rule on:

1. Whether to fix the 25/46 counts in `project-plan.md` and `file-manifest.md` now as part of this phase or to defer (recommendation: fix now, before Phase 2 task author anchors on the stale numbers).
2. Whether to rewrite the two `.claude/worktrees/` stale comments in scripts to `.claude/parallel-worktrees/` or leave byte-identical to sources (recommendation: rewrite, with matching source fix; this is the `fix-all-errors` reading).
3. Whether to re-record the `scout/` disposition rationale in the generator handoff (recommendation: add a correction note; the decision was right, the evidence citation was wrong).
4. Whether to act on the Template Catalogue Recommendations (1–5) now, at Phase 999 spec closure, or as a follow-up spec. Low-cost ones (4, 5) can be done now; bigger ones (1, 2, 3) are natural candidates for the review-spec loop after Phase 8.
