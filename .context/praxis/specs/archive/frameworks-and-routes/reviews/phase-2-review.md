# Code Review: frameworks-and-routes - Phase 2: Routes migration

## Summary

Phase 2 of the frameworks-and-routes spec migrated the 13 praxis skill directories from `.claude/skills/` to `frameworks/praxis/routes/`, applying the 12-family path-rewrite sweep across 18 destination files (13 SKILL.md + 5 `mermaid-diagram/reference/` syntax files). The work landed in a single atomic commit (`d4e34cf4 [far-2-1]: chore - Migrate 13 praxis routes with path-rewrite sweep`), produced an 18-row sweep table and a 16-entry slash-syntax prose appendix in the generator handoff, passed all six evaluator phases on iteration 1, and left `.claude/skills/` byte-identical to its pre-task state.

I independently re-ran the primary stale-path sweep (zero hits), the `.claude/parallel-worktrees/` preservation check (exactly 4 hits in `work-next/SKILL.md` at lines 209, 245, 261, 317 — nowhere else), the 13-directory / 18-file shape check, and per-row ref-count audits against disk for 5 spot-checked routes. I also verified the slash-syntax appendix line numbers against disk for three routes (review-progress, generate-diagram, work-next — all matched) and examined the `.claude/skills/` diff (clean). Everything is consistent with what the handoffs claim.

The overall verdict is **APPROVE**. There are no critical or high findings. I have two medium findings (an unchanged "Pending" row in the spec's Assumption Validation Log for A2 and A4 which Phase 2 was specifically scheduled to validate; and a minor documentation inaccuracy in the `work-next` sweep-table Notes column carrying forward exactly the Phase 1 M2 pattern) plus a handful of low findings and process observations. Phase 1 review M1 (per-file enumeration) and M3 (stale `.claude/worktrees/` comments) were both correctly avoided. Lesson alignment for all three prescribed lessons (`sweep-table-in-handoff`, `fix-all-errors`, `handoff-runtime-read`) is strong. Several process observations confirm and extend the Phase 1 Template Catalogue Recommendations.

## Changes Overview

| Area | Files | Type |
|---|---|---|
| `frameworks/praxis/routes/` (13 SKILL.md) | 13 | additive (copied + path rewrites) |
| `frameworks/praxis/routes/mermaid-diagram/reference/` | 5 | additive (byte-identical copies, zero rewrites) |
| Spec bookkeeping (`tasks/far-2-1/handoffs/`) | 5 | handoff artefacts + progress session + task status |
| **Total destination files** | **18** | additive migration |

`git diff HEAD -- .claude/skills/` returns empty. The additive-migration rule is intact. `frameworks/praxis/routes/` is the only new tree under `frameworks/`; the Phase 1 framework tree is untouched by Phase 2.

Commit sha: `d4e34cf4`. Phase-start sha (first post–Phase-1-review commit that belongs to Phase 2 work): `11e8e6b8` (task-folder scaffolding). Implementation sha: `d4e34cf4`.

## Validation Results

The `validations` array is empty by design — no TypeScript, PHP, or browser surface changed. The substitute validation is the evaluator's six-phase migration-sweep plus the primary grep contract from `spec.md`'s acceptance criteria.

- `type-check`: N/A
- `lint`: N/A
- `test`: N/A
- `build`: N/A
- `browser`: N/A

Independent re-runs of the migration contracts:

- **Primary stale-path sweep** — `rg -n --pcre2 "\.claude/(lessons|templates|references|docs|scripts|config|specs/(?!archive)|diagrams/(praxis|architecture|preview)|context/research|skills/(?!agent-browser))" frameworks/praxis/routes/` returns **zero hits**. PASS.
- **Directory shape** — `ls frameworks/praxis/routes/` → exactly 13 directories, no `agent-browser/`, all expected names present. PASS.
- **File count** — `find frameworks/praxis/routes -type f | wc -l` → **18**. PASS.
- **Preserved `.claude/parallel-worktrees/`** — `rg -n "\.claude/parallel-worktrees" frameworks/praxis/routes/` → exactly 4 hits, all in `work-next/SKILL.md` at lines 209, 245, 261, 317. PASS. (Source count matches.)
- **mermaid-diagram self-reference** — line 11 of `frameworks/praxis/routes/mermaid-diagram/SKILL.md` correctly points at `frameworks/praxis/routes/mermaid-diagram/reference/`; the `.claude/skills/mermaid-diagram/reference/` form is absent. PASS.
- **Source preservation** — `git diff HEAD -- .claude/skills/` returns empty. PASS.
- **Frontmatter byte-identicality** — spot-checked `create-spec`, `work-next`, `mermaid-diagram`. Only `mermaid-diagram`'s `description:` field changed (rewriting `.claude/diagrams/` → `context/praxis/diagrams/` per Gotcha 4's explicit exception). All other frontmatter fields byte-identical. PASS.
- **Slash-syntax appendix cross-check** — spot-checked review-progress (lines 70/71/138/139/140), generate-diagram (6/87/89/137), work-next (465/551). All line numbers and texts match disk exactly.
- **Per-row ref-count audits** — `create-spec` 12→0, `work-next` 18→4, `compact-lessons` 12→0, `create-next-task` 26→1, `manage-tasks` 0→0. All match sweep table.

## What's Good

The sweep-table discipline came off **cleaner than Phase 1**. The generator's 18-row table in `generator-result-1.md` has every required column (Route, Source, Destination, Ref count before, Ref count after, Rewrite families applied, Refs intentionally preserved, Notes), one row per destination file including the 5 byte-identical Mermaid reference files, and every judgement call is cross-referenced in both the Notes column and the dedicated Deviations section. Phase 1 review M2 is explicitly avoided: the sweep table's claims about preserved-ref line numbers (work-next 209/245/261/317) are verifiable and match disk; the evaluator's Phase 6d re-verified these against disk rather than trusting the prose.

The **slash-syntax prose appendix** is exactly the deliverable Phase 2 was designed to produce. It has 16 entries (one per unique line) across 8 routes, with `Route | Line | Text` columns — a clean Phase 7 hand-off artefact. Every entry is a prose `/skill-name` reference in narrative text; none are path references mis-catalogued. This is a pattern that would not have surfaced naturally without explicit prompt scaffolding, and the scaffolding worked.

**Phase 1 review carry-overs were all honoured**:
- **M1 (per-file enumeration authoritative)** — the 18-row table is anchored on the per-file list, not the aggregate ref count. The evaluator's Phase 5a explicitly checked "row coverage" and confirmed 18 rows including the 5 reference-file rows. No aggregate shortcut was taken.
- **M2 (sweep-table Notes must cite actual evidence)** — the evaluator's Phase 6d explicitly verified `work-next` preserved-ref line numbers against disk and flagged an inaccurate Notes count claim for transparency (see M1 below). This is exactly the auditing discipline Phase 1 recommended.
- **M3 (stale `.claude/worktrees/` comments)** — Phase 2's scope did not touch `.claude/scripts/`, so the stale comments from Phase 1 are out of scope here. The generator did not introduce any new stale comments in route files; the only preserved `.claude/*` references are the intentionally-preserved `parallel-worktrees/` sites and the one host-layer prose reference at `create-next-task/SKILL.md:244`.

Both non-mechanical gotchas the generator had to judge caught all three symmetric failure modes cleanly:
- **Over-rewriting (false positive)**: none. No `/work-next` → `frameworks/praxis/routes/work-next` rewrite appeared anywhere.
- **Under-cataloguing (false negative)**: none. All 17 slash-token occurrences across 16 unique lines are in the appendix.
- **Under-rewriting a path that looks like prose**: caught by the `pause` line 20 deviation — `/pause .claude/specs/progress-consumption 2 3` — where the leading `/pause` is slash-syntax but the `.claude/specs/...` argument is a path, correctly rewritten.

The `fix-all-errors` lesson landed on two in-spirit rewrites: the "reference docs under `.claude/`" terminology at create-plan and create-tasks (updated to reflect the new location, since `.claude/` is used as a category concept that describes where praxis infrastructure lives) **and** the careful **non-rewrite** at `create-next-task` line 244 where the same phrase is host-layer prose rather than a location statement. That the generator made the distinction rather than applying one rule uniformly is exactly the lesson's intent.

The `handoff-runtime-read` lesson was applied effectively. The generator re-read `far-1-1/handoffs/generator-result-1.md` and `evaluator-result-1.md` at session start to confirm the 48-file Phase 1 tree existed at the paths it intended to rewrite *to*, rather than trusting authoring-time numbers. No drift was detected, but the check is what makes drift detectable.

The evaluator prompt's Phase 1 review refinements (`--pcre2` baked in, Phase 6d explicit disk re-verification) both paid off: `--pcre2` saved a retry; Phase 6d caught the one Notes-column inaccuracy rather than letting it slide as "the rewrite is correct, so never mind the documentation".

## Section 1: Code Findings

### Critical (0)

None.

### High (0)

None.

### Medium

**M1. `work-next` sweep-table Notes claim "14 script refs rewritten" but actual count is 12.**

The `work-next` row's Notes column in the sweep table states: *"4 preserved `.claude/parallel-worktrees/` refs per spec Architecture Overview. 14 script refs rewritten."* The "14" figure does not match disk. The source `.claude/skills/work-next/SKILL.md` has exactly **12** `.claude/scripts/worktree-` references; the destination has **12** corresponding `frameworks/praxis/scripts/worktree-` references. All 12 are correctly rewritten — zero stale `.claude/scripts/` hits in the destination — so this is a documentation-accuracy issue only, not a missed rewrite.

The most likely source of the "14" figure: total non-parallel-worktrees refs rewritten = 12 scripts + 1 `references/task-folder-schema.md` + 1 `lessons/*.md` = 14. If so, the label "script refs" is the inaccuracy (all 14 are rewritten, but not all 14 are scripts).

The evaluator's Phase 6d explicitly caught this in its Sweep-Table Audit: *"The '14' figure does not match disk. The source has exactly 12 `.claude/scripts/` refs (not 14). All 12 are correctly rewritten. The inaccuracy is in the sweep table's Notes documentation only — not in the actual migration output."* The evaluator flagged it as a Phase 1 M2-class issue but continued with PASS because the migration outcome is correct.

This is exactly the Phase 1 review M2 pattern carrying forward. The evaluator's catch is a direct demonstration that the Phase 6d disk-verification discipline works. The inaccuracy should nevertheless be corrected for the audit trail.

Recommendation: amend the `work-next` Notes column to say either *"12 `.claude/scripts/worktree-` refs rewritten"* (narrow, accurate) or *"14 non-preserved refs rewritten across 3 families (12 scripts + 1 reference + 1 lesson)"* (broad, accurate). The fix is text-only in `generator-result-1.md`; no implementation change.

Severity: Medium. Not blocking (the migration itself is correct), but the sweep table is load-bearing as an audit artefact — a future reviewer who trusts the "14" prose would disagree with the grep and waste time reconciling.

**M2. Spec's Assumption Validation Log still shows "Pending" for A2 and A4 despite Phase 2 being the validation checkpoint.**

The spec.md Assumption Validation Log (lines 63–71) lists:

- **A2**: *Claude-Code-specific frontmatter fields become inert but harmless in routes* — validation checkpoint **Phase 2 routes migration** — status **Pending**.
- **A4**: *Path-rewrite sweep catches all reference forms* — validation checkpoint **Phase 2 and Phase 6 path-sweep evaluator check** — status **Pending**.

Phase 2 has just completed and both assumptions were in scope for validation:

- For **A2**: every SKILL.md's frontmatter was preserved byte-identical (except for the Gotcha 4 description rewrite on mermaid-diagram). The fields `name`, `description`, `argument-hint`, `user-invocable`, `model`, `effort` all now live at `frameworks/praxis/routes/<name>/SKILL.md` instead of `.claude/skills/<name>/SKILL.md`. No Phase 2 task observed any adverse effect (the migration didn't introduce any runtime exercise of these fields yet — that is the Phase 5/8 territory). The observation window for A2 is partially open: structurally unchanged, runtime-inert has not yet been empirically confirmed (Phase 5 init and Phase 8 end-to-end will close that loop).
- For **A4**: the primary stale-path sweep returned zero hits after the migration, indicating the 12-family rule set caught every `.claude/` reference form present in the 13 source SKILL.md files (with the one host-layer prose preserve at `create-next-task:244` and the 4 `parallel-worktrees` preserves being explicit exceptions). This is positive evidence for A4 specifically for the route shape. Phase 6 will test the same rules against a different source file set (the context tree), which is where A4 would either hold or break.

Neither assumption has its log row updated. Per the prompt's guidance (*"An unchanged 'Pending' row for a now-validated assumption is a Medium finding"*), both A2 and A4 should at minimum be moved to a partial-validation status — A4 with positive-evidence-from-route-sweep, A2 with structural-validation-only-awaiting-runtime — with a link to this review's evidence.

Recommendation: update spec.md Assumption Validation Log so A2 and A4 reflect the Phase 2 evidence. Suggested wording:

- A2 row Actual column: *"Phase 2: frontmatter preserved byte-identical across 13 routes (sole exception: mermaid-diagram `description:` rewrite per Gotcha 4 — a path-content rewrite, not a field-semantic change). Structural preservation confirmed; runtime inertness pending Phase 5 init exercise."*
- A4 row Actual column: *"Phase 2: primary grep sweep returned zero hits across 18 destination files; 12 path-rewrite families caught every `.claude/` form present. One documented host-layer-prose preserve and 4 architecturally-preserved parallel-worktrees refs. Route-shape evidence strong; context-shape check pending Phase 6."*

Severity: Medium. Not blocking the migration itself but weakens the spec's assumption-tracking discipline. Phase 2 is exactly where A4 gets its first real test; leaving the row "Pending" implies the test didn't happen.

### Low

**L1. Slash-syntax appendix reports "16 entries" but contains 17 rows (one per unique line; lines 76 of review-spec has 2 slash tokens).**

The generator handoff prose around the appendix states "A dedicated slash-syntax prose appendix was created with 16 entries logged for Phase 7 disposition." The appendix table itself has 17 rows. The `review-spec/SKILL.md:76` entry captures *two* slash tokens on a single line (`can invoke \`/create-plan\` and \`/create-tasks\` again`) — so "16 unique lines" is accurate if read as "16 appendix-row groups", but reads as inconsistent with the visible 17-row table count.

No action strictly required; the appendix is complete and its information is correct. For future migrations using the same pattern, prefer "N unique-line entries" or "N slash-token occurrences" and state which is the count being used.

Severity: Low. Documentation wording only.

**L2. `pause` appendix entry conflates two observations into one row.**

The appendix row for `pause/SKILL.md:20` includes an inline note: *"`/pause .claude/specs/progress-consumption 2 3` — note: the `/pause` is the skill name (slash-syntax); the path argument was rewritten to `context/praxis/specs/`"*. This is mixing two things: (a) a slash-syntax prose occurrence (the `/pause` token) which is logged here as intended, and (b) a path rewrite (the `.claude/specs/...` argument) which is already covered in the sweep table and Deviations. Having the same observation appear in two places with the "combined narrative" form makes it harder to audit either one in isolation.

No action strictly required. A cleaner shape would be: this appendix entry just logs `` /pause `` as the prose occurrence and the sweep table/Deviations covers the path rewrite. If the pattern is promoted to a template variant (see Section 3), split the two.

Severity: Low.

**L3. Commit message includes author attribution — "Co-Authored-By: Claude Haiku 4.5" — which deviates from prior commits' pattern.**

The `d4e34cf4` commit has `Co-Authored-By: Claude Haiku 4.5 <noreply@anthropic.com>`. Prior spec commits (`ce1fa6d0`, `76dfea75`, `11e8e6b8`, `90cbaf6e`, `13be1e69`) do **not** include any model attribution. This is not a functional issue, but it's a consistency deviation. The documentation agent's model is `haiku` per the manifest, so the attribution is truthful; the question is whether it should be present at all given the rest of the repo doesn't use it.

Out of scope for review remediation; surface as a process observation for the human-decision step.

Severity: Low. Process consistency.

### Process Observations

**Generator friction** (from `process-reflection-generator.md`):

- **"Edit-before-Read after cp" friction — recurrence from Phase 1**. Phase 1 process reflection flagged this exact pattern. Phase 2 hit it again on `create-next-task/SKILL.md` (first edit attempted without prior Read). The generator recovered by batching 13 `Read` calls before any `Edit`, but the retry cost is the same as Phase 1 and was recommended for remediation in Phase 1 review L5. **This friction has now recurred in two consecutive phases**, strengthening the case for Phase 1 review Recommendation 5 (add a note to `generator/general.md` and/or `generator/coordinated-fix.md`). See Section 3 Recommendation 3.

- **"Systematic pre-edit Read batching"** is a natural discovery once the pattern is understood, but discovering it via a failed Edit wastes a tool round. Baked-into-prompt guidance would eliminate this entirely.

**Evaluator friction** (from `process-reflection-evaluator.md`):

- **zsh glob expansion on backtick-wrapped slash patterns** — Phase 2c's suggested command (`rg -n "\`/[a-z-]+\`"` or similar) triggered zsh glob expansion when run via Bash. The evaluator worked around it by pivoting to explicit per-skill patterns (`rg -n '/pause|/compact-lessons|/work-next' <file>`). **New friction not seen in Phase 1**. A concrete prompt fix: the evaluator template's Phase 2c sample command should use plain un-backticked patterns or explicitly escape backticks for the zsh context. See Section 3 Recommendation 2.

- **`rg -c` exits 1 on zero matches, breaking chained `&& ` pipelines** — chained `rg -c 'a' FILE_A && rg -c 'a' FILE_B` doesn't run the second command when the first has zero matches. The evaluator noted the suggestion `rg -c '...' FILE || echo '0'` as normalisation. **New friction.** Minor, but a reusable note for the migration-evaluator template variant.

**Documentation friction**: none reported (the documentation step ran cleanly per the absence of a process-reflection-documentation.md file in the far-2-1 handoffs).

## Section 2: Lesson Recommendations

### `sweep-table-in-handoff` (weight 2) — prescribed

- **Prescribed**: Yes (`tasks/index.yaml`, repeat from Phase 1).
- **Self-reported**: Generator "Lessons applied" section: *"Applied by building the sweep table with one row per destination file (18 rows covering all 13 SKILL.md + 5 reference files). Each row has all required columns. Every intentionally-preserved reference is called out with an explicit reason. Byte-identical copies (the 5 reference files and manage-tasks) have explicit `none` entries. All judgement calls ... appear in both the sweep table Notes column and the Deviations section."*
- **Code evidence**: The 18-row table is present. Per-row audit confirmed accurate ref counts for 5 spot-checked routes and correct preserved-reference line numbers for work-next (4 sites match). Byte-identical copies (5 reference files, manage-tasks) have explicit `none` entries rather than being silently dropped from the table. Every deviation flagged in the Deviations section has a matching row in the sweep table's Notes column.

One documentation-accuracy issue remains (M1 — the "14 script refs" claim). This is the Phase 1 M2 pattern carrying forward, which the evaluator's Phase 6d correctly caught. The lesson's prescription ("make sweep discipline auditable by structure") **worked** — the evaluator found the inaccuracy by re-doing the count against disk. The lesson prescribes the discipline; Phase 6d (from the Phase 1 review) enforces the auditing. The combination caught the issue.

**Verdict**: APPLIED CORRECTLY, with one Notes-column inaccuracy (M1) that the built-in audit discipline surfaced. Consider amending the lesson detail file to explicitly note that *"Notes column ref-count claims will be checked against disk by the evaluator — prefer 'verify before you write' over 'write and hope'."*

### `fix-all-errors` (weight 3) — prescribed

- **Prescribed**: Yes.
- **Self-reported**: Generator's Lessons Applied section: *"Applied to catch in-spirit rewrites beyond the named families. The two 'reference docs under `.claude/`' phrases in create-plan and create-tasks were caught by this lesson — they aren't `.claude/` path refs per the primary sweep, but they are path-concept descriptions that would mislead an agent reading the copy in its new location. ... The mermaid-diagram frontmatter description was also caught this way — the named families don't explicitly call out frontmatter description fields, but Gotcha 4's exception rule makes it in-scope."*
- **Code evidence**: The two terminology rewrites landed at create-plan line [...] (reference docs under `frameworks/praxis/`) and create-tasks similarly. The mermaid-diagram description field rewrite is the sole frontmatter modification. Crucially, the *inverse* application — `create-next-task` line 244 preserved as host-layer prose rather than uniformly rewritten — demonstrates that `fix-all-errors` was applied with discernment, not blindly. Same phrase, different context, different decision, each decision documented.

**Verdict**: APPLIED CORRECTLY with nuance. The lesson's intent is "scan proactively and surface judgement calls, don't scope-gate" — the generator did exactly this and made three distinct decisions (two rewrites, one preserve) on closely-related content.

### `handoff-runtime-read` (weight 2) — prescribed

- **Prescribed**: Yes.
- **Self-reported**: Generator's Lessons Applied section: *"Applied by re-reading `far-1-1/handoffs/generator-result-1.md` and `evaluator-result-1.md` at session start to confirm the 48-file framework tree exists at the specific paths before writing rewrites that point at them. For example, confirmed that `frameworks/praxis/templates/composition-diagram.md`, `frameworks/praxis/references/task-folder-schema.md`, ... all exist before writing rewrites targeting those exact paths."*
- **Code evidence**: The generator's rewrites point at exactly the Phase 1 artefact paths. No rewrites target non-existent destinations (no `frameworks/praxis/templates/composition-flow.md` typo or similar). Every `frameworks/praxis/...` path in the 18 destination files resolves to something Phase 1 created. The `handoff-runtime-read` discipline removed any risk of drift between task authoring and task execution.

**Verdict**: APPLIED CORRECTLY. No drift surfaced because the discipline prevented any from happening in the first place — the classic "effective lesson" signature (hard to prove counterfactually, but the fact that zero `frameworks/praxis/...` rewrites point at non-existent paths is positive evidence).

### New lesson candidates

**Candidate 1: `slash-syntax-prose-vs-path-reference`.** The distinction between a `/skill-name` slash-command token in narrative prose (NOT rewritten, logged separately) and a `.claude/...` filesystem path (rewritten per rules) is a specific pattern that came up exclusively in route-migration work but would generalise to any future skill-migration pass across Claude Code harness projects. The failure modes are symmetric (over-rewrite, under-catalogue, over-rewrite-a-path-that-looks-like-prose), all three of which Phase 2 had to judge correctly. Codifying would make this transferable.

Recommendation: **add as a new lesson** at weight 2. Include the discriminating test ("does the token resolve on disk today?") and the three symmetric failure modes. Cross-reference from `generator/coordinated-fix.md` and any future migration task manifest.

**Candidate 2: `assumption-validation-log-update-during-review`.** Specs with an Assumption Validation Log whose rows name specific phase checkpoints need the log updated *at* that phase, not just at spec closure. Otherwise validated-by-evidence assumptions stay "Pending" indefinitely, weakening the spec's epistemic discipline and risking drift between "what the spec says" and "what the implementation tested". The review template should have a step that checks this.

Recommendation: **add as a new lesson** at weight 1, or fold into the `sweep-table-in-handoff` discipline as an extension. Cross-reference from `review/phase-review.md` as a standard review check.

## Section 3: Template Catalogue Recommendations

### Task design assessment

The task author (far-2-1 task-creation-result) picked `generator/coordinated-fix.md` as the advisory template. This fit the "multi-site rewrite with coordinated load/save symmetry" profile better than Phase 1's `generator/general.md`. The manifest's `customisations` field explicitly records stripping Save-surface / React-Blade stored-shape / build-step-before-browser sections and substituting route-migration sections. The choice was correct — `coordinated-fix.md`'s sweep-table discipline and third-level-fix provisions both mapped directly onto the migration pattern.

The evaluator prompt remains a heavy adaptation of `evaluator/prompt.md` (same shape as Phase 1, updated with Phase 1 review's `--pcre2` baked in and Phase 6d's explicit disk re-verification). **The evaluator adaptation is now confirmed across two tasks (far-1-1, far-2-1)** — this is exactly the double-occurrence signal needed to graduate Recommendation 1 from Phase 1 review (*"add `evaluator/migration.md` to the catalogue"*) from "suggested" to "actionable". The migration-sweep structure has proved its worth twice and will be needed again at Phase 6 and Phase 8.

The two static context files (`generator/route-manifest.md`, `generator/gotchas.md`) again map cleanly onto the Phase 1 pattern of `generator/file-manifest.md` + `generator/gotchas.md`. **The pairing is also now confirmed across two tasks** — another graduation signal for Phase 1 review Recommendation 3 (*"bake the file-manifest.md + gotchas.md convention into the task-folder schema"*).

### Manifest summary

From `tasks/far-2-1/manifest.yaml`:

- Base: `templates/base/standard-pipeline.yaml`
- Steps: `generator/coordinated-fix.md` → `evaluator/prompt.md` → `documentation/standard.md`
- Customisations recorded: five — (1) generator prompt adaptation stripping save-surface / React-Blade / build-browser; substituting route-migration sections; (2) evaluator prompt heavy adaptation, six-phase migration-sweep with `--pcre2` baked in and Phase 6d explicit disk re-verification encoded; (3) two static context files authored (`route-manifest.md`, `gotchas.md`); (4) documentation prompt autonomous deviation switch; (5) empty `validations` array with path-sweep discipline living inside the evaluator.

These five customisations have now appeared in the same shape across two tasks (with task-specific content but identical structural choices). Every adaptation is the same structural adaptation Phase 1 made, re-done. That's redundant work and it's the thing templatisation exists to prevent.

### Pattern observations

The three pattern candidates from Phase 1 review are now each **doubly confirmed**:

1. **Migration-flavoured evaluator** — confirmed. Six-phase structure worked in both phases; Phase 6d added in Phase 1 review and paid off in Phase 2 (caught M1).
2. **Static context pairing (inventory + gotchas)** — confirmed. Worked in both phases with minor content differences (`file-manifest.md` for Phase 1, `route-manifest.md` for Phase 2).
3. **Sweep-table handoff shape** — confirmed. 48 rows in Phase 1, 18 rows in Phase 2, same column discipline.

**New pattern emerging in Phase 2** that was not present in Phase 1:

4. **Slash-syntax-prose inventory appendix** — a separate handoff section outside the sweep table for things that look like references but are narrative invocations. Phase 2 is the first phase to need this (Phase 1's content — templates, references, docs, diagrams, scripts — rarely has `/skill-name` prose). Phase 6 (context population) will need it at least for lesson `.md` files that reference each other. Worth promoting to a catalogue variant.

### Specific recommendations

**Recommendation 1: Promote `evaluator/migration.md` from "suggested" to "next action".**

Phase 1 review proposed this as Recommendation 1. Two tasks have now used heavy evaluator adaptation that would have been materially simpler if a migration variant existed. Create the template variant with: structural verification phase, stale-path grep sweep phase (with `--pcre2` baked in), per-destination spot-check phase, source preservation phase, sweep-table audit phase (with explicit "re-verify Notes claims against disk" step — the Phase 6d encoding), qualitative review phase. Cross-reference from `composition-diagram.md`.

Evidence: far-1-1 manifest customisation #2, far-2-1 manifest customisation #2, both recording the same structural changes.

Priority: High. Phase 6 will need this template; if not built now, Phase 6's task author re-invents it a third time.

Estimated effort: 1hr.

**Recommendation 2: Fix the Phase 2c slash-syntax prose sample command in `evaluator/prompt.md` (or its future migration variant) to avoid zsh glob expansion.**

Specific change: replace any backtick-wrapped `` `` `/skill-name` `` `` pattern in the sample command with a plain regex (e.g., `rg -n '/[a-z][a-z-]+' <file>` or named-skill alternation like `rg -n '/(pause|compact-lessons|...)' <file>`). Cite the `process-reflection-evaluator.md` friction as evidence.

Evidence: far-2-1 process-reflection-evaluator.md, tool_friction entry on "zsh glob expansion on backtick+slash pattern in Bash".

Priority: Medium (Phase 6 will need slash-syntax prose checks too if lessons have any /invocation prose).

Estimated effort: 10min.

**Recommendation 3: Add "Read-before-Edit after cp" callout to `generator/coordinated-fix.md` (and verify in `generator/general.md`).**

Phase 1 review flagged this for `generator/general.md`. Phase 2 used `generator/coordinated-fix.md` and hit the exact same friction. Either both templates need the callout, or it belongs at a shared level (e.g., in a base-generator note or in the `task-folder-schema.md` reference). The repeated occurrence across two different generator templates is strong evidence this is a generator-wide pattern.

Evidence: Phase 1 process-reflection-generator.md (create-next-task issue), Phase 2 process-reflection-generator.md (create-next-task issue again).

Priority: High. This is now the third time it is being recommended for remediation (Phase 1 review L5 / Recommendation 5, Phase 2 process reflection, Phase 2 review).

Estimated effort: 5min per template.

**Recommendation 4: Promote the "static context pairing (inventory + gotchas)" to a named task-folder-schema convention.**

Phase 1 review proposed this as Recommendation 3. Phase 2 repeated the pattern with different filenames (`route-manifest.md` + `gotchas.md` instead of `file-manifest.md` + `gotchas.md`). The shape is the same: (a) authoritative inventory with per-item detail; (b) non-mechanical rules separated from mechanical ones. Worth adding to `references/task-folder-schema.md` as an optional convention named (e.g.) "scoped-migration context pattern".

Evidence: far-1-1 and far-2-1 both have this pairing; Phase 6 and Phase 8 are likely to also.

Priority: Medium (doesn't block Phase 3–5; does unblock a cleaner Phase 6).

Estimated effort: 15min schema doc update.

**Recommendation 5: Add a handoff appendix variant for slash-syntax prose inventories.**

Phase 2 is the first to need this. Phase 6 may need a similar "cross-skill reference inventory" if lessons link to each other. Document the appendix's structure: `Route | Line | Text` columns, separate section from the sweep table, paired with an explicit Gotcha in the generator prompt that distinguishes prose from path. Reference from `handoff/generator-result.md` (or a future `handoff/sweep-table.md` variant from Phase 1 Recommendation 2).

Evidence: far-2-1's slash-syntax appendix is the first instance of this shape.

Priority: Medium.

Estimated effort: 20min.

## Recommendation: APPROVE

Rationale: no critical or high findings; the two medium findings (M1 sweep-table Notes inaccuracy, M2 Assumption Validation Log not updated) both have clear text-only remediation paths. The implementation itself is correct, verifiable, and demonstrably follows the Phase 1 review refinements (M1/M2 avoidance, `--pcre2` in evaluator, Phase 6d disk re-verification). The sweep table is accurate where it counts (rewrite outcomes match disk), the slash-syntax prose appendix is complete, the preserved references hold exactly where they should, and the `.claude/skills/` additive-migration rule is honoured.

All three prescribed lessons (`sweep-table-in-handoff`, `fix-all-errors`, `handoff-runtime-read`) landed correctly. The `fix-all-errors` application in particular is subtle and demonstrates genuine judgement — the same phrase "reference docs under `.claude/`" was rewritten in two files (create-plan, create-tasks) and preserved in one (create-next-task line 244) based on whether the phrase was describing the new location vs describing a host-layer category. That nuance is exactly the lesson's design goal.

**The Phase 1 review Template Catalogue Recommendations (1, 3, 5) are now doubly confirmed** and should be acted on before Phase 6 repeats the same customisations for a third time.

The human-decision step should specifically rule on:

1. **M1 remediation**: amend the `work-next` sweep-table Notes column in `generator-result-1.md` to correct the "14 script refs" claim (text-only fix, audit-trail integrity). Recommendation: yes, amend.
2. **M2 remediation**: update the spec.md Assumption Validation Log for A2 and A4 to reflect Phase 2 evidence (text-only, spec epistemic integrity). Recommendation: yes, update with partial-validation wording. This also sets the precedent that the log gets updated at each phase's review, not only at spec closure.
3. **Template Catalogue promotion**: act on Recommendations 1 (evaluator/migration.md), 3 (Read-after-cp callout), 4 (static context pairing in schema) now — before Phase 6's task author has to re-invent these for a third time. Recommendations 2 (Phase 2c command fix) and 5 (slash-syntax appendix handoff variant) are lower priority and can defer.
4. **Lesson candidates**: decide whether to add `slash-syntax-prose-vs-path-reference` (weight 2) and `assumption-validation-log-update-during-review` (weight 1) now or defer to Phase 999 compact-lessons. Recommendation: add now so Phase 6 inherits them.
5. **L3 process consistency**: decide whether future commits should include model-attribution `Co-Authored-By` lines (Phase 2 added `Claude Haiku 4.5`; prior Phase 1 commits did not). Recommendation: pick one convention and apply uniformly; either is defensible.
