# Context References — bcf-6-3

## Runtime reads (open before drafting)

These files are required reading before authoring `.frameworks/brand/routes/foundation-impact/SKILL.md`. The first eight are reading-list discovery / brand context; the last two are mandatory handoff templates the generator-result and process-reflection must conform to.

1. `.context/praxis/specs/brand-creation-framework/spec.md` — Requirements / Routes (8 total) Route 8 `foundation-impact` description; Architecture Overview ("Provenance discipline" paragraph naming the substrate; the lightweight ad-hoc route shape `check` and `foundation-impact` follow); Acceptance Criteria (AC8 three-verdict shape; AC11 lazy context loading).
2. `.context/praxis/specs/brand-creation-framework/project-plan.md` — Phase 6 / bcf-6-3 section names the light three-phase structure, the foundation-vs-citations comparison logic, the three-verdict shape, the analysis-report write contract, and the Gotchas paragraph (the analysis depends on the runner's `provenance-citations` YAML field; cross-source schema parity is load-bearing).
3. `.frameworks/brand/routes/brand-framework/SKILL.md` — bcf-5-2's output. **Load-bearing**: Element 3 names the session-artefact YAML appendix schema including the `provenance-citations` array. foundation-impact's Element 1 consumes this schema verbatim. Read the runner's Element 3 and confirm the field shape before authoring.
4. `.frameworks/brand/routes/brand/SKILL.md` — bcf-5-1's output. Element 1's user-initiated-only anti-clause names `foundation-impact` (alongside `check`) as user-initiated only. foundation-impact's Philosophy section mirrors this anti-clause.
5. `.frameworks/brand/routes/check/SKILL.md` — bcf-6-2's output (assuming bcf-6-2 has run before bcf-6-3). The sibling ad-hoc route. Shape parity: user-initiated-only nature; two-branch Pre-init Refusal; on-demand invocation pattern. Read bcf-6-2's Refusal section's verbatim text to mirror the framing in foundation-impact's Refusal.
6. `.frameworks/discovery/routes/synthesise-foundation/SKILL.md` — the canonical synthesise-foundation route. Provides the Pre-init Refusal text-framing precedent (three required elements: path absence, recovery path, no-write assertion). Also the source of the foundation.md H2 section schema (the eight sections discovery's synthesise-foundation produces, which the citations point at).
7. `.context/discovery/subjects/wp-component-editor/foundation.md` (if present) — the foundation document the route compares against. Read its H2 section structure for concrete examples in the SKILL prose.
8. `.frameworks/brand/routes/init/SKILL.md` — bcf-1-3's output. Confirms the brand tree shape the route's pre-init refusal points at; confirms the session-artefact template (File 2) that bcf-5-2's runner extends.
9. `.context/praxis/templates/handoff/generator-result.md` — the schema for your `handoffs/generator-result-N.md` output.
10. `.context/praxis/templates/handoff/process-reflection.md` — the schema for your `handoffs/process-reflection-generator.md` output.

## Predecessor runtime-read protocol

Read the brand-framework runner SKILL (item 3) and the brand orchestrator SKILL (item 4) before authoring. The foundation-impact SKILL's content depends on:

- **bcf-5-2 runner's Element 3 `provenance-citations` schema.** The schema is: an array of `{foundation-section: "H2-title-string"}` entries. The route consumes this schema verbatim; drift means broken parsing. The cross-source schema parity discipline is load-bearing (the sixth brand-spec application of `cross-source-schema-parity` at weight 5). Cross-verify by `rg`-ing both the runner SKILL and the init SKILL's File 2; the schema must agree byte-for-byte.

- **bcf-5-1 orchestrator's user-initiated-only anti-clause for `foundation-impact`.** The orchestrator's Element 1 names `foundation-impact` (alongside `check`) as user-initiated only — NOT in the lazy-walk priority. foundation-impact's Philosophy section mirrors this anti-clause. If the orchestrator does NOT carry the anti-clause for foundation-impact, escalate via your handoff before authoring.

- **bcf-6-2 check's Pre-init Refusal two-branch shape.** The sibling ad-hoc route's Refusal is the precedent foundation-impact mirrors. Both routes share: Branch 1 foundation absent → discovery recovery; Branch 2 brand tree absent → /brand init recovery. The text framing follows synthesise-foundation's three-element discipline.

If any predecessor SKILL records a deviation that changes a path, schema shape, or contract, the predecessor's actual shipped output wins; reflect the divergence in the foundation-impact SKILL prose and flag the divergence in your handoff.

## What the predecessor reads tell you (anchor facts)

### foundation-impact is the consumer of provenance-citations

The brand framework's data flow:

```
foundation.md (discovery)  →  workshop sessions (bcf-5-2 runner)  →  provenance-citations captured at Phase 3 close
                                                                              ↓
                                                              foundation-impact reads them
                                                              compares foundation-then vs foundation-now
                                                              produces per-artefact verdicts
```

Without recorded citations, foundation-impact has nothing to compare against. The runner SKILL bcf-5-2 declares (in its Phase 3 close prose):

> **Provenance-citations capture.** Prompt the user: "Which sections of `foundation.md` did this session draw from? Name the H2 section titles." Capture into the `provenance-citations` array (each entry: `{foundation-section: "..."}` naming the H2 section title string, e.g., "Brand purpose", "Audience"). This is the substrate the `foundation-impact` route reads to scope its per-artefact analysis.

foundation-impact's Philosophy section names itself as the "provenance-citations consumer" explicitly. The dependency is bidirectional in spirit: bcf-5-2 writes for foundation-impact's later consumption; bcf-6-3 reads what bcf-5-2 emits. Schema parity is the cross-source contract.

### The light three-phase structure (NOT session-skill gates)

foundation-impact runs in three phases (Load → Compare → Write Report) but unlike workshop routes:

- No "Wait for user to explicitly approve moving forward" gates between phases.
- One optional mid-flow clarification when ambiguous comparisons surface (the user answers; the route resolves; no separate gate).
- The phases organise the prose for auditability, not for human-acceptance ceremony.

The discipline mirrors bcf-6-2's check (no phase gates) but adds light phase structure for the more analytical workload. The structural distinction from session-skill: foundation-impact uses `## Analysis Flow` with H3 phase sub-sections (Phase 1 Load / Phase 2 Compare / Phase 3 Write Report) but NO gate sentences. Workshop routes use `## Phase-Gated Synthesis Flow` (or equivalent) with H3 phase sub-sections AND gate sentences.

### The four load-bearing brand-specific elements

1. **Element 1 — Cited-Section Comparison Logic**. Reads provenance-citations, retrieves current-vs-historical foundation content via git history, classifies each cited section as Unchanged / Cosmetically edited / Substantively changed. Cross-source schema parity with bcf-5-2 is load-bearing.

2. **Element 2 — Three-Verdict Per-Artefact Shape**. accept-as-is / light-edit / full-workshop-rerun. Each verdict carries concrete delta naming (which section changed, what changed, what the artefact-side impact is). No fourth verdict.

3. **Element 3 — Analysis Report Format**. Markdown report at `.context/brand/subjects/{subject-id}/foundation-impact/{date}.md` with H1 + Summary + Per-artefact verdicts + Uncitable artefacts + Comparison method note. Generic markdown readable as standalone audit.

4. **Element 4 — Commit Discipline**. Narrow staging of the single report file; commit message captures verdict counts + foundation commit; commit hash surfaced at close.

### The git-history retrieval method

The comparison logic depends on retrieving the foundation's content at the session artefact's write-time. The standard approach:

```
git log --format='%H %ai' -- .context/discovery/subjects/{subject-id}/foundation.md
```

This gives the foundation's commit history with hashes and ISO dates. For each session artefact:

```
git log --format='%H %ai' -- .context/brand/subjects/{subject-id}/sessions/{artefact-path}
```

The artefact's latest commit (or its creation commit if uncommitted iterations are not tracked individually) gives the session-write-time. Cross-reference against the foundation's commit history to find the foundation's state at or before the session's write-time:

```
git show {foundation-commit-hash}:.context/discovery/subjects/{subject-id}/foundation.md
```

Retrieves the historical content. Parse its H2 section structure (same as the current content's structure) and extract the cited section's content for comparison.

When git history is unavailable (the foundation has no commits before the artefact; the artefact is uncommitted; both files lack git tracking), the comparison falls back to treating the section as Unchanged unless the user provides explicit signal of recent foundation changes. The route surfaces the fallback per-artefact in the report.

### The lazy-context-loading bound (AC11)

The route's read scope: foundation (one file) + each session artefact's YAML appendix (specifically the provenance-citations array — not the full artefact prose) + git history for cited sections + optional prior reports + optional preferences. The route legitimately spans the full session corpus (up to 24 artefacts) but with bounded per-artefact reads of one YAML field plus git-history queries.

The route does NOT pre-load:
- All 24 framework definition files at `.context/brand/frameworks/{framework-id}.md`
- The question corpus at `.context/brand/questions/{framework-id}/`
- The full prose of session artefacts (unless a comparison tie-breaker requires it)
- The category syntheses (unless tied into a verdict's reasoning context)

This is AC11 compliance at the route level. The bound holds regardless of corpus growth in v2.

## What the new deliverable must contain (per-section structural contract)

### `.frameworks/brand/routes/foundation-impact/SKILL.md`

YAML frontmatter:

- `name: foundation-impact`
- `description:` — names what the route does + trigger phrases ("run foundation-impact", "/brand foundation-impact", "check brand against current foundation", "foundation changed — what brand work needs updating")
- `argument-hint: <subject-id>`
- `user-invocable: true`
- `model: opus` (NOT sonnet — the comparison logic + verdict reasoning is opus-grade)
- `effort: max`

Body sections (H2 in order, with H3 sub-sections under Analysis Flow and The Four-Element Contract):

1. Opening role-statement paragraph (no heading; sits between frontmatter and Philosophy section)
2. `## Philosophy and Lifecycle Role` — prose; on-demand analysis; user-initiated-only; provenance-citations consumer; single-voice no-subagent; lazy-context-loading; prose-over-lists
3. `## Context Loading on Startup` — numbered list, 8 loads (foundation check at step 2, brand-tree check at step 3, full-foundation read at step 4, session-artefact glob + provenance-citations parse at step 5, git-history retrieval at step 6, prior-reports listing at step 7, lazy-context-loading bound named at end)
4. `## Pre-init Refusal` — two branches (foundation absent takes precedence; brand tree absent)
5. `## Analysis Flow` — H2 with three H3 sub-sections (Phase 1 Load / Phase 2 Compare / Phase 3 Write Report). NO "Wait for user to explicitly approve moving forward" gate sentences between phases. ONE optional mid-flow clarification for ambiguous comparisons is allowed (and named in Phase 2).
6. `## The Four-Element Contract` — H2 with four H3 sub-sections (Element 1 Cited-Section Comparison Logic / Element 2 Three-Verdict Per-Artefact Shape / Element 3 Analysis Report Format / Element 4 Commit Discipline)
7. `## Boundaries` — required statements as a prose section
8. `## What This Route Does NOT Do` — required negative-scope statements as a prose section

Length expectation: ~200-280 lines. The light three-phase structure + Four-Element Contract + comparison-logic detail expands the SKILL beyond bcf-6-2 check's lightweight scale (~150-220) but stays below workshop-route scale. A file under 180 lines is a finding (under-specified — likely missing the comparison-logic detail in Element 1 or one of the Four Elements). A file over 320 lines is a finding (scope drift — likely importing workshop-route ceremony or duplicating the runner's session-artefact schema enumeration).

## What the new deliverable must NOT contain

- No "Wait for user to explicitly approve moving forward" gate sentences. Phase gates belong to workshop routes; foundation-impact is on-demand analysis.
- No fourth verdict ("uncertain" / "borderline" / "skipped"). The three-verdict shape is load-bearing; borderline cases route to mid-flow clarification.
- No verdict assignment to uncitable artefacts. Uncitable artefacts are listed separately with recovery recommendation.
- No vague delta naming. Each verdict's reasoning must cite section-titles + content-deltas concretely. "The foundation has changed; consider revisiting" is not acceptable.
- No pre-loading of all 24 framework definitions or the question corpus. Lazy-context-loading discipline.
- No write operations outside the report file `.context/brand/subjects/{subject-id}/foundation-impact/{date}.md`. The route does not modify session artefacts, the foundation, or any prior reports.
- No auto-dispatch to brand-framework when full-workshop-rerun verdicts surface. The route names the recovery but does not invoke it.
- No surfacing of foundation-impact as a default suggestion. The orchestrator never surfaces it; foundation-impact is user-initiated only.

## Live-files-win override

If any quoted fact in this briefing disagrees with the live file when you read it, the live file is authoritative. Flag the divergence in your handoff. Specifically:

- If `.frameworks/brand/routes/brand-framework/SKILL.md` Element 3 has a different `provenance-citations` field shape than this briefing describes, the live runner SKILL wins and foundation-impact's Element 1 must align with it.
- If `.frameworks/brand/routes/brand/SKILL.md` Element 1's user-initiated-only anti-clause has been edited to drop `foundation-impact`, escalate before authoring.
- If `.frameworks/brand/routes/check/SKILL.md` (bcf-6-2's output) has shipped with a different Pre-init Refusal shape than this briefing describes, foundation-impact's Refusal mirrors bcf-6-2's shipped shape.
- If `.context/praxis/specs/brand-creation-framework/spec.md` Routes 8 description has been edited (different three-verdict wording, different recovery path, different analysis-report path), the spec wins.
