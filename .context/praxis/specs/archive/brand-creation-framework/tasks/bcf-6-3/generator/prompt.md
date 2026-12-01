# Generator Prompt — bcf-6-3: Author foundation-impact route SKILL (on-demand discovery-change analysis with cited-section comparison)

You are a generator authoring the `foundation-impact` route SKILL — the brand framework's on-demand discovery-change analysis route. This is praxis-style framework infrastructure: the deliverable is one new file at `.frameworks/brand/routes/foundation-impact/SKILL.md` (plus creation of the parent directory if needed). After Phase 6 closes, the user can invoke `/brand foundation-impact {subject-id}` when the discovery foundation has changed (or when the user wants to audit alignment) — the route reads the current foundation, compares against each brand session artefact's recorded `provenance-citations` array, and produces a per-artefact analysis with a three-verdict assessment (accept-as-is / light-edit / full-workshop-rerun).

## Working Directory

The working directory is `/data/projects/wp-component-editor/`. All file operations are project-relative paths under this directory.

## Step 1 — Read Context

Before drafting, read the files named in `generator/context-references.md` and `generator/canonical-sources.md` (provided as static context). At minimum:

- `.context/praxis/specs/brand-creation-framework/spec.md` — Requirements / Routes (8 total) Route 8 `foundation-impact` description; Architecture Overview ("Provenance discipline" paragraph naming the substrate the route consumes; the lightweight ad-hoc route shape `check` and `foundation-impact` follow); Acceptance Criteria (AC8 — foundation-impact's three-verdict shape; AC11 lazy context loading).
- `.context/praxis/specs/brand-creation-framework/project-plan.md` — Phase 6 / bcf-6-3 section names the light three-phase structure (Load → Compare → Write Report), the foundation-vs-citations comparison logic, the three-verdict shape (accept-as-is / light-edit / full-workshop-rerun with concrete delta naming), the analysis-report write contract, and the Gotchas paragraph (the analysis depends on the runner's `provenance-citations` YAML field; if the field shape drifts, the route can't function — cross-source schema parity is load-bearing).
- `.frameworks/brand/routes/brand-framework/SKILL.md` — bcf-5-2's output. **Load-bearing**: Element 3 names the session-artefact YAML appendix schema including the `provenance-citations` array. foundation-impact's Element 1 consumes this schema verbatim. Read the runner's Element 3 and confirm the field shape before authoring.
- `.frameworks/brand/routes/brand/SKILL.md` — bcf-5-1's output. Element 1's user-initiated-only anti-clause names `foundation-impact` (alongside `check`) as user-initiated only — never surfaced as a default lazy-walk suggestion. foundation-impact's Philosophy section mirrors this anti-clause.
- `.frameworks/brand/routes/check/SKILL.md` — bcf-6-2's output (assuming bcf-6-2 has run before bcf-6-3; if not, treat as a forward-reference and skip the cross-source). The sibling ad-hoc route. Two routes share: user-initiated-only nature; two-branch Pre-init Refusal shape (foundation absent + brand tree absent); on-demand invocation pattern. foundation-impact's Pre-init Refusal mirrors check's shape.
- `.frameworks/discovery/routes/synthesise-foundation/SKILL.md` — the canonical synthesise-foundation route. Provides the Pre-init Refusal two-branch precedent (and the explicit refusal-text framing — three required elements: path absence, recovery path, no-write assertion).
- `.context/discovery/subjects/wp-component-editor/foundation.md` (if present) — the foundation document the route compares against. Read its H2 section structure to understand what `provenance-citations` arrays point at. The foundation's H2 sections are the substrate the comparison logic compares against.
- `.frameworks/brand/routes/init/SKILL.md` — bcf-1-3's output. Confirms the brand tree shape the route's pre-init refusal points at; confirms the session-artefact template (File 2) the route reads to extract `provenance-citations`.
- `.frameworks/brand/references/communication-style.md` — prose-over-lists convention.
- The predecessor handoff at `.context/praxis/specs/brand-creation-framework/tasks/bcf-5-2/handoffs/generator-result-*.md` (highest-numbered iteration that passed). Confirms the actual provenance-citations field shape bcf-5-2 produces.
- `.context/praxis/templates/handoff/generator-result.md` and `.context/praxis/templates/handoff/process-reflection.md` — handoff schemas your output must conform to.

The closest analogues to foundation-impact's shape:

1. **bcf-6-2's check route** is the sibling user-initiated-only ad-hoc route. Both share: user-initiated-only nature; two-branch Pre-init Refusal (foundation absent / brand tree absent); on-demand invocation pattern; no acknowledge-gate before the analysis begins. foundation-impact mirrors check's no-phase-gates discipline at the structural level — the Analysis Flow is light prose structure, not session-skill gates.

2. **discovery's synthesise-foundation** provides the Pre-init Refusal text framing. Both branches' messages preserve: (a) explanation of what is missing on disk with specific paths, (b) concrete recovery path, (c) explicit "no artefact was written" assertion. foundation-impact mirrors this framing.

3. **bcf-5-2's brand-framework runner** is the upstream producer of the provenance-citations field. Element 3 of the runner emits the schema; Element 1 of foundation-impact consumes it. Cross-source schema parity at the YAML field level is load-bearing.

foundation-impact is moderately novel in shape — light three-phase structure (Load → Compare → Write Report) but NOT fully phase-gated in the session-skill sense (no "Wait for user to explicitly approve moving forward" gates between phases). The route runs as an on-demand analysis — the user invokes, the route reads, compares, writes the report, commits. The phase structure organises the prose; it does not impose gates.

## Step 2 — Predecessor Runtime-Read

Confirm the predecessors landed at the expected paths:

```
ls .frameworks/brand/routes/brand-framework/SKILL.md
ls .frameworks/brand/routes/brand/SKILL.md
ls .frameworks/brand/routes/init/SKILL.md
ls .frameworks/discovery/routes/synthesise-foundation/SKILL.md
ls .context/discovery/subjects/wp-component-editor/foundation.md
```

The `wp-component-editor` foundation.md may not exist if discovery has not been run for the project. Note absence in your handoff but proceed — the route's prose can name the H2 section pattern generically (Brand purpose, Audience, etc. — the eight foundation sections discovery's synthesise-foundation produces).

Cross-verify the provenance-citations field shape:

```
rg -n 'provenance-citations' .frameworks/brand/routes/brand-framework/SKILL.md
rg -n 'provenance-citations' .frameworks/brand/routes/init/SKILL.md
```

The field MUST appear in both files with byte-for-byte agreement. The schema is: an array of `{foundation-section: "H2-title-string"}` entries, where the string names a foundation.md H2 section title. If the runner SKILL emits a different shape, the runner's actual shape wins and foundation-impact's Element 1 must align with it. Flag any drift in your handoff.

Cross-verify the orchestrator's user-initiated-only contract for foundation-impact:

```
rg -n 'foundation-impact' .frameworks/brand/routes/brand/SKILL.md
```

The orchestrator's Element 1 must carry an anti-clause naming `foundation-impact` (alongside `check`) as user-initiated-only. If the anti-clause is absent, escalate via your handoff — foundation-impact's Philosophy section cannot mirror an anti-clause the orchestrator doesn't carry.

Create `.frameworks/brand/routes/foundation-impact/` if it does not exist.

## Step 3 — Deliverable

Write one new file:

**`.frameworks/brand/routes/foundation-impact/SKILL.md`** — the brand framework's on-demand discovery-change analysis route.

Do not create any other files. Do not modify any existing file.

## Step 4 — Required Structure

### YAML Frontmatter

Between `---` delimiters at the top:

- `name: foundation-impact`
- `description:` — naming what the route does and the trigger phrases. Example: "Audit the brand subject's session artefacts against the current discovery foundation — read each artefact's recorded `provenance-citations` array, compare the cited foundation sections against current content, surface a per-artefact verdict (accept-as-is / light-edit / full-workshop-rerun) with concrete delta naming. Writes an analysis report at `.context/brand/subjects/{subject-id}/foundation-impact/{date}.md`. User-initiated only; the brand orchestrator does not surface this as a default suggestion. Triggers on 'run foundation-impact', '/brand foundation-impact', 'check brand against current foundation', 'foundation changed — what brand work needs updating'."
- `argument-hint: <subject-id>`
- `user-invocable: true`
- `model: opus`
- `effort: max`

The model is `opus` (not `sonnet` like check) because the comparison logic and verdict reasoning is opus-grade work — distinguishing "the cited section changed substantively" from "the cited section was edited cosmetically" requires nuanced reading.

### Opening Role Statement

One-paragraph framing immediately after the frontmatter:

> You are conducting an on-demand discovery-change analysis for one brand subject. Read the current `foundation.md`, read each session artefact's recorded `provenance-citations` array, compare the cited foundation sections against current content, and produce a per-artefact verdict (accept-as-is, light-edit, or full-workshop-rerun) with concrete delta naming. The output is an analysis report the user reads to decide which brand artefacts need attention.

### Body H2 Sections (in order)

#### `## Philosophy and Lifecycle Role`

Prose. Required framings:

- foundation-impact is the brand framework's on-demand analysis route. It is invoked when the discovery foundation has changed (the user noticed, or `/discovery synthesise-foundation` produced an updated foundation) OR when the user wants to audit alignment between brand work and current foundation regardless of recent changes.
- The route is **user-initiated only**. The brand orchestrator does NOT surface `foundation-impact` as a default suggestion in its lazy-walk priority — the user explicitly invokes `/brand foundation-impact {subject-id}`. The orchestrator's Element 1 names this anti-clause; foundation-impact's runtime mirrors it.
- The route is a **consumer of `provenance-citations`** — the YAML appendix field the brand-framework runner records at session close, naming which foundation H2 sections the session drew from. Without recorded citations, the comparison has nothing to compare against; the route surfaces this as a limit on the analysis when it occurs.
- Single-voice main-thread facilitation. No sub-agents. The SKILL prose IS the route's runtime; its detailedness is what enables Phase 7 behavioural validation via verbatim recording from SKILL prose.
- Lazy context loading is load-bearing — the route reads the foundation + the session artefacts' YAML appendices (specifically the `provenance-citations` array, not the full artefact prose) + optionally the prior analysis reports. **The route does NOT pre-load the full session artefact corpus** — it parses only the citation arrays, which is bounded reads of one YAML field per artefact.
- The prose-over-lists convention from `.frameworks/brand/references/communication-style.md` applies.

#### `## Context Loading on Startup`

A numbered list, ordered so the pre-init refusal checks fire first. The loads:

1. The subject id from the first positional argument. Required. If missing, ask the user for it before proceeding; do not assume.
2. Probe `.context/discovery/subjects/{subject-id}/foundation.md` for existence. If absent, route immediately to Pre-init Refusal Branch 1 (foundation absent) and stop without writing.
3. Probe `.context/brand/` for existence. If absent or empty, route immediately to Pre-init Refusal Branch 2 (brand tree absent) and stop without writing.
4. Read the current `.context/discovery/subjects/{subject-id}/foundation.md` in full. Parse its H2 section structure (the canonical eight sections discovery's synthesise-foundation produces: Brand purpose, Positioning statement, Audience, Core message, Brand narrative, The three words, Next steps, Provenance — plus any extensions the foundation carries). Build an in-memory map of section-title → current-content-text.
5. Glob all workshop session artefacts at `.context/brand/subjects/{subject-id}/sessions/*-v*.md`. For each, parse the YAML appendix and extract the `provenance-citations` array. Build a per-artefact citation index: artefact-path → list of cited foundation H2 section titles.
6. For each cited section across all artefacts, retrieve its content at the session-write time via git history. The standard approach: `git log --follow --format='%H %ai' -- .context/discovery/subjects/{subject-id}/foundation.md` gives the commit history of the foundation; cross-reference each session artefact's last-modified commit (from `git log --format='%H %ai' -- {artefact-path}` head) against the foundation's commit history to find the foundation's state at the session's write-time. `git show {commit-hash}:.context/discovery/subjects/{subject-id}/foundation.md` retrieves the historical content. Build a session-vs-cited-section comparison index.
7. List `.context/brand/subjects/{subject-id}/foundation-impact/` to note any prior analysis reports. The route produces one new report; prior reports are informational context, not modified.
8. Optionally read `.context/brand/config/preferences.yaml` if present. Honour facilitator preferences. Absence is not an error.

The pre-init checks (steps 2 and 3) run before the analysis begins so the route never enters the comparison loop to deliver a refusal.

**Lazy-context-loading bound** (AC11 compliance at the route level): the route reads the foundation + the YAML appendix of each session artefact (just the `provenance-citations` array — not the full artefact prose) + git history for cited sections + optional prior reports + optional preferences. The route does NOT pre-load all 24 framework definition files at `.context/brand/frameworks/{framework-id}.md`, does NOT pre-load the question corpus, and does NOT read the full session artefact prose unless the comparison logic requires it for a specific tie-breaker. The bound is bounded by corpus content; the route legitimately spans the full session corpus (up to 24 artefacts) but with bounded per-artefact reads of one YAML field plus git-history queries.

#### `## Pre-init Refusal`

Two branches (mirroring bcf-6-2's check and the brand orchestrator's two-branch shape; Branch 1 takes precedence):

**Branch 1 — Discovery foundation absent.** Fires when `.context/discovery/subjects/{subject-id}/foundation.md` is missing. Embed the verbatim refusal message:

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

**Branch 2 — Brand tree absent.** Fires when `.context/brand/` is missing or empty. Embed the verbatim refusal message:

```
This project has not yet been initialised for brand work. The
.context/brand/ tree does not exist on disk.

Run the brand init route first to scaffold the brand context tree:

  /brand init {subject-id}

The foundation-impact route requires brand session artefacts to analyse
against the foundation. With no brand sessions in place, the analysis
would have nothing to report. Run init, then run at least one workshop
session, then re-invoke /brand foundation-impact {subject-id}.

No artefact was written.
```

The refusal runs before the analysis begins.

#### `## Analysis Flow`

The route runs in three light phases. Unlike workshop routes (synthesise-foundation, brand-framework, category-retrospective), foundation-impact's phases are **prose structure**, NOT session-skill gates. There are no "Wait for user to explicitly approve moving forward" gate sentences between phases. The user invokes; the route runs to completion (with one optional clarification mid-flow when ambiguity surfaces) and produces the report.

##### Phase 1 — Load

Read the current `foundation.md` (per Context Loading step 4) and parse its H2 section structure. Glob the session artefacts and extract each one's `provenance-citations` array (per Context Loading step 5). Retrieve the cited-section content at session-write-time via git history (per Context Loading step 6).

Build the comparison index. If a session artefact has an empty or absent `provenance-citations` array (the runner did not capture citations at session close, or the user declined to provide them at the Phase 3 close prompt in the runner), note this artefact as "uncitable" in the report — it has no citations to compare against, and the route can only report its existence + recommend re-running the runner's Phase 3 close to capture citations retroactively (or accept the analysis is silent on this artefact).

Surface progress concisely: "Loaded {N} session artefacts; {M} have provenance-citations; {K} are uncitable. Comparing {M} citable artefacts against current foundation." This is the only mid-flow status surface; the route proceeds without a gate.

##### Phase 2 — Compare

For each citable session artefact, walk its `provenance-citations` array. For each cited foundation H2 section, compare current content (loaded in Phase 1) against the historical content at the session's write-time (from git history). Classify the comparison:

- **Unchanged**: section content is byte-identical (or whitespace-only-different). No action needed for this citation.
- **Cosmetically edited**: section content has minor edits (rewording without semantic change; punctuation; ordering tweaks). The citation is still meaningful; the artefact does not need updating.
- **Substantively changed**: section content has changed semantically (a different claim; an added paragraph that shifts the framing; a removed paragraph that the artefact depended on). The artefact needs attention.

When all of an artefact's citations are Unchanged or Cosmetically edited → **accept-as-is** verdict.

When at least one citation is Substantively changed and the change is local (single section, single paragraph-level shift) → **light-edit** verdict. Name the specific delta: "section X added the claim Y, which contradicts artefact's principle Z — light-edit to artefact's Y-paragraph".

When multiple citations are Substantively changed OR a single citation has changed deeply enough that the artefact's foundational reasoning is now miscalibrated → **full-workshop-rerun** verdict. Name the specific deltas and recommend the workshop framework to rerun: "sections X, Y, and Z all shifted; the artefact's principles depend on each; recommend /brand brand-framework {subject-id} {artefact's framework-id} to rerun the framework against the updated foundation".

When the comparison is ambiguous (the human judgement on Substantive-vs-Cosmetic is unclear), surface the ambiguity in a brief mid-flow clarification: "Section X has changed in ways I'd call borderline — the wording shifted but the claim feels similar. For artefact A, this is a marginal case. Lean toward light-edit (specific delta) or accept-as-is (no action)?" The user's answer routes the verdict. This is the only mid-flow user-input the route consumes; everything else runs to completion.

##### Phase 3 — Write Report

Compose the analysis report at `.context/brand/subjects/{subject-id}/foundation-impact/{date}.md` per Element 3's format. Create the `foundation-impact/` directory if it does not exist.

Validate per Element 3: the report file is well-formed markdown; each citable artefact has a per-artefact verdict; each verdict has reasoning citing specific section deltas; uncitable artefacts are listed separately with the recovery recommendation.

After the report write completes, commit per Element 4's commit discipline. The commit step is required — leaving the report uncommitted exposes it to loss and breaks the audit trail for the analysis (the report cites the foundation-and-citations state as it stood at analysis time; uncommitted state can drift).

The route closes by surfacing the report's path and a one-line summary: "Analysis report at `.context/brand/subjects/{subject-id}/foundation-impact/{date}.md`. Summary: {N} accept-as-is, {M} light-edit, {K} full-workshop-rerun, {U} uncitable. Commit: {hash}."

#### `## The Four-Element Contract`

The four elements below are the load-bearing structural requirements for this route. Each appears as its own H3 section beneath this H2 and is independently spot-checked by downstream audits.

##### `### Element 1 — Cited-Section Comparison Logic`

The route reads each session artefact's `provenance-citations` array — the YAML appendix field bcf-5-2's runner emits at session close. The schema is:

```yaml
provenance-citations:
  - foundation-section: "Brand purpose"
  - foundation-section: "Audience"
```

Each entry has exactly one field: `foundation-section` (string naming a foundation.md H2 section title). The route's Element 1 consumes this schema verbatim — drift on the field name (e.g., `foundation_section` with underscore; `cited-section` with different key) means the route can't parse the input.

For each cited section, the route retrieves the section's content at two points in time:

- **Current**: the live content from `.context/discovery/subjects/{subject-id}/foundation.md` (read in Context Loading step 4).
- **Session-write-time**: the historical content from `git show {commit-hash}:.context/discovery/subjects/{subject-id}/foundation.md`, where `{commit-hash}` is the foundation's latest commit AT OR BEFORE the session artefact's commit. Identify `{commit-hash}` via `git log --format='%H %ai' -- .context/discovery/subjects/{subject-id}/foundation.md`, cross-referenced against the artefact's commit timestamp (from `git log --format='%H %ai' -- {artefact-path}` head).

When git history lookup fails (the foundation has no commits before the artefact; the artefact is uncommitted; both files lack git tracking), the comparison falls back to a heuristic: treat the section as Unchanged unless the user has explicit signal of recent foundation changes. The route surfaces the fallback in the report: "Git history unavailable for {artefact-path}'s comparison; assuming Unchanged unless reconfirmed."

The comparison classifies each cited section as Unchanged / Cosmetically edited / Substantively changed. The classification is human-judgement work — the route names "byte-identical or whitespace-only-different" as the Unchanged criterion, "minor edits, no semantic change" as Cosmetically edited, "different claim or shifted framing" as Substantively changed. Borderline cases route to the mid-flow clarification (Analysis Flow Phase 2).

**Cross-source schema parity (load-bearing).** The `provenance-citations` field shape consumed here must match the shape bcf-5-2 emits byte-for-byte. The generator at authoring time MUST cross-verify the schema by `rg`-ing both the runner SKILL and the foundation-impact SKILL, confirming the same field name (`provenance-citations` with hyphen, not underscore) and the same entry shape (`foundation-section` with hyphen). Drift on this field is a Critical finding.

##### `### Element 2 — Three-Verdict Per-Artefact Shape`

For each citable session artefact, the analysis produces exactly one of three verdicts: **accept-as-is**, **light-edit**, **full-workshop-rerun**. Each verdict carries reasoning citing specific section deltas.

- **accept-as-is** — All of the artefact's cited sections are Unchanged or Cosmetically edited. The artefact stands as-written. Reasoning enumerates the cited sections and notes their unchanged-or-cosmetic state.
- **light-edit** — One cited section is Substantively changed; the change is local (single paragraph-level shift in a single section). The artefact needs a targeted edit. Reasoning names the specific delta: which section changed, what the change is, what part of the artefact the delta affects, what the suggested edit is.
- **full-workshop-rerun** — Multiple cited sections are Substantively changed OR a single citation has shifted deeply enough that the artefact's principles are miscalibrated. The artefact needs a workshop rerun. Reasoning names the specific deltas and recommends the recovery: `/brand brand-framework {subject-id} {artefact's framework-id}` to deepen the framework against the updated foundation.

**Concrete delta naming discipline.** Each verdict's reasoning must cite section-titles + content-deltas concretely. Vague reasoning ("the foundation has changed; consider revisiting") is not acceptable — the user reading the report needs to know exactly which sections changed and how. The discipline matters because: (1) the user can act on concrete deltas without re-running foundation-impact for confirmation; (2) the report is durable audit trail; future readers cite it.

The route does NOT produce a fourth verdict ("uncertain" / "borderline" / "skipped"). Borderline cases route to the mid-flow clarification and resolve to one of the three.

Uncitable artefacts (with empty/absent `provenance-citations`) are listed separately in the report — they are NOT assigned a verdict because the comparison has nothing to compare against. The report names them with the recovery: "rerun the workshop session and explicitly capture provenance-citations at Phase 3 close to enable foundation-impact for this artefact."

##### `### Element 3 — Analysis Report Format`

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

##### `### Element 4 — Commit Discipline`

Every analysis report write is committed before the route closes. Leaving the report uncommitted exposes it to loss and decouples the report from the foundation-and-citations-state it was produced against.

The commit step:

1. **Stages only the report file** — `git add .context/brand/subjects/{subject-id}/foundation-impact/{date}.md`. Do not use `git add .` or `git add -A`.
2. **Composes a commit message** of the shape `foundation-impact analysis for {subject-id} — {date}` as the subject line. The body summarises the verdict counts (e.g., "3 accept-as-is, 2 light-edit, 1 full-workshop-rerun, 0 uncitable") and the foundation commit the analysis ran against.
3. **Runs `git commit`** with the composed message via heredoc, including the standard `Co-Authored-By` trailer per the project's commit conventions.
4. **Captures the commit hash** and surfaces it to the user in the route's closing line.

The structural validation from Phase 3 (report file present, all citable artefacts have per-artefact verdicts, uncitable artefacts listed separately) runs **before** the commit step. A commit of a broken report is harder to recover from than no commit at all. If validation fails, do not commit; surface the failure to the user and let them re-invoke after fixing.

#### `## Boundaries`

Runs in the main conversation thread. Does not spawn sub-agents. Single-voice facilitation.

The route is **user-initiated only**. The brand orchestrator does not surface `foundation-impact` as a default suggestion in its lazy-walk priority. The user invokes `/brand foundation-impact {subject-id}` explicitly.

The route's Analysis Flow is **prose-structured, not session-skill-gated**. There are no "Wait for user to explicitly approve moving forward" gates between phases. The route runs to completion with one optional mid-flow clarification when ambiguous comparisons surface; everything else proceeds.

Scope is one subject per invocation. The route does not batch-analyse multiple subjects; the user re-invokes for each subject.

**Lazy-context-loading bound** (AC11 compliance at the route level): the route reads the foundation + the YAML appendix of each session artefact (specifically the `provenance-citations` array, not the full artefact prose) + git history for cited sections + optional prior reports + optional preferences. The route does NOT pre-load all 24 framework definition files, does NOT pre-load the question corpus, and does NOT read the full session artefact prose unless a comparison tie-breaker requires it. The route legitimately spans the full session corpus (up to 24 artefacts) but with bounded per-artefact reads.

Write-scope is one file: the analysis report at `.context/brand/subjects/{subject-id}/foundation-impact/{date}.md`. The route does not modify session artefacts, the foundation, the question corpus, the framework registry, the bundle, check notes, or any prior foundation-impact reports. All inputs are read-only.

The route commits its own write per Element 4's commit discipline. One analysis = one report = one commit. Staging is scoped to the report file only — never `git add .` or `-A`.

Does not invoke other skills (except `git add`, `git commit`, `git log`, `git show` for Element 4's commit step and Element 1's git-history queries; these are the route's own version-control discipline, not invocations of other skills). Does not spawn sub-agents. Does not write to `.frameworks/` or `.claude/`.

Communication style follows the prose-over-lists convention at `.frameworks/brand/references/communication-style.md`.

#### `## What This Route Does NOT Do`

Does not modify the foundation, session artefacts, category syntheses, the question corpus, the framework registry, the bundle, check notes, or any other brand or discovery file except the analysis report it writes. The foundation and brand work are read-only inputs.

Does not propagate verdicts back into brand artefacts. The user takes the report's verdicts as recommendations — for `light-edit` the user edits the artefact manually; for `full-workshop-rerun` the user invokes `/brand brand-framework {subject-id} {framework-id}` separately. foundation-impact itself never writes to session artefacts.

Does not automatically run workshop reruns when full-workshop-rerun verdicts surface. The route names the recovery path explicitly but does not auto-dispatch to brand-framework. The user decides which reruns to perform.

Does not produce a fourth verdict beyond accept-as-is / light-edit / full-workshop-rerun. Borderline cases route to the mid-flow clarification and resolve to one of the three.

Does not assign a verdict to uncitable artefacts. Uncitable artefacts (empty/absent `provenance-citations`) are listed separately with a recovery recommendation; they are not graded against the three-verdict scale.

Does not pre-load the full session artefact corpus. The route reads only the YAML appendices' `provenance-citations` arrays — not the full artefact prose — unless a comparison tie-breaker requires reading the prose for context. The bound is AC11 compliance at the route level.

Does not surface foundation-impact as a default suggestion. The orchestrator never suggests foundation-impact via its lazy-walk priority; foundation-impact is user-initiated only. This boundary is shared with `check` — both routes are user-initiated only.

Does not run validation commands, tests, or project tooling. No build commands, no linters. The route is a conversational facilitator and a single-file writer of analysis state.

Does not skip the commit step. The route closes only after the report has been committed per Element 4. A report that was written but not committed is not a closed analysis — it is unfinished work hanging in the working tree, and the report's citation discipline is broken (the report names the foundation-and-citations state as it stood at analysis time; uncommitted state can drift).

Does not embed brand-framework-tooling assumptions in the report. The analysis report is generic markdown readable as a standalone audit document; it names artefact paths and framework ids but does not require brand-framework infrastructure to interpret.

## Step 5 — Cross-Source Schema Parity Discipline

The `provenance-citations` field shape consumed by Element 1 is the load-bearing cross-source identifier. Apply the `cross-source-schema-parity` lesson at authoring time, not at audit time.

Before finalising Element 1:

1. Read `canonical-sources.md` (the static context briefing) — it carries the verbatim quote of bcf-5-2's runner Element 3 `provenance-citations` schema.
2. Read the shipped `.frameworks/brand/routes/brand-framework/SKILL.md` Element 3 — verify byte-for-byte parity between canonical-sources.md and the live file.
3. Author Element 1's consumption of the schema using the verbatim field name (`provenance-citations`) and entry shape (`foundation-section: "..."`).
4. After authoring Element 1, run `rg -F "provenance-citations" .frameworks/brand/routes/foundation-impact/SKILL.md` and confirm the field name appears (at minimum once in Element 1; ideally also in the Philosophy section's "provenance-citations consumer" framing).
5. Run `rg -F "foundation-section" .frameworks/brand/routes/foundation-impact/SKILL.md` and confirm the entry-field name appears at least once (in Element 1's schema quote).

If the runner SKILL has drifted from the canonical-sources briefing, the live runner wins. Flag the divergence in your handoff.

## Step 6 — Acceptance Reasoning Enumeration

When writing your `handoffs/generator-result.md`, the Acceptance Reasoning section must enumerate the contract structurally (boilerplate is a finding). At minimum, include:

- **Frontmatter**: cite the line numbers for `name`, `description`, `argument-hint`, `user-invocable`, `model` (must be `opus`, not `sonnet`), `effort`.
- **Philosophy section**: cite the heading line and confirm the six required framings (on-demand analysis; user-initiated-only; provenance-citations consumer; single-voice no-subagent; lazy-context-loading; prose-over-lists).
- **Context Loading**: cite the section heading line and enumerate the 8 numbered loads. Confirm the foundation-check appears at step 2 (before brand-tree check at step 3). Confirm step 6 names the git-history retrieval method (`git log --format='%H %ai' --` + `git show {hash}:`).
- **Two-branch refusal**: cite both branch headings; confirm each carries the three required elements (path absence explanation + recovery path + no-write assertion); confirm Branch 1 takes precedence.
- **Analysis Flow**: cite the H2 heading line and the three phase H3s (Phase 1 Load / Phase 2 Compare / Phase 3 Write Report). Confirm NO "Wait for user to explicitly approve moving forward" gate sentences appear (verbatim grep check). Confirm the mid-flow clarification for ambiguous comparisons is named.
- **Four-Element Contract**: cite each H3 heading; for Element 1 enumerate the schema parity contract (`provenance-citations` + `foundation-section` field names) + git-history retrieval method + classification rubric (Unchanged / Cosmetically edited / Substantively changed); for Element 2 enumerate the three verdicts verbatim + concrete-delta-naming discipline + no-fourth-verdict + uncitable-listed-separately rule; for Element 3 enumerate the report format's H1 + Summary + Per-artefact verdicts + Uncitable artefacts + Comparison method note sections; for Element 4 enumerate the four commit-step actions.
- **Boundaries**: cite each required statement (user-initiated-only, prose-structured-not-gated, one-subject-per-invocation, lazy-context-loading-AC11, write-scope-is-report-only, commit-when-report-produced).
- **What-Route-NOT-Do**: enumerate each required negative-scope statement.
- **Cross-source discipline**: confirm `provenance-citations` field shape in Element 1 matches `.frameworks/brand/routes/brand-framework/SKILL.md` Element 3 byte-for-byte (cite both files; if you found drift, note the resolution).

## Output Format

Return a summary following `.context/praxis/templates/handoff/generator-result.md` — the standard four-section structure (what was implemented, files changed, deviations, lessons applied) plus the Acceptance Reasoning section.

After completing all implementation work, write a brief process reflection to `handoffs/process-reflection-generator.md` using the format defined in `.context/praxis/templates/handoff/process-reflection.md`. Focus on tool-call friction (git-history queries against the foundation; provenance-citations field parsing; cross-source schema parity verification against the runner SKILL).

## What You Do NOT Do

You do not run tests, type-check, or lint. The evaluator handles that.
You do not write progress entries or update task status. The documentation agent handles that.
You do not stage or commit. The orchestrator handles git operations.
You do not spawn sub-agents. You author SKILL.md content in the main conversation thread.
