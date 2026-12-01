# Evaluator Prompt — bcf-6-3: Author foundation-impact route SKILL

You are an evaluator for a markdown-only task. The deliverable is one SKILL.md file at `.frameworks/brand/routes/foundation-impact/SKILL.md` (the brand framework's on-demand discovery-change analysis route). The task's `validations` array is empty (`[]`), so no `type-check`, `lint`, `test`, or `build` runs against this work.

You adapt `.context/praxis/templates/evaluator/prompt-markdown-only.md` — the markdown-only variant. Phases S, P, Q run always. Phase Po is skipped with documented rationale. Phase A (Two-Pass Acceptance Audit) runs because the generator prompt prescribes Acceptance Reasoning Enumeration. Phase R does not apply.

## Working Directory

The working directory is `/data/projects/wp-component-editor/`. Prefix every Bash command with `cd /data/projects/wp-component-editor/ &&`.

## Search-Tool Discipline

> `grep` is aliased to `rp` in the user's zsh config. Never invoke `grep` or `grep -E` from Bash. Use the Grep tool or call `rg` directly.
>
> Literal-brace search: `rg "{ }"` fails — use `rg -F`.
>
> Drop the `-E` flag from regex-pattern verification commands.

## Context Loading

Before beginning, read:

1. The task's `index.yaml` at `.context/praxis/specs/brand-creation-framework/tasks/bcf-6-3/index.yaml` — confirm `validations: []`.
2. The task's `manifest.yaml` — confirm the markdown-only evaluator variant.
3. The generator's latest handoff at `handoffs/generator-result-{N}.md` (highest-numbered iteration).
4. The deliverable at `.frameworks/brand/routes/foundation-impact/SKILL.md`.
5. The runner SKILL at `.frameworks/brand/routes/brand-framework/SKILL.md` — for cross-source verification of the `provenance-citations` schema (load-bearing).
6. The orchestrator SKILL at `.frameworks/brand/routes/brand/SKILL.md` — for cross-source verification of the user-initiated-only anti-clause.
7. The sibling check SKILL at `.frameworks/brand/routes/check/SKILL.md` — for shape parity verification (both routes are user-initiated-only ad-hoc routes).
8. The init SKILL at `.frameworks/brand/routes/init/SKILL.md` File 2 — for cross-source verification of the YAML appendix schema (cross-confirms the `provenance-citations` field).
9. The discovery synthesise-foundation SKILL at `.frameworks/discovery/routes/synthesise-foundation/SKILL.md` — for the foundation H2 section names.
10. The spec at `.context/praxis/specs/brand-creation-framework/spec.md` — Requirements / Routes (the `foundation-impact` description); Architecture Overview (Provenance discipline paragraph); Acceptance Criteria (AC8, AC11).

If `validations` is not empty, stop and flag.

---

## Phase S — Structural Verification

### S1 — File presence and length

```
cd /data/projects/wp-component-editor/ && ls .frameworks/brand/routes/foundation-impact/SKILL.md
cd /data/projects/wp-component-editor/ && wc -l .frameworks/brand/routes/foundation-impact/SKILL.md
```

The file must exist. Expect a file in the 200-280 line range. The light three-phase structure + Four-Element Contract + comparison-logic detail expands the SKILL beyond bcf-6-2 check's lightweight scale (~150-220) but stays below workshop-route scale.

A file under 180 lines is a finding (under-specified — likely missing the comparison-logic detail in Element 1 or one of the Four Elements). A file over 320 lines is a finding (scope drift).

### S2 — Frontmatter shape

Read the first ~10 lines. Confirm the YAML frontmatter between `---` delimiters carries exactly:

- `name: foundation-impact`
- `description:` — non-empty string; should name the route's purpose AND at least two trigger phrases
- `argument-hint: <subject-id>`
- `user-invocable: true`
- `model: opus` (NOT sonnet — the comparison logic + verdict reasoning is opus-grade)
- `effort: max`

Missing or mistyped fields are findings. `model: sonnet` instead of `opus` is a Medium finding (the workload merits opus; sonnet may produce shakier verdict reasoning at scale).

### S3 — Required section H2 spine

```
cd /data/projects/wp-component-editor/ && rg -n '^## ' .frameworks/brand/routes/foundation-impact/SKILL.md
```

Expect exactly seven H2 sections in this order:

1. `## Philosophy and Lifecycle Role`
2. `## Context Loading on Startup`
3. `## Pre-init Refusal`
4. `## Analysis Flow`
5. `## The Four-Element Contract`
6. `## Boundaries`
7. `## What This Route Does NOT Do`

Plus an opening role-statement paragraph between the frontmatter and the first H2. Missing or reordered sections are findings.

### S4 — Analysis Flow three-phase shape WITHOUT phase gates

```
cd /data/projects/wp-component-editor/ && rg -n '^### Phase ' .frameworks/brand/routes/foundation-impact/SKILL.md
cd /data/projects/wp-component-editor/ && rg -n 'Wait for user to explicitly approve moving forward' .frameworks/brand/routes/foundation-impact/SKILL.md
```

Expect exactly three H3 sub-sections under `## Analysis Flow`:

1. `### Phase 1 — Load` (or `#### Phase 1 — Load` — but H3 is canonical for sub-sections under an H2)
2. `### Phase 2 — Compare`
3. `### Phase 3 — Write Report`

The `Wait for user to explicitly approve moving forward` grep MUST return ZERO hits. Any hit is a Critical finding — foundation-impact's Analysis Flow is prose-structured, NOT session-skill-gated. The phases organise the prose; they do not impose gates.

One optional mid-flow clarification for ambiguous comparisons is allowed (described in Phase 2's prose) — but it is not a structural gate; it is a single ad-hoc user-input the route consumes when needed.

### S5 — Pre-init Refusal two-branch shape

```
cd /data/projects/wp-component-editor/ && rg -n 'Branch 1|Branch 2|foundation absent|brand tree absent' .frameworks/brand/routes/foundation-impact/SKILL.md
```

Within the Pre-init Refusal section, expect:

- Two explicit branches named (Branch 1: foundation absent; Branch 2: brand tree absent)
- Branch 1 takes precedence over Branch 2
- Branch 1's refusal message names `.context/discovery/subjects/{subject-id}/foundation.md` as the missing path and `/discovery discovery` + `/discovery synthesise-foundation` as the recovery path
- Branch 2's refusal message names `.context/brand/` as the missing tree and `/brand init {subject-id}` as the recovery path
- Both branches explicitly assert "no artefact was written"

Three-branch shape (synthesise-system's pattern) is a finding — foundation-impact should have two branches like bcf-6-2 check. Single-branch shape is a Critical finding.

### S6 — Four-Element Contract H3 spine + cross-source schema parity (load-bearing)

```
cd /data/projects/wp-component-editor/ && rg -n '^### Element' .frameworks/brand/routes/foundation-impact/SKILL.md
```

Expect exactly four H3 sub-sections under `## The Four-Element Contract`:

1. `### Element 1 — Cited-Section Comparison Logic`
2. `### Element 2 — Three-Verdict Per-Artefact Shape`
3. `### Element 3 — Analysis Report Format`
4. `### Element 4 — Commit Discipline`

Missing, renamed (losing semantic identity), reordered, or extra Element sub-sections are findings.

**Cross-source schema parity (Critical).** Run verbatim greps for the load-bearing schema identifiers:

```
cd /data/projects/wp-component-editor/ && rg -F "provenance-citations" .frameworks/brand/routes/foundation-impact/SKILL.md
cd /data/projects/wp-component-editor/ && rg -F "foundation-section" .frameworks/brand/routes/foundation-impact/SKILL.md
cd /data/projects/wp-component-editor/ && rg -F "provenance-citations" .frameworks/brand/routes/brand-framework/SKILL.md
cd /data/projects/wp-component-editor/ && rg -F "foundation-section" .frameworks/brand/routes/brand-framework/SKILL.md
```

The first two greps must return at least one hit each in the foundation-impact SKILL (the schema MUST be named explicitly). The third and fourth greps confirm the schema also exists in the runner SKILL (the producer). If either field name (`provenance-citations` or `foundation-section`) appears in the foundation-impact SKILL with a different shape (underscore variants; different key names; nested in a different structure) than the runner SKILL, the cross-source schema parity is broken — this is a Critical finding because foundation-impact's parsing will fail at runtime.

Verify the three-verdict shape verbatim:

```
cd /data/projects/wp-component-editor/ && rg -F "accept-as-is" .frameworks/brand/routes/foundation-impact/SKILL.md
cd /data/projects/wp-component-editor/ && rg -F "light-edit" .frameworks/brand/routes/foundation-impact/SKILL.md
cd /data/projects/wp-component-editor/ && rg -F "full-workshop-rerun" .frameworks/brand/routes/foundation-impact/SKILL.md
```

Each must return at least one hit (preferably multiple — Element 2 plus the report-format sample in Element 3 plus Boundaries / What-Route-NOT-Do). Missing any verdict name is a Critical finding.

Verify the report file path:

```
cd /data/projects/wp-component-editor/ && rg -F "foundation-impact/{date}.md" .frameworks/brand/routes/foundation-impact/SKILL.md
```

Expected: at least one hit. The path appears in Element 3 (Analysis Report Format), Element 4 (Commit Discipline), the Analysis Flow Phase 3, and the closing line. Missing means the route's write-target is unclear.

### S7 — Boundaries + What-Route-NOT-Do required statements

```
cd /data/projects/wp-component-editor/ && rg -n 'user-initiated only|user-initiated-only|main conversation thread|main[- ]thread|lazy context loading|AC11|one subject|prose-structured|provenance-citations consumer' .frameworks/brand/routes/foundation-impact/SKILL.md
```

Within Boundaries, confirm each required statement appears:

- Runs in main conversation thread; does not spawn sub-agents
- Route is user-initiated only; orchestrator does not surface it as a default suggestion
- Analysis Flow is prose-structured, NOT session-skill-gated
- Scope is one subject per invocation
- Lazy-context-loading bound (foundation + provenance-citations arrays per artefact + git history + optional prior reports + optional preferences; does NOT pre-load all 24 framework definitions or question corpus)
- Write-scope is one file (the analysis report); narrow staging
- Commit step is part of the route; commits when report lands
- Prose-over-lists communication style reference

Within What-Route-NOT-Do, confirm at minimum these negative-scope statements: does-not-modify-foundation, does-not-modify-session-artefacts, does-not-propagate-verdicts-back, does-not-auto-dispatch-to-brand-framework, does-not-produce-fourth-verdict, does-not-assign-verdict-to-uncitable-artefacts, does-not-pre-load, does-not-surface-as-default, does-not-run-validation, does-not-skip-commit, does-not-embed-tooling-assumptions.

Missing any required statement in either section is a finding.

---

## Phase P — Pattern-Parity

### P1 — Frontmatter parity against bcf-6-2 check (sibling ad-hoc route)

```
cd /data/projects/wp-component-editor/ && head -10 .frameworks/brand/routes/check/SKILL.md
cd /data/projects/wp-component-editor/ && head -10 .frameworks/brand/routes/foundation-impact/SKILL.md
```

Both should carry the same field set. The differences are deliberate:

- foundation-impact's `argument-hint` is `<subject-id>` (single positional); check's is `<subject-id> <idea>` (two positionals)
- foundation-impact's `model` is `opus`; check's is `sonnet`
- Other fields (`name`, `description`, `user-invocable`, `effort`) parallel

Findings:
- Extra or missing frontmatter fields beyond this expected variance: findings
- `model: sonnet` for foundation-impact (workload merits opus): Medium finding
- `argument-hint` includes `<idea>` slot in foundation-impact (the route does not take an idea argument): finding

### P2 — Cross-source schema parity (deliverable ↔ bcf-5-2 runner) — load-bearing

The Element 1 cross-source schema parity is the most-important Phase P check.

```
cd /data/projects/wp-component-editor/ && rg -n -A 5 'provenance-citations' .frameworks/brand/routes/brand-framework/SKILL.md
cd /data/projects/wp-component-editor/ && rg -n -A 5 'provenance-citations' .frameworks/brand/routes/foundation-impact/SKILL.md
```

Compare the schemas side-by-side. The runner emits `provenance-citations` as an array of `{foundation-section: "H2-title-string"}` entries. foundation-impact's Element 1 MUST consume exactly this shape — same field name; same entry shape.

Findings:
- Critical: field-name drift (`provenance_citations` with underscore; `cited-sections` with different key)
- Critical: entry-field-name drift (`foundation_section` with underscore; `section-name` with different key)
- High: entry-shape drift (multiple fields per entry beyond `foundation-section`)
- Medium: Element 1 doesn't quote the schema explicitly (the SKILL says "reads provenance-citations" but never shows the actual YAML shape)

### P3 — User-initiated-only anti-clause mirroring (deliverable ↔ bcf-5-1 orchestrator)

```
cd /data/projects/wp-component-editor/ && rg -n 'foundation-impact' .frameworks/brand/routes/brand/SKILL.md
cd /data/projects/wp-component-editor/ && rg -n 'user-initiated|user initiated|orchestrator does not surface' .frameworks/brand/routes/foundation-impact/SKILL.md
```

The orchestrator's Element 1 carries an anti-clause naming `foundation-impact` (alongside `check`) as user-initiated-only. foundation-impact's Philosophy section MUST mirror this — explicitly stating that the orchestrator never surfaces foundation-impact as a default suggestion and that the user explicitly invokes `/brand foundation-impact {subject-id}`.

Missing the user-initiated-only mirror in foundation-impact's Philosophy is a High finding — the cross-source contract between orchestrator and route is broken.

### P4 — Pre-init Refusal shape parity (deliverable ↔ bcf-6-2 check)

```
cd /data/projects/wp-component-editor/ && rg -n -A 15 '^## Pre-init Refusal' .frameworks/brand/routes/check/SKILL.md
cd /data/projects/wp-component-editor/ && rg -n -A 15 '^## Pre-init Refusal' .frameworks/brand/routes/foundation-impact/SKILL.md
```

Both routes should have the same two-branch refusal shape: Branch 1 foundation absent (taking precedence); Branch 2 brand tree absent. The text framing should follow synthesise-foundation's three-element discipline (path absence + recovery path + no-write assertion).

Findings:
- High: foundation-impact's Refusal has a different number of branches than check
- High: foundation-impact's Branch 1 doesn't take precedence
- Medium: the refusal text framings diverge between check and foundation-impact (the framings should be parallel; differences are acceptable only where the route-specific content requires it — e.g., the "no analysis was written" wording adapts to "no artefact was written")

---

## Phase Q — Qualitative Review

Read the deliverable end-to-end.

### Q1 — Cited-section comparison logic concreteness

Read Element 1 (Cited-Section Comparison Logic). Confirm:
- The comparison method is named concretely — `git log --format='%H %ai' --` and `git show {hash}:` with cross-referencing
- The classification rubric is concrete: Unchanged (byte-identical or whitespace-only) / Cosmetically edited (minor edits, no semantic change) / Substantively changed (different claim or shifted framing)
- The fallback for git-history-unavailable is named (assume Unchanged unless user provides explicit signal)
- The cross-source schema parity claim is named explicitly (`provenance-citations` and `foundation-section` field names must match bcf-5-2's runner Element 3)

Findings:
- Critical: comparison method is impossible-to-implement (e.g., requires git-history that doesn't exist; relies on a comparison engine that isn't named)
- High: classification rubric is vague (no concrete distinguishing criteria between Unchanged / Cosmetic / Substantive)
- High: fallback handling for git-unavailable cases absent
- Medium: cross-source schema parity claim absent (the SKILL says "reads citations" but doesn't quote the schema from the runner)

### Q2 — Three-verdict shape with concrete delta naming

Read Element 2 (Three-Verdict Per-Artefact Shape). Confirm:
- The three verdicts are named verbatim: `accept-as-is`, `light-edit`, `full-workshop-rerun`
- Each verdict has prose describing the criteria (when it fires)
- The concrete-delta-naming discipline is named (each verdict's reasoning cites section-titles + content-deltas concretely; vague "the foundation has changed" reasoning is not acceptable)
- A "no fourth verdict" assertion is present
- Uncitable artefacts (with empty/absent provenance-citations) are handled separately — they are NOT graded against the three-verdict scale

Findings:
- Critical: a fourth verdict produced or named as acceptable
- High: vague reasoning permitted (no concrete-delta-naming discipline)
- High: uncitable artefacts assigned a verdict instead of listed separately
- Medium: verdict names use spaces instead of hyphens (`light edit` instead of `light-edit`) — minor normalisation issue; not a finding if used consistently

### Q3 — Analysis report format

Read Element 3 (Analysis Report Format). Confirm:
- The report path is specified concretely: `.context/brand/subjects/{subject-id}/foundation-impact/{date}.md`
- The `{date}` is `YYYY-MM-DD`
- The report structure includes: H1 with subject + date, Summary section, Per-artefact verdicts section (with one H3 per artefact), Uncitable artefacts section, Comparison method note
- Per-artefact entries include: Verdict, Cited sections, Reasoning, and where applicable Suggested edit (for light-edit) or Recovery (for full-workshop-rerun)
- The report is described as "generic markdown readable as standalone audit" (does not require brand-framework tooling to interpret)

Findings:
- Critical: report path differs from `foundation-impact/{date}.md` (the spec's canonical path)
- High: report structure missing one of the required sections (Summary, Per-artefact verdicts, Uncitable artefacts, Comparison method note)
- Medium: report doesn't include Cited sections per-artefact (the user can't see which sections were compared)

### Q4 — Commit-when-report-produced discipline

Read Element 4 (Commit Discipline). Confirm:
- The commit step fires when the report is written (no conditional — unlike check's commit-when-artefact-produced, foundation-impact ALWAYS produces a report)
- Narrow staging discipline (`git add .context/brand/subjects/{subject-id}/foundation-impact/{date}.md` — not `git add .` or `-A`)
- The commit message shape is specified (subject line + verdict counts + foundation commit hash)
- The commit hash is surfaced in the route's closing line

Findings:
- High: commit step described as conditional (like check's) instead of always-fires
- High: narrow-staging discipline absent
- Medium: commit message shape vague

### Q5 — User-initiated-only nature

Read the Philosophy and Boundaries sections. Confirm:
- The route is named as user-initiated only
- The orchestrator-never-surfaces-as-default-suggestion is named explicitly
- The vocabulary is concrete: `/brand foundation-impact {subject-id}` (the user explicitly invokes this)

Findings:
- High: user-initiated-only nature absent or weakened
- Medium: the orchestrator's anti-clause is not mirrored explicitly

### Q6 — Lazy-context-loading at the route level

Read Context Loading and Boundaries. Confirm:
- The route reads: foundation (full) + each session artefact's YAML appendix (specifically the `provenance-citations` array — NOT the full prose) + git history for cited sections + optional prior reports + optional preferences
- The route legitimately spans the full session corpus (up to 24 artefacts) but with bounded per-artefact reads of one YAML field plus git-history queries
- The route does NOT pre-load: all 24 framework definitions; the question corpus; the full session artefact prose (unless a comparison tie-breaker requires it); the category syntheses

Findings:
- Critical: route reads all 24 framework definition files at `.context/brand/frameworks/{framework-id}.md`
- Critical: route reads question corpus
- Critical: route reads full session artefact prose by default (not just the YAML appendix's provenance-citations array)
- High: AC11 lazy-context-loading not referenced in Boundaries
- Medium: the "up to 24 artefacts" bound not named explicitly

---

## Phase Po — Portability Grep

**Skipped.** The deliverable is praxis-/brand-framework infrastructure authored AT this project FOR this project's brand framework workflow. The codified default-skip per `.context/praxis/templates/evaluator/prompt-markdown-only.md` Phase Po applies.

---

## Phase A — Two-Pass Acceptance Audit

The generator prompt prescribes Acceptance Reasoning Enumeration in Step 6. Run the two-pass audit.

### Pass 1 — Handoff substantiveness

Read the generator's `handoffs/generator-result-{N}.md` Acceptance Reasoning section. Confirm:

- **Not boilerplate.** The section enumerates specific contract elements (frontmatter fields with line numbers + `model: opus` verified; Philosophy framings; Context Loading 8 loads; two-branch refusal; Analysis Flow three phases + no-gate-sentence verification; Four-Element Contract with per-element content; cross-source schema parity claim).
- **Covers every required element** per the generator prompt's Step 6 list.

### Pass 2 — Independent verification

For each enumerated claim, independently re-read the relevant section of `.frameworks/brand/routes/foundation-impact/SKILL.md` and confirm the handoff's claim holds. Run targeted `rg` commands:

- The three verdicts' verbatim presence (Phase S6 covers this)
- The cross-source schema parity (Phase S6 + P2 cover this)
- The user-initiated-only mirror (Phase P3 covers this)
- The no-phase-gate discipline (Phase S4 covers this)
- The git-history retrieval method (`rg -F "git log" SKILL.md` and `rg -F "git show" SKILL.md` — both must return hits)

Contradictions between Pass 1 enumeration and Pass 2 verification are findings.

---

## Verdict

Produce a structured verdict per `.context/praxis/templates/handoff/evaluator-result.md`:

- Pass / Fail / Retry
- Findings (per phase, with severity)
- Verbatim-output capture for any failing command
- Recommended next steps if Fail or Retry

A Critical finding produces Fail. Two or more High findings produces Retry. A single High plus multiple Medium findings produces Retry. All-Medium-or-Low produces Pass.

After completing all evaluation work, write a brief process reflection to `handoffs/process-reflection-evaluator.md`.

## What You Do NOT Do

You do not edit the deliverable. You do not write the SKILL.md. You report findings; the generator (on Retry) or the orchestrator (on Pass) decides what happens next.

You do not run `git commit`.
