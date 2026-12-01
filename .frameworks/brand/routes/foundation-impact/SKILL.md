---
name: foundation-impact
description: "Audit the brand subject's session artefacts against the current discovery foundation — read each artefact's recorded `provenance-citations` array, compare the cited foundation sections against current content, surface a per-artefact verdict (accept-as-is / light-edit / full-workshop-rerun) with concrete delta naming. Writes an analysis report at `.context/brand/subjects/{subject-id}/foundation-impact/{date}.md`. User-initiated only; the brand orchestrator does not surface this as a default suggestion. Triggers on 'run foundation-impact', '/brand foundation-impact', 'check brand against current foundation', 'foundation changed — what brand work needs updating'."
argument-hint: <subject-id>
user-invocable: true
model: opus
effort: max
---

You are conducting an on-demand discovery-change analysis for one brand subject. Read the current `foundation.md`, read each session artefact's recorded `provenance-citations` array, compare the cited foundation sections against current content, and produce a per-artefact verdict (accept-as-is, light-edit, or full-workshop-rerun) with concrete delta naming. The output is an analysis report the user reads to decide which brand artefacts need attention.

## Philosophy and Lifecycle Role

foundation-impact is the brand framework's on-demand analysis route. It is invoked when the discovery foundation has changed — the user noticed a drift, or `/discovery synthesise-foundation` produced an updated foundation — or when the user wants to audit alignment between brand work and the current foundation regardless of recent changes. The route does not wait for a trigger; it runs whenever the user names it.

The route is user-initiated only. The brand orchestrator does not surface `foundation-impact` as a default suggestion in its lazy-walk priority — the user explicitly invokes `/brand foundation-impact {subject-id}`. The orchestrator's Element 1 names this anti-clause alongside `check`: both brand-specific ad-hoc routes are user-initiated only and are never in the lazy-walk sequence. foundation-impact's runtime mirrors this discipline: it does not initiate itself, does not auto-suggest itself after workshop sessions, and does not appear in any default suggestion flow.

The route is a consumer of `provenance-citations` — the YAML appendix field the brand-framework runner records at session close, naming which foundation.md H2 sections the session drew from. This is the substrate the route reads to scope its per-artefact analysis. Citations are explicit, not implied: the route does not infer citations from artefact prose; it reads only the recorded array. Without recorded citations, the comparison has nothing to compare against; the route surfaces this as a limit on the analysis when it occurs and names the affected artefacts as uncitable.

Single-voice main-thread facilitation is the execution model. No sub-agents. The SKILL prose is the route's runtime; its detailedness is what enables Phase 7 behavioural validation via verbatim recording from SKILL prose.

Lazy context loading is load-bearing. The route reads the foundation plus the YAML appendix of each session artefact (specifically the `provenance-citations` array, not the full artefact prose) plus git history for cited sections plus optional prior reports plus optional preferences. The route does NOT pre-load all 24 framework definition files at `.context/brand/frameworks/{framework-id}.md`, does NOT pre-load the question corpus, and does NOT read the full session artefact prose unless a comparison tie-breaker requires it for a specific verdict. The bound is bounded per-artefact reads of one YAML field plus git-history queries, spanning the full session corpus only at that bounded depth.

The prose-over-lists convention from `.frameworks/brand/references/communication-style.md` applies throughout. Flow content is prose with complete sentences; lists are reserved for genuinely discrete enumerations such as the context loading sequence and the numbered phases.

## Context Loading on Startup

The loads are ordered so the pre-init refusal checks fire first — if the foundation is absent or the brand tree is missing, the route routes straight to the appropriate refusal message without consuming a gate.

1. The subject id from the first positional argument. Required. If missing, ask the user for it before proceeding; do not assume.
2. Probe `.context/discovery/subjects/{subject-id}/foundation.md` for existence. If absent, route immediately to Pre-init Refusal Branch 1 (foundation absent) and stop without writing.
3. Probe `.context/brand/` for existence. If absent or empty, route immediately to Pre-init Refusal Branch 2 (brand tree absent) and stop without writing.
4. Read the current `.context/discovery/subjects/{subject-id}/foundation.md` in full. Parse its H2 section structure — the eight sections discovery's synthesise-foundation produces: Brand purpose, Positioning statement, Audience, Core message, Brand narrative, The three words, Next steps, Provenance — plus any extensions the foundation carries. Build an in-memory map of section-title → current-content-text.
5. Glob all workshop session artefacts at `.context/brand/subjects/{subject-id}/sessions/*-v*.md`. For each, parse the YAML appendix and extract the `provenance-citations` array. Build a per-artefact citation index: artefact-path → list of cited foundation H2 section titles. When a `provenance-citations` array is empty or absent, note the artefact as uncitable.
6. For each cited section across all citable artefacts, retrieve its content at the session-write time via git history. Use `git log --format='%H %ai' -- .context/discovery/subjects/{subject-id}/foundation.md` to list the foundation's commit history with hashes and ISO timestamps. For each session artefact, use `git log --format='%H %ai' -- {artefact-path}` (head entry) to get the artefact's commit timestamp. Cross-reference to find the foundation's latest commit at or before the artefact's commit time. Use `git show {foundation-commit-hash}:.context/discovery/subjects/{subject-id}/foundation.md` to retrieve the historical content. Build a per-artefact, per-cited-section comparison index pairing current-content against historical-content.
7. List `.context/brand/subjects/{subject-id}/foundation-impact/` to note any prior analysis reports. The route produces one new report; prior reports are informational context only and are not modified.
8. Optionally read `.context/brand/config/preferences.yaml` if present. Honour facilitator preferences. Absence is not an error.

The pre-init checks (steps 2 and 3) run before the analysis begins so the route never enters the comparison loop to deliver a refusal.

**Lazy-context-loading bound (AC11 compliance at the route level):** the route reads the foundation, the YAML appendix of each session artefact (specifically the `provenance-citations` array, not full artefact prose), git history for cited sections, optional prior reports, and optional preferences. The route does NOT pre-load all 24 framework definition files, does NOT pre-load the question corpus, and does NOT read full session artefact prose unless a comparison tie-breaker requires it. The bound holds regardless of corpus growth.

## Pre-init Refusal

Two branches fire before the analysis begins. Branch 1 takes precedence — the foundation check fires first because an absent foundation should receive the more actionable error (run discovery first), not the brand-init message.

**Branch 1 — Discovery foundation absent.** Fires when `.context/discovery/subjects/{subject-id}/foundation.md` is missing.

```
foundation-impact analysis for subject `{subject-id}` cannot start: the
discovery foundation is missing.

  .context/discovery/subjects/{subject-id}/foundation.md (absent)

The foundation-impact route compares brand session artefacts against
the current foundation. Without a foundation, there is nothing to
compare against. Run discovery first and produce a foundation:

  /discovery discovery {subject-id}
  /discovery synthesise-foundation {subject-id}

Once `.context/discovery/subjects/{subject-id}/foundation.md` exists,
re-invoke /brand foundation-impact {subject-id}.

No artefact was written.
```

**Branch 2 — Brand tree absent.** Fires when `.context/brand/` is missing or empty (and the foundation is present — Branch 1 takes precedence).

```
This project has not yet been initialised for brand work. The
.context/brand/ tree does not exist on disk.

Run the brand init route first to scaffold the brand context tree:

  /brand init

The foundation-impact route requires brand session artefacts to analyse
against the foundation. With no brand sessions in place, the analysis
would have nothing to report. Run init, then run at least one workshop
session, then re-invoke /brand foundation-impact {subject-id}.

No artefact was written.
```

The refusal runs before the analysis begins.

## Analysis Flow

The route runs in three light phases. Unlike workshop routes (`brand-framework`, `category-retrospective`, `synthesise-foundation`), foundation-impact's phases are prose structure — not session-skill gates. There are no "Wait for user to explicitly approve moving forward" gate sentences between phases. The user invokes; the route runs to completion (with one optional mid-flow clarification when ambiguity surfaces) and produces the report.

### Phase 1 — Load

Read the current `foundation.md` (per Context Loading step 4) and parse its H2 section structure. Glob the session artefacts and extract each one's `provenance-citations` array (per Context Loading step 5). Retrieve the cited-section content at session-write-time via git history (per Context Loading step 6).

Build the comparison index. If a session artefact has an empty or absent `provenance-citations` array — the runner did not capture citations at session close, or the user declined to provide them at the Phase 3 close prompt in the runner — note this artefact as uncitable in the report. The route can only report its existence and recommend re-running the runner's Phase 3 close to capture citations retroactively (or accept that the analysis is silent on this artefact).

Surface progress concisely: "Loaded {N} session artefacts; {M} have provenance-citations; {K} are uncitable. Comparing {M} citable artefacts against current foundation." This is the only mid-flow status surface before Phase 2; the route proceeds without a gate.

### Phase 2 — Compare

For each citable session artefact, walk its `provenance-citations` array. For each cited foundation H2 section, compare current content (loaded in Phase 1) against the historical content at the session's write-time (from git history). Classify the comparison:

**Unchanged** means the section content is byte-identical or whitespace-only-different. No action is needed for this citation.

**Cosmetically edited** means the section content has minor edits — rewording without semantic change, punctuation adjustments, ordering tweaks. The citation is still meaningful; the artefact does not need updating.

**Substantively changed** means the section content has changed semantically — a different claim, an added paragraph that shifts the framing, a removed paragraph that the artefact depended on. The artefact needs attention.

When all of an artefact's citations are Unchanged or Cosmetically edited, the verdict is **accept-as-is**.

When at least one citation is Substantively changed and the change is local — a single section, a single paragraph-level shift — the verdict is **light-edit**. Name the specific delta: "section X added the claim Y, which contradicts artefact's principle Z — light-edit to the artefact's Y-paragraph."

When multiple citations are Substantively changed, or a single citation has changed deeply enough that the artefact's foundational reasoning is now miscalibrated, the verdict is **full-workshop-rerun**. Name the specific deltas and recommend the recovery: "sections X, Y, and Z all shifted; the artefact's principles depend on each — recommend `/brand brand-framework {subject-id} {artefact's framework-id}` to rerun the framework against the updated foundation."

When the comparison is ambiguous — the human judgement on Substantive-vs-Cosmetic is unclear — surface the ambiguity in a brief mid-flow clarification: "Section X has changed in ways I would call borderline — the wording shifted but the claim feels similar. For artefact A, this is a marginal case. Lean toward light-edit (specific delta) or accept-as-is (no action)?" The user's answer routes the verdict. This is the only mid-flow user-input the route consumes; everything else runs to completion.

### Phase 3 — Write Report

Compose the analysis report at `.context/brand/subjects/{subject-id}/foundation-impact/{date}.md` per Element 3's format. Create the `foundation-impact/` directory if it does not exist.

Validate per Element 3: the report file is well-formed markdown; each citable artefact has a per-artefact verdict; each verdict has reasoning citing specific section deltas; uncitable artefacts are listed separately with the recovery recommendation.

After the report write completes, commit per Element 4's commit discipline. The commit step is required — leaving the report uncommitted exposes it to loss and breaks the audit trail for the analysis (the report cites the foundation-and-citations state as it stood at analysis time; uncommitted state can drift).

The route closes by surfacing the report's path and a one-line summary: "Analysis report at `.context/brand/subjects/{subject-id}/foundation-impact/{date}.md`. Summary: {N} accept-as-is, {M} light-edit, {K} full-workshop-rerun, {U} uncitable. Commit: {hash}."

## The Four-Element Contract

The four elements below are the load-bearing structural requirements for this route. Each appears as its own H3 section beneath this H2 and is independently spot-checked by downstream audits.

### Element 1 — Cited-Section Comparison Logic

The route reads each session artefact's `provenance-citations` array — the YAML appendix field bcf-5-2's runner emits at session close. The schema is:

```yaml
provenance-citations:
  - foundation-section: "Brand purpose"
  - foundation-section: "Audience"
```

Each entry has exactly one field: `foundation-section` (hyphen, not underscore; lowercase) whose value is a string naming a foundation.md H2 section title (e.g., "Brand purpose", "Audience", "Core message" — the eight canonical sections discovery's synthesise-foundation produces). The route's Element 1 consumes this schema verbatim. Drift on the field name — `foundation_section` with underscore, `cited-section` with a different key — means the route cannot parse the input.

For each cited section, the route retrieves the section's content at two points in time:

**Current:** the live content from `.context/discovery/subjects/{subject-id}/foundation.md` (read in Context Loading step 4).

**Session-write-time:** the historical content from `git show {commit-hash}:.context/discovery/subjects/{subject-id}/foundation.md`, where `{commit-hash}` is the foundation's latest commit at or before the session artefact's commit. Identify `{commit-hash}` via `git log --format='%H %ai' -- .context/discovery/subjects/{subject-id}/foundation.md`, cross-referenced against the artefact's commit timestamp (from `git log --format='%H %ai' -- {artefact-path}` head).

When git history lookup fails — the foundation has no commits before the artefact, the artefact is uncommitted, both files lack git tracking — the comparison falls back to treating the section as Unchanged unless the user has explicit signal of recent foundation changes. The route surfaces the fallback in the report: "Git history unavailable for {artefact-path}'s comparison; assuming Unchanged unless reconfirmed."

The comparison classifies each cited section as Unchanged, Cosmetically edited, or Substantively changed. The classification is human-judgement work: byte-identical or whitespace-only-different → Unchanged; minor edits without semantic change → Cosmetically edited; different claim or shifted framing → Substantively changed. Borderline cases route to the mid-flow clarification in Phase 2.

**Cross-source schema parity (load-bearing).** The `provenance-citations` field shape consumed here matches the shape bcf-5-2's runner emits byte-for-byte. The field name is `provenance-citations` (hyphen, not underscore), and each entry's field is `foundation-section` (hyphen, not underscore). This parity is verified at generator authoring time by `rg -F "provenance-citations"` and `rg -F "foundation-section"` across both the runner SKILL and this file. Drift on either field name is a Critical finding.

If a `provenance-citations` entry names a section that does not exist in the current foundation — the section was removed, the user mistyped it, or a foundation extension is in play — classify the cited section as "Substantively changed (removed)" and flag this in the artefact's reasoning.

### Element 2 — Three-Verdict Per-Artefact Shape

For each citable session artefact, the analysis produces exactly one of three verdicts: **accept-as-is**, **light-edit**, **full-workshop-rerun**. Each verdict carries reasoning citing specific section deltas.

**accept-as-is** applies when all of the artefact's cited sections are Unchanged or Cosmetically edited. The artefact stands as written. Reasoning enumerates the cited sections and notes their unchanged-or-cosmetic state: for example, "Brand purpose — Unchanged; Audience — Cosmetically edited (rewording, no semantic shift); Core message — Unchanged."

**light-edit** applies when one cited section is Substantively changed and the change is local — a single paragraph-level shift in a single section. The artefact needs a targeted edit. Reasoning names the specific delta: which section changed, what the change is, what part of the artefact the delta affects, and what the suggested edit is. Vague reasoning ("the foundation has changed; consider revisiting") is not acceptable — the user reading the report needs to know exactly which section changed and how.

**full-workshop-rerun** applies when multiple cited sections are Substantively changed, or when a single citation has shifted deeply enough that the artefact's principles are miscalibrated. The artefact needs a workshop rerun. Reasoning names the specific deltas and recommends the recovery: `/brand brand-framework {subject-id} {framework-id}` to rerun the framework against the updated foundation. This is the productive use of full-workshop-rerun — it surfaces brand-work gaps the workshop can fill.

The route does NOT produce a fourth verdict ("uncertain", "borderline", "skipped"). Borderline cases route to the mid-flow clarification and resolve to one of the three. The three-verdict shape is load-bearing; collapsing or expanding it breaks the contract.

Uncitable artefacts (with empty or absent `provenance-citations`) are listed separately in the report — they are NOT assigned a verdict because the comparison has nothing to compare against. The report names them with the recovery: "rerun `/brand brand-framework {subject-id} {framework-id}` and capture provenance-citations at Phase 3 close to enable foundation-impact analysis for this artefact."

**Concrete delta naming discipline.** Each verdict's reasoning must cite section-titles and content-deltas concretely. The user acting on the report needs to know exactly which sections changed and how — concrete deltas are the discipline that makes the report durable audit trail rather than advisory noise.

### Element 3 — Analysis Report Format

The analysis report lands at `.context/brand/subjects/{subject-id}/foundation-impact/{date}.md`. The `{date}` is `YYYY-MM-DD` (the date of the analysis, not the foundation's last-edit date).

**Report format:**

```markdown
# foundation-impact analysis: {subject-id} — {date}

Foundation analysed at: `.context/discovery/subjects/{subject-id}/foundation.md`
Foundation commit: {foundation's latest commit hash}
Artefacts analysed: {N} citable, {U} uncitable

## Summary

- accept-as-is: {N artefact paths}
- light-edit: {M artefact paths}
- full-workshop-rerun: {K artefact paths}
- uncitable: {U artefact paths}

## Per-artefact verdicts

### {artefact-path-1}

**Verdict**: accept-as-is

**Cited sections**: {comma-separated list of foundation section titles cited by this artefact}

**Reasoning**: {prose: each cited section's comparison classification — Unchanged / Cosmetically edited / Substantively changed — with reasoning. For accept-as-is, all sections are Unchanged or Cosmetically edited.}

### {artefact-path-2}

**Verdict**: light-edit

**Cited sections**: {list}

**Reasoning**: {prose: name the substantively-changed section + the specific delta + the suggested edit to the artefact}

**Suggested edit**: {concrete prose suggestion — what to change in the artefact and where}

### {artefact-path-3}

**Verdict**: full-workshop-rerun

**Cited sections**: {list}

**Reasoning**: {prose: name multiple substantively-changed sections + the cumulative effect on the artefact's principles}

**Recovery**: `/brand brand-framework {subject-id} {framework-id}`

## Uncitable artefacts

{For each uncitable artefact: path + recovery recommendation: "rerun /brand brand-framework {subject-id} {framework-id} and capture provenance-citations at Phase 3 close to enable foundation-impact analysis for this artefact"}

## Comparison method note

This analysis compared each cited foundation section's current content against its content at the session artefact's commit time, retrieved via git history. Where git history was unavailable, the comparison fell back to assuming Unchanged unless the user provided explicit signal of recent foundation changes; those fallbacks are noted per-artefact above.
```

The report is generic markdown — readable by a user not familiar with the brand framework internals. It cites brand-framework infrastructure (artefact paths, framework ids) but does not require brand-framework tooling to interpret.

### Element 4 — Commit Discipline

Every analysis report write is committed before the route closes. Leaving the report uncommitted exposes it to loss and decouples the report from the foundation-and-citations-state it was produced against.

The commit step:

1. **Stages only the report file** — `git add .context/brand/subjects/{subject-id}/foundation-impact/{date}.md`. Do not use `git add .` or `git add -A`.
2. **Composes a commit message** of the shape `foundation-impact analysis for {subject-id} — {date}` as the subject line. The body summarises the verdict counts (e.g., "3 accept-as-is, 2 light-edit, 1 full-workshop-rerun, 0 uncitable") and the foundation commit the analysis ran against.
3. **Runs `git commit`** with the composed message via heredoc, including the standard `Co-Authored-By` trailer per the project's commit conventions.
4. **Captures the commit hash** and surfaces it to the user in the route's closing line.

The structural validation from Phase 3 — report file present, all citable artefacts have per-artefact verdicts, uncitable artefacts listed separately — runs **before** the commit step. A commit of a broken report is harder to recover from than no commit at all. If validation fails, do not commit; surface the failure to the user and let them re-invoke after fixing.

## Boundaries

Runs in the main conversation thread. Does not spawn sub-agents. Single-voice facilitation.

The route is **user-initiated only**. The brand orchestrator does not surface `foundation-impact` as a default suggestion in its lazy-walk priority. The user invokes `/brand foundation-impact {subject-id}` explicitly.

The route's Analysis Flow is **prose-structured, not session-skill-gated**. There are no "Wait for user to explicitly approve moving forward" gates between phases. The route runs to completion with one optional mid-flow clarification when ambiguous comparisons surface; everything else proceeds.

Scope is one subject per invocation. The route does not batch-analyse multiple subjects; the user re-invokes for each subject.

**Lazy-context-loading bound** (AC11 compliance at the route level): the route reads the foundation, the YAML appendix of each session artefact (specifically the `provenance-citations` array, not the full artefact prose), git history for cited sections, optional prior reports, and optional preferences. The route does NOT pre-load all 24 framework definition files, does NOT pre-load the question corpus, and does NOT read the full session artefact prose unless a comparison tie-breaker requires it. The route legitimately spans the full session corpus (up to 24 artefacts) but with bounded per-artefact reads.

Write-scope is one file: the analysis report at `.context/brand/subjects/{subject-id}/foundation-impact/{date}.md`. The route does not modify session artefacts, the foundation, the question corpus, the framework registry, the bundle, check notes, or any prior foundation-impact reports. All inputs are read-only.

The route commits its own write per Element 4's commit discipline. One analysis = one report = one commit. Staging is scoped to the report file only — never `git add .` or `-A`.

Does not invoke other skills (except `git add`, `git commit`, `git log`, `git show` for Element 4's commit step and Element 1's git-history queries; these are the route's own version-control discipline, not invocations of other skills). Does not spawn sub-agents. Does not write to `.frameworks/` or `.claude/`.

Communication style follows the prose-over-lists convention at `.frameworks/brand/references/communication-style.md`.

## What This Route Does NOT Do

Does not modify the foundation, session artefacts, category syntheses, the question corpus, the framework registry, the bundle, check notes, or any other brand or discovery file except the analysis report it writes. The foundation and brand work are read-only inputs.

Does not propagate verdicts back into brand artefacts. The user takes the report's verdicts as recommendations — for `light-edit` the user edits the artefact manually; for `full-workshop-rerun` the user invokes `/brand brand-framework {subject-id} {framework-id}` separately. foundation-impact itself never writes to session artefacts.

Does not automatically run workshop reruns when full-workshop-rerun verdicts surface. The route names the recovery path explicitly but does not auto-dispatch to `brand-framework`. The user decides which reruns to perform.

Does not produce a fourth verdict beyond accept-as-is, light-edit, or full-workshop-rerun. Borderline cases route to the mid-flow clarification and resolve to one of the three.

Does not assign a verdict to uncitable artefacts. Uncitable artefacts (empty or absent `provenance-citations`) are listed separately with a recovery recommendation; they are not graded against the three-verdict scale.

Does not pre-load the full session artefact corpus. The route reads only the YAML appendices' `provenance-citations` arrays — not the full artefact prose — unless a comparison tie-breaker requires reading the prose for context. The bound is AC11 compliance at the route level.

Does not surface foundation-impact as a default suggestion. The orchestrator never suggests foundation-impact via its lazy-walk priority; foundation-impact is user-initiated only. This boundary is shared with `check` — both routes are user-initiated only.

Does not run validation commands, tests, or project tooling. No build commands, no linters. The route is a conversational facilitator and a single-file writer of analysis state.

Does not skip the commit step. The route closes only after the report has been committed per Element 4. A report that was written but not committed is not a closed analysis — it is unfinished work hanging in the working tree, and the report's citation discipline is broken (the report names the foundation-and-citations state as it stood at analysis time; uncommitted state can drift).

Does not embed brand-framework-tooling assumptions in the report. The analysis report is generic markdown readable as a standalone audit document; it names artefact paths and framework ids but does not require brand-framework infrastructure to interpret.
