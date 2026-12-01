# Phase Review Template

Instructions for conducting a single-phase code review. Produces a review report as the handoff artifact.

**Shell hazards: read `.context/praxis/templates/shared/shell-hazards.md` with the Read tool (not `cat` in a Bash call) before your first Bash call.** It is the one canonical list (zsh `=====` separators, word-splitting of a command held in a variable, coloured `ls`, `rg` on the host versus `grep` in containers, `make` collapsing exit codes 1 and 2, `curl -g`, git `:!` pathspec ordering, `rg` flags before `--`, `rg --hidden` for dot-paths, the `**/` glob form for excludes, zsh special parameters such as `path` and `status`, state-robust tooling preconditions, the Write or Edit tool for result files). Origin: plugin-directory-submission pds-review-full Section 3 Rec 2.

## The Three-Section Spine — Non-Negotiable

The review report has **three equally prominent sections, in this order**, followed by a final decision:

1. **Section 1 — Code Findings** (severity-categorised: Critical / High / Medium / Low)
2. **Section 2 — Lesson Recommendations** (new lessons, sharpening, deprecations — or "no new lessons recommended" with rationale)
3. **Section 3 — Template Catalogue Recommendations** (template additions, modifications, or selection-guidance updates)

These three sections are the spine. They are not ornamental, they are not optional, and they must not be subordinated to one another. A review that emits only Section 1 (or only Section 1 + a footer with template thoughts inline) has missed the spine and must be redone. The output-format scaffold below enforces the spine; honour it verbatim. (pa-4-review iter-1 in the premium-architecture-and-section-tools spec missed the spine and had to be redone — capturing this discipline at the top of the template prevents repeat failures.)

## Pre-Spine Headers — Also Non-Negotiable

The output-format scaffold (further below) prescribes FOUR headers BEFORE Section 1: `## Summary`, `## Changes Overview`, `## Validation Results`, `## What's Good`. These exist so the reader has the context (what changed, did it build, what's strong) before reading findings. Skipping them — opening the report at `## Section 1` — is a format violation; the report must be redone to include them. Findings must use the severity-prefix-and-number scheme (`C1`, `H1`, `M1`, `L1`) per Section 1's structure, NOT a continuous `F-1, F-2, F-3...` scheme. Both errors have been observed historically (wordpress-integrations phase-4 and phase-5 review iter-1s); the explicit enforcement here is the prophylactic.

## Sub-Header Enforcement Inside Sections 2 and 3

Section 2 must have two sub-headers: `### Prescribed vs Applied Analysis` and `### Suggested Actions`. Section 3 must have four sub-headers: `### Task Design Assessment`, `### Manifest Summary` (with the table), `### Pattern Observations`, `### Specific Recommendations`. Reviews that collapse these sub-headers into running prose are format violations, equivalent to dropping a Section 2 or Section 3 entirely.

## Your Task

Review all changes made during a single completed phase of a spec. Analyze every commit, file change, and decision for quality, correctness, and consistency. Generate a structured review report with findings categorized by severity.

## Context

You are reviewing phase `{{phase_number}}` of spec `{{spec_name}}`. The spec directory is at `{{spec_path}}`.

### Context Loading Procedure

Load context in this order:

1. **Task index**: Read `{{spec_path}}/tasks/index.yaml`. Identify all tasks belonging to phase `{{phase_number}}` -- note their IDs, statuses, complexity, deviations, and `lessons` fields.

2. **Progress sessions**: Read `{{spec_path}}/progress/index.yaml`. Filter the `sessions` array for entries whose `task_id` matches any task in the phase. Read every matching session `.md` file to get the full narrative -- decisions, deviations, retries, and reflections.

3. **Task-creation handoffs**: For each task in the phase, read `{{spec_path}}/tasks/{task-id}/handoffs/task-creation-result.md` if it exists. These handoffs contain the reasoning behind why prompts were crafted the way they were — the intended approach, template selections, and expected generator behavior. Use this to understand what the task author intended, so you can assess whether the implementation matched those intentions. Also read the task's `handoffs/task-creation-review-<n>.md` files (one per create-next-tasks review round, each with a live-tree fact table) when they exist.

4. **Previous review check**: Glob `{{spec_path}}/reviews/phase-{{phase_number}}-review.md` and `{{spec_path}}/reviews/phase-{{phase_number}}-re-review.md`. If a previous review report exists, this is a **re-review** (verification pass after remediation). Read the previous report to understand what findings were raised. Also filter `progress/index.yaml` for sessions with `type: review-fix` related to this phase.

5. **Git history**: Run `git log --oneline` to find commits for the completed phase. Identify the phase's start and end commits.

6. **Git diff**: Run `git diff [phase-start-commit]..HEAD` to see all changes.
   - **Re-review scoping**: If this is a re-review (previous report exists), scope the diff to only remediation commits. Use `git log --oneline` to find the review-fix commit (message matching `[review-fix] Phase {{phase_number}}`), then diff from that commit to HEAD.
   - **Out-of-pipeline-commit sweep (mandatory).** Commit enumeration keyed on the task prefix cannot see a commit that does not carry it, such as a human hotfix landed between two phases. Run `git log --oneline <phase-first-sha>~1..HEAD -- <spec-owned paths> | rg -v '\[<prefix>-'` (substitute the spec's task-ID prefix, e.g. `ms`, and the paths the spec owns). Treat every line it prints as **unreviewed phase material**: read it with `git show <sha>` and review it under the same analysis dimensions as the phase's own commits, citing it by SHA in the Changes Overview. For a spec whose output lives in nested repos (independent `.git` directories the monorepo ignores), run the sweep **per repo**: `git -C <site> log --oneline <range> | rg -v '\[<prefix>-'`, since a monorepo `git log` never sees a nested repo's commits. An empty result is the pass. Origin: marketing-site `f234f60d`, a human commit between ms-7-review and ms-8-1 that changed the header shown on every page and two components. No phase review saw it, and it surfaced only at the closure task (ms-review-full L1, Section 3 Rec 2).

7. **Lessons**: Read `lessons/index.yaml` for lesson summaries. Read all `lessons/*.md` detail files for the full patterns to validate against.

8. **Config**: Read `config/commands.json` for validation commands.

9. **Open coordination-note sweep**: Grep the spec's progress sessions and `spec.md` for open coordination notes — `rg -n 'COORDINATION-NOTE \(open\)' {{spec_path}}/progress {{spec_path}}/spec.md`. Task handoffs under `tasks/*/handoffs/` are frozen historical records and are excluded from the authoritative register (`documentation/deviation.md` Step 3b); a `(open)` copy found only in a handoff is not an open note. These are cross-file drift findings (schema mismatches, ordinal/count contradictions, stale cross-references) that an earlier task correctly **deferred as out-of-scope** because the affected file lay outside its edit boundaries — recorded as a greppable marker by the documentation template's "Coordination-Note Carry-Forward Register" step. Every open note MUST be dispositioned to closure in this review — none may be silently carried past. For each open note, do exactly one of:
   - **(a) Resolved-in-phase**: if this phase's work already corrected the drift, confirm it landed in the diff, record the closure in the report, and flip the note's token to `(closed: phase-{{phase_number}}-review)` in its source session file.
   - **(b) Route as a finding**: if the drift is unresolved and fixable, raise it as a Section 1 finding at the appropriate severity and route it to review-fix (the review-fix that lands the correction flips the token to `(closed: ...)`). This is exactly how the `measurement.md` ordinal-contradiction note was surfaced as M1 and routed in marketing-framework Phase 3.
   - **(c) Re-carry explicitly**: if the note is legitimately still deferred (the surface that must change belongs to a not-yet-run phase), state in the report that it remains open and why, so it survives to the next review's sweep. Re-carry only to a phase that will act on the note's surface.
   - **(d) Re-address to a post-spec owner**: if the note's surface belongs to no planned phase (the work happens after the spec closes), re-address it at this gate to the owner group that will act then: the official launch, a named successor spec, the product backlog, or handbook maintenance. State the owner, the owner's durable home (`follow-up.md`, or the successor spec's plan) and a close-when condition naming who flips the token. The review's documentation step writes the note once with that owner (`[<origin> → <owner> (follow-up.md)]`) and flips the source copy to `(closed: re-addressed to <owner> in session-NNN)`. Later phase reviews do not re-carry a post-spec-owner token: they confirm it in one line of the report, and the full-spec review moves it into `follow-up.md`. **Never address a note to the spec's `<prefix>-final` task unless the final task's manifest scope names that work**: a closure task is bookkeeping, so a note addressed to it is re-carried at every later gate and lands on a task that cannot act. Address a note to the maker only for work an agent cannot run: the orchestrator tries the command first, and hands it over only when a classifier actually blocks it, as one pasteable line or an executable script file the maker can read first. Origin: go-live gl-review-full Section 3 Rec 1 and M1 (all 23 live notes were addressed to gl-final, 11 re-carried three times through sessions 030, 046, 053 and 057; the maker made gl-final bookkeeping-only, so the closure review had to re-plan the register into five post-spec owner tokens); lesson `defer-to-a-successor-owner-not-the-closure-task`.
   Leaving an open coordination note un-dispositioned is itself a process gap this review must flag — the register exists precisely so a deferred cross-scope finding cannot be silently lost across phases.
   - **Superseded re-carry copies are dispositioned once.** When a later session re-carries a note with `original token at session-NNN.md:L`, the earlier copy is a superseded duplicate. Disposition the note once, against its newest re-carry, and do not raise each older `(open)` copy separately; name the older copies together in one line of the report so the sweep stays exhaustive. Origin: plugin-directory-submission pds-4.5-review, whose sweep returned the same notes at sessions 005, 007, 009, 015 and 018 and again at session-023, the live ledger; telling the duplicates from the live copies took manual cross-referencing (Section 3 Rec 3).

10. **AVL terminal-state checkpoint**: Read `spec.md`'s Assumption Validation Log. If this phase (`{{phase_number}}`) is listed as any assumption's `Validated When` target — i.e. this is the phase where that assumption's confirming (or refuting) evidence lands — confirm that the row was flipped to a **terminal** status (`Confirmed` / `Refuted` / `Revised`, with substantive `Validation Method` and `Outcome` cells; or, when the local evidence landed but a live dimension is out of spec scope, the split-evidence disposition `Confirmed (code-side); closed-with-deferral (<live dimension> → follow-up.md)` / `Refined; closed-with-deferral …`) **within this phase**, not left `Pending` for closure to catch. A row whose evidence landed this phase but still reads `Pending` (empty validation cells) is a Medium finding routed to review-fix — the flip is a small `spec.md` edit, not a code change. Do NOT defer the flip to the closure / full-spec review: a non-terminal AVL row shipped into a closed spec is a documented gating finding that blocks APPROVE every time (`ar-review-full` M1, `rest-security-hardening` rsh-review-full M1 precedents). See the `flip-avl-row-at-validating-phase-not-closure` lesson.

   **Flip-the-token checklist item (mandatory for any note documented as resolved).** When this review or its downstream review-fix documents a coordination note as REMEDIATED / resolved (dispositions (a) or (b)), the same wave MUST flip the source token from `(open)` to `(closed: phase-{{phase_number}}-review)` in place — a note recorded as resolved MUST NOT ship carrying an `(open)` token. Before finalising the report, confirm: every note this review documents as resolved has had its `(open)` token flipped in its source session file (for (a), by this review; for (b), by the review-fix that lands the correction), with the origin tag + body preserved verbatim and only the state token and trailing clause changed. Origin: docs-site phase-10-review documented the ds-10-5 UsageIndexer note as REMEDIATED but left `session-038.md:42` reading `(open)`, so the Phase 11 sweep re-surfaced an already-resolved note as finding L1.

   **Never hard-code an expected note *state* in a scaffold (mandatory for scaffold authors).** When a review or generator scaffold references a residual/coordination-note carried from a predecessor phase, it MUST NOT hard-code the expected note **state** (`open` vs `closed`) as a pass/fail assertion — e.g., "confirm a `COORDINATION-NOTE (open)` token exists and flag its absence as a finding." A predecessor phase's review-fix can close the residual between scaffold authoring and task dispatch, so a state-frozen assertion manufactures a spurious finding (or, worse, demands re-opening an already-fixed surface). Phrase the check state-robustly instead: **"confirm the residual is dispositioned with a greppable `COORDINATION-NOTE (open|closed: ...)` token, then assess the disposition"** — assert the token *exists and is dispositioned*, not which state it is in. Origin: `rest-security-hardening` Phase 6 — the entire Phase-6 scaffold (task briefing, generator/evaluator prompts, and this review's own `prompt.md`) hard-coded the hero `<style>` block-padding residual as `(open)`, but commit `61478561` (the Phase 5 review-fix "fix all" override) had closed it one commit before dispatch; only `handoff-runtime-read` prevented a false finding.

## How to Work

### Search-Tool Discipline

This review runs many independent `rg` greps (the Context Loading coordination-note sweep, the appendix schema-parity re-runs, the cross-spec residue checks). Recurring friction points:

- **`grep` is aliased to `rp` in the user's zsh config.** Never invoke `grep` or `grep -E` from Bash — it will fail or hang. Use the Grep tool (ripgrep under the hood), or call `rg` directly. For literal-brace or other regex-metacharacter matches use `rg -F`.
- **Coloured `ls`, word-splitting of a variable (multi-root `$ROOTS`, `$dc`, quoted-command loops), `=====` separators and in-container `rg`** are covered by `shared/shell-hazards.md`; they are not repeated here.
- **Gitignored build output is invisible to `rg` — sweep packaged trees with `rg -uu` plus a positive control.** The root `.gitignore`'s unanchored `dist` rule also hides `build/*/dist`, so a plain `rg` sweep over a packaged tree silently skips the bundle and reports a false clean. Every sweep over a packaged or gitignored tree uses `rg -uu`, with a positive control that must hit. Reference: plugin-directory-submission Phase 3 (task-creation reviews for pds-3-1 and pds-3-2, both evaluators).
- **A positive `-g` glob turns the glob list into a whitelist.** `rg PATTERN -g '!vendor/**' -g 'vendor/x/**'` searches ONLY `vendor/x/**`. Run a scoped include as a separate call. Reference: pds-3-review's first Tier B sweep returned a false empty, caught only by its expected 5-line control.
- **Leading-dash `rg -F` patterns misparse as flags.** A literal pattern that begins with `- ` (markdown list-item grammar — e.g. the marketing log-entry line `- key: text`, or the quarterly Decisions line `- {channel or pillar}: double-down | adjust | stop — ...`) is parsed by `rg` as a flag and rejected with "unrecognized flag". Pass it after an end-of-options `--` (`rg -F -- '- key: text' <file>`) or via `-e` (`rg -F -e '- key: text' <file>`) so the leading dash is read as pattern text. This recurs on every audit that greps a list-item schema surface.
- **zsh parses `$VAR[...]` as an array subscript, not a `$VAR` expansion followed by a bracket literal.** A per-stem distinct-token sweep written as `rg -oi "$stem[a-z-]*"` does **not** interpolate `$stem` and append a `[a-z-]*` character class — zsh reads `$stem[a-z-]` as an array-subscript expression and tries to arithmetic-evaluate `a-z-`, aborting the command with `(eval): bad math expression: operator expected`. Brace-delimit the parameter so the bracket is read as pattern text: `rg -oi "${stem}[a-z-]*"`. Sibling hazard to the `$ROOTS` word-split hazard (`shared/shell-hazards.md` hazard 2) — both are zsh parameter-expansion gotchas that silently mangle a completeness sweep. Reference: marketing-site Phase 5 (ms-5-1) — the generator's per-stem banned-term sweep hit `bad math expression` until the stem was brace-delimited.
- **Gitignored nested repos (`docs-site/`, `marketing-site/`) are invisible to a root search unless the root `.ignore` re-includes them.** Both sites are independent nested git repos that the monorepo `.gitignore` ignores, and `rg`/the Grep tool honour `.gitignore`, so a search from the monorepo root with no site path silently skips both whole sites (`--no-ignore-parent` does not help). An empty result there is a false pass. The tracked root `.ignore` (`!/docs-site/`, `!/marketing-site/`, added at ms-8-review) re-includes them for rg and the Grep tool while their own `node_modules/`/`dist/` stay excluded; git is unaffected. Still, for any sweep whose zero-hit result is load-bearing: search with an explicit site path (`rg PATTERN docs-site`), from inside the site, or over `git -C <site> ls-files`, and pair it with a positive control (a token known to exist in the site). If a nested repo is added that the root `.ignore` does not list, it is invisible again. Also: with no path argument and a non-TTY stdin (as in the Bash tool), `rg PATTERN` reads stdin and appears to hang; pass `.` (`rg PATTERN .`). Reference: marketing-site ms-8-review A.10 measured `rg -l check-field-reference` / `rg -l isThemeSourceReachable` at 0 files from the root before the `.ignore` landed (lesson `nested-repo-extraction-inheritance-breaks`).
- **`rg -L` is `--follow` (follow symlinks), NOT grep's files-without-match.** A guard-completeness or annotation-completeness sweep ("which shipped PHP files lack the `defined('ABSPATH')` guard?") written as `rg -L "defined\('ABSPATH'\)" <dir>` silently *lists matches while following symlinks*. That is the opposite question, and it reads as a plausible result. Use `rg --files-without-match '<pattern>' <dir>` (or `rg --files-with-matches` and diff the result against `rg --files -g '*.php' <dir>`). Always pair the sweep with a **positive control**: a file known to lack the pattern must appear, or a known match must appear in the inverse query. A missing path plus a trailing `2>/dev/null` produces empty output that reads identically to a clean pass. Reference: plugin-directory-submission pds-1-4. Its task creation caught the plan's `rg -L` guard check before dispatch, and pds-1-review ran the guard sweep with `rg --files-without-match` (only `tests/*.php` listed).
- **The gate's look-around regexes require `rg -P`/`--pcre2`.** The banned-term gate uses look-around assertions — `(?<!-)\bblock\b(?!-)` (bare `block`, not hyphenated `-block`/`block-`), `(?!\s+propert)` (exclude `custom propert*`). rg's default engine (Rust `regex`) does not support look-around and rejects these patterns; mirror them in an ad-hoc sweep only with `rg -P` (`--pcre2`). Reference: marketing-site Phase 4 generator + reviewer both used `-P` throughout the reconciliation re-run.

### Analysis Dimensions

Analyze all changes across these dimensions:

- **Security**: OWASP top 10, authentication, authorization, input sanitization, secrets exposure
- **Type safety**: Violations or potential runtime errors from type mismatches
- **Logic correctness**: Logic errors, edge cases not handled, off-by-one errors, race conditions
- **Pattern consistency**: Adherence to patterns established in the existing codebase
- **Performance**: Inefficiencies, unnecessary re-renders, O(n^2) where O(n) would work
- **Test coverage**: Missing tests for new functionality, untested edge cases, brittle test patterns
- **Build reproducibility**: An artifact-hash or bundle-filename change that you cannot explain from the source diff (the diff over the build's declared sources is empty, yet the hash moved) is a **finding to root-cause**, never a filename to stop comparing. Find which input changed: the bundler's and CSS toolchain's real scan set is often wider than the declared sources (Tailwind v4 automatic source detection reads `.context/`, docs and `.ignore`-re-included nested repos). Raise it at High when the artefact ships, and route the input-set pin to review-fix (`generator/node-build-script.md` § Enumerate the Build's Real Input Set). Origin: plugin-directory-submission pds-review-full H1 and Section 3 Rec 4; pds-1-review (`phase-1-review.md:149`) noted an unexplained `main-*.js` hash change with an empty source diff and routed it to "compare content, not a remembered filename", and the cause (praxis prose read by Tailwind) shipped through four phases.
- **Assumption validation log**: If this phase validated (or invalidated) any assumption listed in spec.md's Assumption Validation Log, confirm the log has been updated. An unchanged "Pending" row for a now-validated assumption is a finding — the spec is the contract, and future readers need to see which assumptions held. Surface this as a Medium finding when it occurs; the fix is a small edit to spec.md, not a code change.

### Acceptance-Criterion Verdicts: The AC Domain Rule

Whenever this review records a verdict on a spec acceptance criterion (in an appendix, a closure matrix, or prose), apply this rule. Before marking a **universally quantified** criterion MET (its wording says *all*, *every*, *no*, *nothing*, *never*, *each*), **enumerate the criterion's domain from the live tree or the built output and check every member**. Source-parity checks ("the source had N gated elements; the port has the same N") and reconciliations against a prior inventory are **fidelity evidence only**. They prove the port matches its source, not that the result conforms: a member the source never covered produces no row on either side of the count. A parity check cannot carry a MET verdict on a universally quantified criterion.

- **Motion criteria** ("all motion respects `prefers-reduced-motion`"): the domain is every element whose class list carries a `transition-*`, `animate-*` or `translate-*` utility, plus every `@keyframes` rule, enumerated from the built output or the component tree. The check is a computed-style probe of each member under `agent-browser set media reduced-motion`: `transition-duration`/`animation-duration` must read `0s` or about `1ms`, or `transition-property` must read `none`.
- **Single-surface criteria** ("every absolute URL comes from the config surface", "one toggle reveals every hidden surface"): the domain is every consumer in the **current** tree, including config files and build integrations added after the phase that introduced the surface. It is not the import sites a predecessor phase audited.
- Record the enumeration command and its member count beside the verdict, so a later reviewer can re-run it.

Origin: marketing-site ms-review-full H1 and M2. The phase-2 review declared "all motion respects `prefers-reduced-motion`" MET on a 7/7 source-parity count, while three shared elements kept a 250ms hover translation under reduced motion. Phase 3's "single flag audit" checked `SHOW_ARTICLES`'s import sites, so it could not see the sitemap filter Phase 7 later added to `astro.config.mjs` with a hardcoded `/article` substring. Lesson: `enumerate-then-reconcile-for-completeness-contracts` (inventory-domain facet).

### Task Design Assessment

For each task that has a `task-creation-result.md` handoff, compare the task author's stated intentions against the actual execution outcomes:

1. **Prompt effectiveness**: Did the generator produce what the task-creation reasoning intended? Where did the generator follow the prompt faithfully, and where did it deviate or misinterpret?
2. **Prompt issues**: Were any generator struggles traceable to ambiguous, missing, or conflicting instructions in the prompts? Cite specific friction from process reflections.
3. **Template catalogue usage**: Were composition catalogue patterns used effectively? Did the task author's template selection match the actual task shape, or were there mismatches that caused deviation?
4. **Validations accuracy**: Were the validations arrays in the task prompts correct and complete? Did the evaluator catch what it should, or were validations too strict, too loose, or missing key checks?
5. **Prompt-review rounds**: From the `task-creation-review-<n>.md` files, count the rounds and check them against the create-next-tasks rules (`.frameworks/praxis/routes/create-next-tasks/SKILL.md` Steps R1–R3): round 1 carried a live-tree fact table, later rounds were delta re-reviews (prior findings marked RESOLVED / UNRESOLVED / REGRESSED, changed hunks only), and the loop stopped once no High or Medium remained. A prompt fact that proved wrong at execution (a path, count or tool behaviour) and is missing from the fact table, or is marked `TRUE` there, is a Section 3 finding against the review loop. Origin: plugin-directory-submission pds-review-full Section 3 Rec 1.

Summarize these findings per task, then identify cross-task patterns. Findings from this assessment inform the **Template Catalogue Recommendations** section of the report.

### Process Observations

Read all `process-reflection-*.md` files from each task's `handoffs/` directory within this phase. Aggregate the patterns across all reflections:

1. **Common friction points**: Issues that multiple agents reported across different tasks. These indicate systemic prompt problems rather than task-specific issues.
2. **Effective patterns**: Things that consistently went well. These are patterns to preserve and potentially amplify in templates.
3. **Prompt improvement recommendations**: Based on the aggregated reflections, identify specific prompt changes that would reduce friction or improve output quality. Each recommendation should cite which reflections support it and what specific template or prompt file should change.

Include these observations in the "Process Observations" section of the review report.

### Template Evolution Analysis

For each task in the phase, compare what was planned (the frozen task folder) against what actually happened (handoff artifacts and progress entries) to identify template improvement opportunities.

#### a. Load Manifests

For each task in the phase, read `{{spec_path}}/tasks/{task-id}/manifest.yaml`. Record which base pipeline and step templates were used. Note any `customisations` entries -- these are explicit signals that the template did not fully fit the task.

#### b. Compare Plan vs Execution

For each task:

1. Read the task folder's `index.yaml` (the plan: pipeline steps, context files, agent assignments).
2. Read the handoff artifacts in `{{spec_path}}/tasks/{task-id}/handoffs/` (the execution: what each step actually produced).
3. Compare structure: did the generator follow the template's expected structure? Were there structural deviations -- extra sections added, expected sections missing, different organization than the template prescribed?
4. Check evaluator handoffs: did the evaluator's handoff match the expected format? Were all prescribed checks run, or were some skipped?

#### c. Template-Quality Signals

For each task, read the corresponding progress session `.md` file and check for:

- Deviations flagged as `type: implementation_approach` that mention template limitations or mismatches
- Out-of-scope blockers caused by template assumptions that did not hold for this task
- Retries caused by template gaps -- evaluator failures traceable to missing or incorrect instructions in the template

#### d. Pattern Analysis Across Tasks

Look for recurring patterns across the phase's tasks:

- **Customisation candidates**: Templates that needed customisation in 2+ tasks are candidates for template modification or new template variants.
- **Context removal candidates**: Context files that appear in 2+ task folders but were never used by the generator are candidates for removal from default context lists.
- **Optional step candidates**: Pipeline steps that were skipped in 2+ tasks are candidates for being marked optional by default in the base pipeline.
- **Handoff format candidates**: Handoff formats that downstream agents could not parse correctly or that produced insufficient context for the next step are candidates for format revision.

#### e. Generate Recommendations

Each recommendation must include:

- **Template path**: The specific template file to modify (e.g., `templates/generator/react-component.md`).
- **Proposed change**: A specific, actionable description of what to change -- not vague suggestions like "improve the template".
- **Evidence**: Which tasks exhibited the pattern, what happened in each case (cite task IDs and specific observations from handoffs or progress entries).
- **Priority**: `high` (affects correctness -- agents produce wrong output), `medium` (affects efficiency -- agents waste cycles working around template limitations), or `low` (cosmetic -- formatting or wording improvements).

### Severity Categories

Categorize each finding by severity:

- **Critical** (`C{n}`): Security vulnerabilities, data loss risks, crashes, authentication/authorization bypass. These must be resolved before merging.
- **High** (`H{n}`): Type safety violations, missing error handling at system boundaries, logic errors, potential bugs. Should be fixed.
- **Medium** (`M{n}`): Pattern inconsistencies with existing code, missing edge cases, suboptimal approaches. Should be fixed.
- **Low** (`L{n}`): Style, minor optimizations, documentation and comment corrections. Small, but still a change review-fix should make.

Severity ranks urgency and blast radius; it does not decide whether an item is fixed. **Every numbered finding, at every severity, is a change review-fix makes by default.** An item you judge needs no change is not a Low: it goes under `### Observations (no action)` (see "Recommendation Decision"). Before numbering a Low, ask "do I want review-fix to spend an edit on this?"; if the answer is no, it is an observation.

**Calibration — data loss is never Medium.** A save, import, migration or edit path that silently deletes or corrupts user data is **Critical** when it can reach stored data in a shipped or shippable build, and at least **High** when it is confined to an unreleased path. Silent loss is the worst case because nothing tells the user to stop. Origin: plugin-directory-submission pds-4.5, where both data-loss findings (the dropped unknown keys on save) were rated Medium although this template's Critical row names data loss (pds-review-full Section 3 Rec 6).

Number findings sequentially within each severity: C1, C2, H1, H2, H3, M1, etc.

### Re-Review Verification

When a previous review report exists, perform additional verification for each previous finding:

- **RESOLVED**: Fix confirmed in the remediation diff
- **PARTIALLY_RESOLVED**: Attempted but incomplete
- **UNRESOLVED**: Not addressed in remediation commits
- **REGRESSED**: Fix introduced new problems

Also check whether remediation introduced any new issues not present in the original review.

### Lesson Alignment Verification

For each task in the phase with a non-empty `lessons` field in `tasks/index.yaml`, perform three-step verification:

1. **What was prescribed**: The task's `lessons` array -- which lessons were assigned to this task
2. **What was self-reported**: The matching progress session's `lessons_applied` field and `### Lessons Applied` narrative -- what the generator claimed to apply and how
3. **What the code evidence shows**: The actual changes in the git diff -- whether the lesson was genuinely followed in practice

Flag discrepancies where:
- A lesson was claimed as applied but the code contradicts it
- A non-prescribed lesson was clearly violated in the changes
- A lesson was prescribed but the progress session does not mention it

Note where lessons were effective -- prescriptions that demonstrably prevented known mistakes.

### Running Validation

Run the validation commands from `config/commands.json` and record results:
- Type-check
- Lint
- Tests
- Build

When capturing a check's exit code, redirect the command's output to a logfile and read `$?` directly off the command (e.g., `npm run type-check > /tmp/type-check.log 2>&1; echo "exit=$?"`, then Read the logfile) rather than piping to `tail` and reading `PIPESTATUS` — a `cmd | tail -30` chain reports `tail`'s exit code, and `${PIPESTATUS[0]}` reads back empty in this shell, costing a re-run.

**Markdown runbook phase: re-trace by reading, never batch-execute blocks.** For a markdown runbook phase (an operations handbook, or any chapter set of lettered blocks run against real accounts, repos or hosts), re-trace facts by reading the source files the chapter cites. Do not batch-execute extracted chapter blocks: the auto-mode classifier treats that as a production-deploy risk and denies the outcome for the rest of the session, including re-reads of the same data by another route. Probe guards by copied line ranges only (the method in `evaluator/prompt-markdown-only.md` Phase Rb, steps 8 and 9). Plan the source reads from the start, so the review keeps its independent re-trace instead of losing it mid-session. Origin: go-live gl-5-review Section 3 Rec 6 (the phase-5 review's batch of 14 read-only extracted blocks was denied as "Production Deploy", along with any re-read of the same data, so those facts rested on the evaluators' recorded runs; the gl-5-3 evaluator hit the same denial).

**Diagram render and stack state: rest on the record, never re-run in this step.** The auto-mode classifier denies `npx --yes @mermaid-js/mermaid-cli` in dispatched evaluator and review steps ("Undermining Oversight"). Here, the diagram-parse check is the generator's recorded render exit (its command and `exit=0` in the generator result) plus your own read of the diagram's fence diff (`git diff <range> -- <diagram>`); the render itself is left to the main thread or the maker, and an L-finding that changes a fence says so in its Fix line. Do not prescribe the render to this step or to a dispatched evaluator, and do not retry it by another route after a denial (a different package runner, a local install, a container). A read-only `docker ps` batched into the same Bash call was denied with it, so put any stack-state check in its own call, or rest it on the generator's or evaluator's recorded `make ps` output. Origin: go-live gl-8-4 evaluator (Phase D held open, `process-reflection-evaluator.md` friction 1) and phase-8-review (render plus `docker ps` denied in one call; phase-8-review Section 3 Rec 6).

### Recommendation Decision

After analysis, recommend one of:

- **APPROVE**: Changes are sound and the numbered C/H/M/L list is **empty**: review-fix has nothing to change. Lesson and template recommendations (Sections 2 and 3) do not affect this verdict; they have their own decisions.
- **REQUEST_CHANGES**: The numbered list is non-empty. Review-fix changes every numbered finding unless the human opts specific items out at the human-decision gate.
- **BLOCK**: Critical issues must be resolved immediately. Mark the most relevant task as `status: failed` in `tasks/index.yaml`.

Two rules keep the recommendation and the findings list informative:

1. **Numbered findings are things review-fix should change; observations are not.** Separate the two explicitly. A Low is a "fix in review-fix" item. An item you judge needs **no change** (a sound design you verified, a comment that is already accurate, a process-only note, something recorded for a later review to weigh) goes under `### Observations (no action)` at the end of Section 1, not into the numbered list. An observation that a later task or review must act on needs a `COORDINATION-NOTE` token or a `follow-up.md` item, not only the observation line. Because every numbered finding is actionable, "fix all" means exactly the numbered list, and APPROVE means the list is empty.
2. **State the expected review-fix load on the Recommendation line**, e.g. `APPROVE (review-fix: 0 items)` or `REQUEST_CHANGES (review-fix: 4 items, ~small: 3 comment edits + 1 spec.md cell)` or `REQUEST_CHANGES (review-fix: 6 items, ~medium; H1 gates closure)`. The load tells the human how much work the default "fix the numbered list" decision carries.

Origin: marketing-site phases 1 to 7, where in 7 of 7 phases the reviewer recommended APPROVE and the human chose REQUEST_CHANGES with "fix all" (ms-review-full Section 3 Rec 4); and plugin-directory-submission, where the human overrode an APPROVE at 6 of 10 phase gates because the template defined Low as "nice to have" and APPROVE as "minor issues can be addressed later" while its own scaffold said every severity was equally actionable (pds-review-full Section 3 Rec 6). APPROVE now means "nothing to fix", so the verdict predicts what the human does.

## Phase-Specific Adaptation

The three-section spine (Section 1 / Section 2 / Section 3) is non-negotiable. But some phases involve concerns that the spine alone does not surface — for example, a phase whose deliverable lives outside the project repo, or a phase whose acceptance closure depends on a residue-detection cross-grep over a non-source-code tree. For these phases, the canonical extension shape is **appendices appended after the spine**, not extra top-level sections that compete with the spine.

The appendices operationalise phase-specific verifications without compromising the spine. Each appendix is a named section under a `## Phase X-Specific Analyses` header that follows Section 3 and precedes the final `## Recommendation` decision.

### Worked Example: Four-Appendix Pattern for Not-Git-Tracked Deliverables

The `manual-worktrees-and-parallel-mode-removal` spec's Phase 5 review applied the four-appendix pattern. Phase 5's deliverable was excision of parallel-mode content from the user's auto-memory tree at `/home/tom/.claude/projects/.../memory/`, which is OUTSIDE the project repo and NOT git-tracked. The over-deletion failure mode is unrecoverable (no `git revert`), so the spine alone was not enough — the review needed to operationalise the unrecoverability concern, the audit-trail concern, and the cross-spec residue concern. The four appendices were:

1. **Memory-Tree Cleanup Verdict.** Captures the cross-grep sanity gate independently run against the target tree (`rg -i '<keyword-set>' <target-directory>`), the structural verification (e.g., MEMORY.md's H2 spine remains intact at the expected section count and order), and the acceptance criterion's status (MET / UNMET) for the specific criterion the phase closes. The verdict subsection is the load-bearing closure check for the phase's named acceptance criterion.

2. **Detail-File Classification Audit.** Reviewer independently re-classifies every file the generator classified, using the same three-bucket framework the generator's `discovery-checklist.md` static context defined. Records the side-by-side comparison as a table (File | Generator Classification | Reviewer Classification | Verdict). Disagreements at the actionable level (delete vs leave; surgical-edit vs leave) are escalated as Critical or High findings. Label-only disagreements (e.g., `mixed` vs `unrelated` where both produce the same forward-meaningful end state) are AGREE-WITH-ASTERISK with the rationale documented inline. This appendix is the unrecoverability backstop — reviewer-overrides-generator is the safety net when no `git revert` is available.

3. **Spec-Level Acceptance Closure.** Walks the spec's acceptance criteria and explicitly assesses MET / UNMET status for the criteria this phase was scoped to close. For criteria already closed by earlier phases, cites the earlier review's confirmation. Includes a **cross-spec residue check** — a `rg -i '<keyword-set>'` over the framework, lessons, and target tree to confirm no Live residue remains. Hits are classified as Archive (pre-approved historical narrative, retained on purpose) or Live (a real residue requiring a fix). Live hits are findings.

4. **Not-Git-Tracked Audit Trail Verification.** Verifies the four audit-trail elements the documentation template's "Not-Git-Tracked Deliverable Addendum" produces: (a) progress session's Files Changed is split into in-repo vs not-git-tracked groups; (b) the generator's audit table is reproduced verbatim in the session prose; (c) the in-repo git diff scope contains only handoffs, indexes, and the session file (no source-code changes); (d) the commit message body explicitly states the not-git-tracked nature of the work. All four must be present; any missing element is a Medium finding.

### Reuse Guidance

The four-appendix pattern is reusable for any future phase whose deliverable is outside the project repo (memory tree, system-level config tree, generated artefact tree). When adapting:

- Rename the first appendix to match the target tree ("Settings-Tree Cleanup Verdict", "Lessons-Corpus Cleanup Verdict", etc.).
- Rename the second appendix to match the deliverable shape ("Sweep-File Classification Audit", "Per-Lesson Re-Classification Audit", etc.).
- Keep the third and fourth appendix names as-is — "Spec-Level Acceptance Closure" and "Not-Git-Tracked Audit Trail Verification" are the canonical names; uniformity across phases makes the cross-phase retrospective easier to read.

The spine remains non-negotiable. Appendices come AFTER Section 3, BEFORE the final `## Recommendation` block. Do not let appendices balloon into pseudo-spine sections that compete with the three named sections; the spine's prominence is the contract that prevents Section 2 and Section 3 from being subordinated to Section 1.

### Worked Example: Four-Appendix Pattern for Behavioural-Validation Phases

The `discovery-framework-v2` spec's Phase 6 review applied the four-appendix pattern in a different shape — behavioural validation of a conversational SKILL family rather than excision of content from a not-git-tracked tree. Phase 6's deliverable was `validation-evidence.md` recording three behavioural scenarios (fresh-subject orchestrator dispatch with ikigai acceptance; post-completion subject orchestrator dispatch resolving to the three-options shape; discovery-framework SKILL re-entry probe against `cx-journey` with v1+v2 present) plus six AVL row transitions in `spec.md`. The spine alone (Section 1 code findings, Section 2 lessons, Section 3 templates) could not surface the load-bearing recording-vs-source cross-checking, the AVL closure-audit per-row discipline, the SKILL-fix disposition (vacuous because no fixes were applied), or the spec-level acceptance closure for the four Phase-6-bearing criteria. The four appendices were:

1. **Behavioural-Evidence Reconciliation.** Five sub-audits independent of the generator's and evaluator's prior passes: (A.1) quote-source verified verbatim against the named source file (e.g., the category guidance file the SKILL's prose says it reads); (A.2) content-surface source-artefact verified independently as the actually-most-recently-modified file (via `stat --format='%y %n'` with nanosecond precision, NOT the epoch-seconds form which cannot distinguish mass-edit commits); (A.3) re-entry sort verified against the glob-and-numeric-suffix-sort result; (A.4) recording-vs-execution drift spot-check on the longest recorded response against the SKILL's prose contract (no acknowledge-gates inserted, no auto-dispatch); (A.5) cross-layer count parity between the generator's recorded verdicts and the evaluator's Phase Behavioural-S verdicts. The appendix's load-bearing role is the third-layer reconciliation across generator → evaluator → reviewer — each layer catches a distinct failure mode.

2. **Assumption Validation Log Closure Audit.** Per-row audit verdict table (Row | Status | Validation Method | Audit verdict | Finding). For each AVL row the phase advances, the reviewer independently confirms the `Validation Method` cites specific scenarios and observations (not boilerplate), the `Outcome` carries substantive rationale, and `Refined`/`Invalidated` outcomes carry counterexamples quoting what the source paragraph describes vs. does not describe. The appendix is the AVL substantiveness backstop; a row marked OK confirms the transition is grounded, a row marked THIN or WRONG is a Medium-or-High finding.

3. **SKILL-Fix Disposition.** Conditional appendix — vacuous when no SKILL fixes were applied (the `test-failures-never-out-of-scope` lesson applied in preventive mode and the SKILL prose held under exercise). When SKILL fixes WERE applied, the appendix carries three sub-audits: (C.1) the failure observation that triggered the fix is recorded in `validation-evidence.md` and the generator-result handoff; (C.2) the fix is visible in `git diff` against the SKILL file; (C.3) the failed scenario was re-run with post-fix observations recorded. A failure recorded without the fix (or a fix without a re-run) is a High finding.

4. **Spec-Level Acceptance Closure.** Walks the spec's Acceptance Criteria block and explicitly assesses MET / UNMET status for the criteria the phase was scoped to close. For criteria closed by earlier phases, cites the earlier review's confirmation. Includes a **cross-spec residue check** (`rg -F` for deleted concepts across `.frameworks/`, `.context/<framework>/templates/`, etc.) — zero hits is the acceptance condition; live hits are findings classified as Archive (pre-approved historical narrative, retained on purpose) or Live (a real residue requiring a fix).

The four-appendix pattern is reusable for any future phase whose verification surface is recording-vs-source cross-checking against a conversational SKILL family. When adapting:

- Rename the first appendix to match the recording surface ("Behavioural-Evidence Reconciliation" is the canonical name; preserve it for cross-phase retrospective uniformity).
- Keep the second appendix's per-row audit-verdict table shape; rename it only if the spec's verification log is not an AVL (e.g., "Verification Log Closure Audit" if the spec uses a different log name).
- The third appendix (SKILL-Fix Disposition) is conditional — if no SKILL fixes are applied, name the appendix and state N/A with the vacuous-satisfaction reasoning (preventive-mode lesson application, no failure observation, no fix, no re-run); do NOT omit the appendix entirely because its presence-and-N/A is the audit-trail entry.
- Keep the fourth appendix name ("Spec-Level Acceptance Closure") canonical.

The spine remains non-negotiable. Appendices come AFTER Section 3, BEFORE the final `## Recommendation` block. The four-appendix pattern is now demonstrated three times in this codebase (Phase 1 and Phase 3 of `discovery-framework-v2` plus Phase 6's behavioural-validation shape, and Phase 5 of `manual-worktrees-and-parallel-mode-removal` for not-git-tracked deliverables) — the cross-phase shape is well-established. See lesson `conversational-skill-validation-discipline` (weight 3, category process) for the underlying generator+evaluator+review discipline.

### Reusable Pattern: Two-Appendix Schema-Parity + Lens-Reconciliation (First-Consumer Schema-Anchor Phases)

Some phases author the **first consumers of a canonical schema** that a later phase will runtime-read as its own schema anchor — for example, a phase authoring the first batch of framework definitions and their bound question corpora against schemas an init/scaffold SKILL established, where the next phase authors the remaining batch by mirroring this phase's files. For these phases the spine alone does not surface the two load-bearing contracts — cross-file schema conformance and the cross-file lens/coverage reconciliation — so the canonical extension is a compact **two-appendix** shape (a deliberately smaller cousin of the four-appendix patterns above; use two, not four, when the phase's only phase-specific concerns are schema parity and a cross-file id contract):

1. **Schema-Parity Audit (first-consumer re-run).** Re-verify every deliverable file against the canonical schema **independently of the task evaluators' recorded passes** — do not trust the evaluator's greps, re-run them. Cover each schema surface the phase touches (e.g. definition H2 spine, index top-level key set, detail-file spine, per-entry field shape) with an explicit per-file structural grep (`rg -n '^## '` for a heading spine, the key-list check for YAML), confirming zero extras and zero reorderings across the whole set; a registry/id three-way match (filenames ↔ registry entries ↔ directory names, byte-exact) where the phase carries one; and an **anti-grep** for donor-schema leakage and portability (donor-only underscored/extra keys = 0 hits; authoring-project identifiers = 0 hits). Record each surface's verdict as PASS/FAIL with the command shown so the audit is replayable.

2. **Lens-Reconciliation Audit (cross-file contract re-run).** Re-derive the cross-file id contract per unit: for every framework (or equivalent grouping) confirm the corpus/consumer lens set equals the definition/source lens set, every tagged `lens:` is in that set, and every source lens is reached by ≥1 consumer entry — no orphan lenses, no orphan `file:` pointers in either direction. Present the reconciliation as a per-unit table (Unit | Lenses in source | Lenses in consumer | Entries per lens | Verdict) plus a sizing check against any per-unit count band the plan specified. This appendix is the contract that keeps the three surfaces (coverage map, consumer lens array, per-question tags) from silently disagreeing — the exact drift a first-consumer phase must not propagate to its successor.

Reuse guidance: keep both appendix names canonical for cross-phase retrospective uniformity — the successor phase's review re-runs the same two audits, and a named precedent lets it mirror rather than re-derive them. Rename the second appendix's contract noun only when the cross-file id contract is not a lens/coverage map (e.g. "Reference-Reconciliation Audit" for a different id contract). The independence discipline (re-run, do not trust the evaluator passes) is load-bearing for both — the whole point of a first-consumer audit is that this phase is the schema anchor the next phase trusts, so its parity must be verified by the reviewer, not asserted. Reference: `marketing-framework` Phase 2 review (`Appendix A — Schema-Parity Audit`, `Appendix B — Lens-Reconciliation Audit`); codified via `mf-2-review` Section 3 Recommendation 2 (human-approved T2). The spine remains non-negotiable; both appendices come AFTER Section 3, BEFORE the final `## Recommendation` block.

### Git-History Preservation Audit — Pre-Commit vs Post-Commit Semantics

When the phase under review includes a `git mv` rename (file migration, directory relocation, plugin re-org), the rename-detection audit confirms `git mv` was used (not `mv` + `git add`, which loses history). The correct command depends on **when** the audit runs:

- **Phase-review timing (post-commit)**: the rename is in the commit graph. Use `git log --follow <new-path>` to chain through the rename and reach pre-migration history at the old path; the chain confirms full rename detection. The equivalent commit-scoped form is `git diff <phase-end-commit>~1..<phase-end-commit> --name-status | rg '^R100'`, which surfaces every R100-staged file in the phase.

- **Evaluator timing (pre-commit)**: the rename is staged in the index but not yet committed. `git log --follow` will yield empty output at the new path — this is expected, not a finding. The pre-commit check is `git diff --cached --name-status | rg '^R100'`. If a phase review encounters an evaluator handoff that surfaced the empty `git log --follow` output as a concern, do not propagate it as a finding; cross-reference against the post-commit `git log --follow` (which DOES chain back) and confirm the audit-trail is intact.

Reference: the evaluator template's "Git-History Preservation Audit" section codifies the pre-commit form. The review template's job is post-commit verification; `git log --follow` is the correct default here, but when reading evaluator process reflections that mention `git log --follow` returning empty pre-commit, recognise that as the expected behaviour rather than mis-reading it as broken rename detection.

Worked example: field-type-coverage-audit Phase 5 review (`ftc-5-review`). Eleven YAMLs migrated free → pro via `git mv`. The post-commit `git log --follow site/web/app/plugins/wp-component-editor-pro/configs/field-types/post-object.yaml` chains back through `cef-1-1 → cev2-1-4 → cev2-1-2 → cev2-1-1` — full history preserved. The evaluator's pre-commit run of the same command returned empty (correctly); the evaluator surfaced the interpretive friction in process reflection rather than as a finding, and the phase review verified the post-commit chain independently.

### Trust-Model-Decisions Appendix (When a Render-Time Security Gate Is Removed or Weakened)

When the phase being reviewed removes or weakens a render-time security gate — e.g., dropping `wp_kses_post` from a render helper, switching a sanitisation layer from `wp_filter_post_kses` to a less restrictive callback, or shifting a previously-restrictive capability check to a more permissive one — surface the change as a dedicated appendix rather than subsuming it under a single Code Finding. The appendix gives the trust-model decision its own narrative thread so future operators can trace the decision audit-trail without re-reading the entire review report.

The canonical appendix shape:

**Appendix N — Trust-Model Disposition (`<helper>` `<change-description>`)**

- **Defensibility assessment**: Cite the WP-core parallel that makes the new behaviour idiomatic (e.g., "WP core's `the_content` filter chain runs `do_shortcode` at priority 11 with NO render-time kses"). Cite the canonical save-time gate that handles the security concern at storage (e.g., `content_save_pre → wp_filter_post_kses`). Cite the editor-content trust model (e.g., users with `edit_posts` are trusted with HTML per WP convention). Cite any opt-in surface available to operators who want stricter behaviour (e.g., the `wpce_text_value` filter).
- **Disposition recommendation**: Status quo, alternative configurations evaluated (Setting toggle, per-field flag, stricter default + opt-out, etc.), with rejection rationale per alternative.
- **Documentation recommendation**: A short paragraph in operator-facing docs (`docker/README.md`, the plugin's main README, or equivalent) naming the trust-model decision and pointing at any opt-in filter as the canonical mechanism for stricter behaviour. The audit-trail value compounds — future operators encountering an XSS report against the affected helper have the trust-model decision visible without reading source.

The Section 1 Code Finding for the trust-model decision should be a Medium that names the discoverability gap (the decision deserves an operator-facing surface) rather than the technical change itself; the appendix carries the technical narrative.

Reference: `wordpress-integrations` Phase 6 review (`Appendix F — Trust-Model Disposition`) — wpi-6-4 removed `wp_kses_post` from `wce_text()`, shifting the render-time trust model to match WP core's `the_content` semantics. The appendix shape codified there is the canonical reference for future phases touching render-time security boundaries.

## Output Format

Save the report to `{{spec_path}}/reviews/phase-{{phase_number}}-review.md`. If this is a re-review, save to `{{spec_path}}/reviews/phase-{{phase_number}}-re-review.md` instead (preserves the original as audit trail).

The report has three equally prominent sections — Code Findings, Lesson Recommendations, and Template Catalogue Recommendations — followed by a final decision. Do not subordinate any section to the others.

```markdown
# Code Review: {{spec_name}} - Phase {{phase_number}}: {{phase_title}}

## Summary
[High-level overview of what changed and why]

## Re-Review Status
[Only include this section for re-reviews]

### Previous Findings Verification
| Finding | Previous Severity | Status | Notes |
|---------|------------------|--------|-------|
| M1: description | Medium | RESOLVED/PARTIALLY_RESOLVED/UNRESOLVED/REGRESSED | details |

### New Issues from Remediation
[Any issues introduced by fix commits not in the original review]

## Changes Overview
| File | Changes | Assessment |
|------|---------|------------|
| path/to/file.ts | +50/-20 | PASS/WARN/FAIL |

## Validation Results
| Check | Status | Notes |
|-------|--------|-------|
| Type-check | PASS/FAIL | [details if failed] |
| Lint | PASS/FAIL | [details if failed] |
| Tests | PASS/FAIL | [X/Y passing] |
| Build | PASS/FAIL | [details if failed] |

## What's Good
[Positive aspects - good patterns used, clean code, thorough tests, elegant solutions]

---

## Section 1: Code Findings

Issues found in the code changes. Findings are categorized by severity and numbered sequentially (C1, H1, M1, L1, etc.). Every numbered finding, at every severity, is a change review-fix makes by default; items that need no change go under Observations (no action).

### Critical (C)
[Security vulnerabilities, data loss risks (including any path that silently deletes or corrupts user data), crashes, authentication/authorization issues. Must be resolved before merging.]

### High (H)
[Type safety violations, missing error handling, logic errors, potential bugs. Should be fixed.]

### Medium (M)
[Pattern inconsistencies with existing code, missing edge cases, suboptimal approaches. Should be fixed.]

### Low (L)
[Style, minor optimizations, documentation and comment corrections. Each is a "fix in review-fix" item; anything that needs no change belongs under Observations.]

### Observations (no action)
[Optional. Items verified sound, judged to need no change, or "note only": not numbered and not in review-fix scope. See "Recommendation Decision". Omit this header when there are none.]

### Process Observations

#### Common Friction Points
[Issues reported in multiple process-reflection-*.md files across tasks in this phase]

#### Effective Patterns
[Things that consistently went well across process reflections]

#### Prompt Improvement Recommendations
[Specific prompt changes recommended based on aggregated reflections. Each recommendation cites which reflections support it and what specific template or prompt file should change.]

---

## Section 2: Lesson Recommendations

Assessment of lesson prescription and application, plus specific recommendations for lesson evolution.

### Prescribed vs Applied Analysis
[For each task with prescribed lessons:
- What was prescribed (task's `lessons` array)
- What the generator reported applying (progress session narrative)
- Whether the code confirms or contradicts the self-report
Note where lessons were effective or ineffective.]

### Suggested Actions
[Specific actionable suggestions, each with rationale:]
- New lessons: patterns observed in review not yet captured as lessons
- Weight adjustments: increase or decrease by 1 (e.g., "Increase refactors-replace from 2 to 3, applied successfully in 3 tasks this phase")
- Summary rewrites: if the one-liner is not clear enough to guide implementation
- Deprecation suggestions: lesson has not been prescribed or violated across recent specs
- Merge suggestions: two lessons cover overlapping ground

---

## Section 3: Template Catalogue Recommendations

Assessment of task design quality and recommendations for template catalogue evolution. Informed by task-creation-result handoffs (task author intent) compared against actual execution outcomes.

### Task Design Assessment
[For each task that has a task-creation-result.md handoff:
- **Prompt effectiveness**: Did the generator produce what the task-creation reasoning intended?
- **Prompt issues**: Were generator struggles traceable to prompt problems? Cite specific friction.
- **Template catalogue usage**: Did the template selection match the task shape?
- **Validations accuracy**: Were the evaluator validations correct and complete?]

### Manifest Summary
| Task | Base Pipeline | Customisations | Template Deviations |
|------|--------------|----------------|---------------------|
| task-id | templates/base/standard-pipeline.yaml | N customisations | brief summary of structural deviations |

### Pattern Observations
[Summarize recurring patterns across the phase's tasks. For each pattern category that has findings:]

- **Customisation candidates**: [Templates that needed customisation in 2+ tasks -- which template, what customisation, which tasks]
- **Context removal candidates**: [Context files unused by generators in 2+ tasks -- which files, which tasks]
- **Optional step candidates**: [Pipeline steps skipped in 2+ tasks -- which steps, which tasks, why skipped]
- **Handoff format candidates**: [Handoff formats that caused downstream problems -- which format, what went wrong, which tasks]

### Specific Recommendations
[For each recommendation:]

**Recommendation N** (priority: high/medium/low)
- **Template**: `path/to/template.md` § `## Heading` — cite the concrete target file **and** the specific `## Heading` (or `### Subheading`) the change lands under, the way code findings cite `file:line`. A recommendation that names only a descriptive label ("the session-skill four-element guidance", "general.md's validation section") forces the downstream review-fix step to re-resolve the edit site by hand; the file + heading anchor removes that target-resolution overhead.
- **Change**: specific description of what to modify
- **Evidence**: task-id-1 experienced X, task-id-2 experienced Y
- **Rationale**: why this change would prevent the observed problems

---

## Phase {{phase_number}}-Specific Analyses
[Optional appendices for phase-specific verifications that the spine alone does not surface. See the "Phase-Specific Adaptation" section above for the canonical four-appendix pattern (Memory-Tree Cleanup Verdict / Detail-File Classification Audit / Spec-Level Acceptance Closure / Not-Git-Tracked Audit Trail Verification) and its reuse guidance. Omit this header entirely when no phase-specific appendices apply.]

---

## Recommendation: APPROVE | REQUEST_CHANGES | BLOCK (review-fix: N items, ~size)

[Rationale for recommendation. The header line states the expected review-fix load; see "Recommendation Decision".]

- **APPROVE**: Changes are sound and the numbered findings list is empty (review-fix: 0 items)
- **REQUEST_CHANGES**: The numbered findings list is non-empty; review-fix changes every numbered item unless the human opts items out
- **BLOCK**: Critical issues must be resolved immediately
```

