# Review Fix: Phase 3

## Scope Acknowledgement
- Code findings to fix: **H1, H2** (from human-decision Decision 1)
- Lesson recommendations: **none** (Decision 2 skipped all three L1/L2/L3 candidates)
- Template catalogue recommendations: **none** (Decision 3 skipped all four T1/T2/T3/T4 recommendations)

M1 and M2 were explicitly excluded by the human decision: M1 was judged sufficiently unambiguous in context; M2 is deferred to Phase 5 (disc-5-1 or disc-5-4).

## Complexity Assessment

**Path chosen: Inline fix.**

Rationale: Two findings, both in a single file (`.frameworks/discovery/routes/init/SKILL.md`), both narrowly scoped (H1 = outer-fence delimiter change; H2 = add shell command + rationale to two sub-blocks). No architectural change. No new files. No downstream coordination. The review-fix template's inline-path threshold (≤5 files, 1–3 findings, no architectural change) is satisfied with margin.

No task creation, no sub-phase. No sub-agents spawned.

## Findings Addressed

| Finding | Severity | Status | Notes |
|---------|----------|--------|-------|
| H1: Nested-fence ambiguity in File 2 session.md template (init SKILL.md lines 183–233) | High | Fixed | Changed outer fence from triple-backtick (` ``` `) to four-backtick (` ```` `) on both the opening and closing lines of the File 2 scaffold block. Inner ` ```yaml ` block is now unambiguously nested content. Added a brief disambiguation sentence above the scaffold directing the agent to write "everything between the four-backtick delimiters, exclusive." Inner scaffold content is byte-unchanged. |
| H2: Copy-step prose-only directives lack concrete shell commands (init SKILL.md lines 561–573) | High | Fixed | Added a ` ```sh ` code block with an explicit `cp -r <source>/* <destination>/` command to both the Questions corpus copy step and the Framework definitions copy step. Each new block is followed by a single-paragraph explanation of why the trailing `/*` glob is required (prevents `cp -r source/ dest/` nesting behaviour that would produce `.context/discovery/questions/questions/`). Existing Source/Destination/Mode triplet blocks retained alongside the command — they describe intent, the command prescribes form. |

## Deferred Findings

| Finding | Severity | Reason |
|---------|----------|--------|
| M1: "One markdown file per question" phrasing (line 559) | Medium | Human scoping decision: phrasing judged sufficiently unambiguous in context. Not fixed. |
| M2: `discovery-positioning` entry in routes.md lists 2 of 3 positioning frameworks | Medium | Out of Phase 3 scope. Recorded in review report for Phase 5 (disc-5-1 or disc-5-4) when the positioning skill is authored. Not fixed. |

## Lesson Changes Applied

None. Decision 2 skipped all three candidates. `lessons/index.yaml` is unchanged.

## Template Catalogue Changes Applied

None. Decision 3 skipped all four recommendations. No template file, catalogue entry, or `composition-diagram.md` edit was made. `composition-diagram.md` was not consulted because no template changes occurred; skipping it is consistent with the review-fix template's "If you made template changes" gating.

## Re-Validation

- **Portability grep on edited files** (`.frameworks/discovery/routes/init/SKILL.md` and `.frameworks/discovery/routes.md`):
  `rg -i "wp-component-editor|wce-config|wordpress|wp-admin|npm run|make up|make down|make ps|make isAccessible|docker|site/web/app" .frameworks/discovery/routes/init/SKILL.md .frameworks/discovery/routes.md` → **zero matches**. New `cp -r` command lines and the disambiguation prose introduce no authoring-project identifiers.
- **Framework-count integrity**: `total_frameworks: 13` on line 102 of the init SKILL.md; 13 `- id:` entries in the registry; unchanged by this review-fix. No edits touched File 1's inline YAML.
- **H1 structural re-read (lines 183–235)**: outer four-backtick fence opens at line 185, inner triple-backtick ` ```yaml ` opens at line 209 and closes at line 234, outer four-backtick fence closes at line 235. No ambiguous double ` ``` ` adjacency remains.
- **H2 structural re-read (lines 561–592)**: both copy steps now contain a runnable ` ```sh ` command block with the `/*` glob form, immediately followed by a rationale paragraph. Source/Destination/Mode triplets retained for description.
- **Inline YAML parseability**: The File 1 inline YAML registry block (lines ~100–170) was not edited; no parseability impact. The File 2 nested `yaml` block's content is byte-unchanged; only the enclosing outer fence delimiter changed.
- **Unrelated portability-grep hits elsewhere in `.frameworks/discovery/`**: surface-matched hits under `templates/frameworks/golden-circle.md` and `templates/questions/golden-circle/*.md` are pre-existing Phase 2 content — they contain the author name "Peter Docker" (coauthor of *Find Your Why*), which trips the `docker` regex as a false positive. Not introduced by this review-fix and out of Phase 3 scope.

## Re-Review Recommendation

**Yes** — recommend a Phase 3 re-review.

Rationale: H1 and H2 were both High severity, both touched the init SKILL.md (the phase's primary deliverable), and H2 in particular is the kind of change that a runnable-procedure re-simulation should verify (does the `cp -r source/* dest/` form produce the intended flat `.context/discovery/questions/` tree, not a nested `questions/questions/` one?). The phase-3-re-review can be scoped narrowly: confirm H1 and H2 are RESOLVED, re-check F2 portability grep and F3 framework-count integrity, and optionally re-simulate the copy step end-to-end. Expected effort: well under the initial review's scope.

M1 and M2 are not part of the re-review scope — they were explicitly skipped by human decision.

## Files Modified

- `.frameworks/discovery/routes/init/SKILL.md` — two hunks (File 2 outer-fence change + disambiguation sentence; two copy-step blocks gained `cp -r` command + rationale paragraph)

No other files modified. No git operations performed (orchestrator commits after documentation returns, per review-fix Boundaries).
