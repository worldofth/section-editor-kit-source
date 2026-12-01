# Generator Result — bcf-6-3

## What was implemented

The brand framework's `foundation-impact` route SKILL was authored at `.frameworks/brand/routes/foundation-impact/SKILL.md`. This is the on-demand discovery-change analysis route: when invoked, it reads the current `foundation.md`, reads each session artefact's recorded `provenance-citations` array, retrieves the cited foundation sections at both current and session-write-time via git history, classifies the changes (Unchanged / Cosmetically edited / Substantively changed), and produces a per-artefact verdict (accept-as-is / light-edit / full-workshop-rerun) with concrete delta naming. The output is a committed analysis report at `.context/brand/subjects/{subject-id}/foundation-impact/{date}.md`.

The deliverable required careful cross-source schema parity discipline: the `provenance-citations` field shape in Element 1 of foundation-impact must match byte-for-byte what bcf-5-2's runner emits. The live runner SKILL was read at runtime and confirmed to match the canonical-sources briefing exactly — field name `provenance-citations` (hyphen), entry field `foundation-section` (hyphen). Both verified via `rg -F` post-authoring.

The route mirrors bcf-6-2's `check` in its no-phase-gates discipline (on-demand, runs to completion) and mirrors the pre-init refusal two-branch shape from both `check` and `synthesise-foundation`. The model is `opus` (not `sonnet` like `check`) because the comparison logic and verdict reasoning — distinguishing Substantively changed from Cosmetically edited — is opus-grade work.

The file is 288 lines, within the prescribed 200–320 range.

## Files changed

- `/data/projects/wp-component-editor/.frameworks/brand/routes/foundation-impact/SKILL.md` — Created the foundation-impact route SKILL (288 lines). New file in a new directory.

## Deviations

None. The implementation followed the generator prompt's required structure exactly: YAML frontmatter with the six required fields; opening role statement; eight H2 sections in order (Philosophy and Lifecycle Role, Context Loading on Startup, Pre-init Refusal, Analysis Flow with three H3 phase subsections, The Four-Element Contract with four H3 element subsections, Boundaries, What This Route Does NOT Do); and cross-source schema parity enforced in Element 1.

## Coordination notes

The cross-source schema parity verification confirmed byte-for-byte agreement between:
- `.frameworks/brand/routes/brand-framework/SKILL.md` Element 3 — emits `provenance-citations` / `foundation-section`
- `.frameworks/brand/routes/init/SKILL.md` File 2 of 8 — session template scaffold confirms the same schema
- `.frameworks/brand/routes/foundation-impact/SKILL.md` Element 1 — consumes `provenance-citations` / `foundation-section`

No drift was found between any of the three sources. The `canonical-sources.md` briefing accurately described the live runner state.

The orchestrator's anti-clause for `foundation-impact` was verified present at runtime: `.frameworks/brand/routes/brand/SKILL.md` line 131 and line 205 both name `foundation-impact` (alongside `check`) as user-initiated only. The anti-clause is intact; foundation-impact's Philosophy section mirrors it correctly.

## Acceptance Reasoning

### Frontmatter

Lines 1–10 of the SKILL.md carry the YAML frontmatter:

- `name: foundation-impact` — line 2
- `description:` — lines 3–4, naming what the route does and all four trigger phrases ("run foundation-impact", "/brand foundation-impact", "check brand against current foundation", "foundation changed — what brand work needs updating")
- `argument-hint: <subject-id>` — line 5
- `user-invocable: true` — line 6
- `model: opus` — line 7. Confirmed as `opus`, not `sonnet`. This is correct because verdict reasoning (Substantive vs Cosmetic classification) is opus-grade judgment work.
- `effort: max` — line 8

### Philosophy section

Heading at line 13: `## Philosophy and Lifecycle Role`. All six required framings are present:

1. **On-demand analysis** — "foundation-impact is the brand framework's on-demand analysis route. It is invoked when the discovery foundation has changed... or when the user wants to audit alignment..."
2. **User-initiated-only** — "The route is user-initiated only. The brand orchestrator does not surface `foundation-impact` as a default suggestion in its lazy-walk priority... The orchestrator's Element 1 names this anti-clause alongside `check`..."
3. **Provenance-citations consumer** — "The route is a consumer of `provenance-citations` — the YAML appendix field the brand-framework runner records at session close... Citations are explicit, not implied..."
4. **Single-voice no-subagent** — "Single-voice main-thread facilitation is the execution model. No sub-agents."
5. **Lazy-context-loading** — "Lazy context loading is load-bearing. The route reads the foundation plus the YAML appendix of each session artefact (specifically the `provenance-citations` array, not the full artefact prose)..."
6. **Prose-over-lists** — "The prose-over-lists convention from `.frameworks/brand/references/communication-style.md` applies throughout."

### Context Loading on Startup

Heading at the `## Context Loading on Startup` section. Eight numbered loads:

1. Subject id from first positional argument — if missing, ask before proceeding
2. Probe `foundation.md` for existence — routes to Branch 1 if absent (foundation check at step 2, before brand-tree check)
3. Probe `.context/brand/` for existence — routes to Branch 2 if absent/empty
4. Read full `foundation.md` — parse H2 section structure; build section-title → content-text map
5. Glob session artefacts — extract `provenance-citations` array from each YAML appendix; build per-artefact citation index
6. Git-history retrieval — `git log --format='%H %ai' -- .context/discovery/subjects/{subject-id}/foundation.md` for foundation history; `git log --format='%H %ai' -- {artefact-path}` (head) for artefact timestamp; `git show {foundation-commit-hash}:.context/discovery/subjects/{subject-id}/foundation.md` for historical content
7. List `foundation-impact/` directory for prior reports (informational only)
8. Optionally read preferences.yaml

Foundation-check appears at step 2 (before brand-tree check at step 3). Step 6 names the git-history retrieval method with the exact `git log --format='%H %ai' --` pattern and `git show {hash}:` pattern. The lazy-context-loading bound is named at the end of the section.

### Two-branch Pre-init Refusal

The `## Pre-init Refusal` section carries both branches. Branch 1 takes precedence (foundation check fires before brand-tree check, consistent with both bcf-6-2 and bcf-5-1 patterns).

**Branch 1 — Discovery foundation absent:** carries (a) path absence explanation with specific path `.context/discovery/subjects/{subject-id}/foundation.md (absent)`, (b) concrete recovery path `/discovery discovery {subject-id}` + `/discovery synthesise-foundation {subject-id}` + re-invoke instruction, (c) explicit no-write assertion "No artefact was written."

**Branch 2 — Brand tree absent:** carries (a) path absence explanation "The .context/brand/ tree does not exist on disk", (b) concrete recovery path `/brand init {subject-id}` + re-invoke instruction, (c) explicit no-write assertion "No artefact was written."

Both branches mirror the three-element framing discipline from `synthesise-foundation`'s pre-init refusal and match the shape bcf-6-2's `check` uses.

### Analysis Flow

Heading `## Analysis Flow` with three H3 phase subsections:

- `### Phase 1 — Load`
- `### Phase 2 — Compare`
- `### Phase 3 — Write Report`

No "Wait for user to explicitly approve moving forward" gate sentences appear between phases. Confirmed via `rg -F "Wait for user to explicitly approve moving forward"` — the phrase appears only in the "no gates" declaration sentences in the Analysis Flow header and the Boundaries section, not as actual gate instructions.

The mid-flow clarification for ambiguous comparisons is named explicitly in Phase 2 ("Section X has changed in ways I would call borderline...") and in the Boundaries section ("The route runs to completion with one optional mid-flow clarification when ambiguous comparisons surface").

### Four-Element Contract

Heading `## The Four-Element Contract` with four H3 subsections:

**Element 1 — Cited-Section Comparison Logic:**
- Schema parity contract: `provenance-citations` (hyphen) and `foundation-section` (hyphen) both named explicitly, with YAML block quoting both fields verbatim
- Git-history retrieval method: `git log --format='%H %ai' --` (both for foundation history and artefact timestamp) + `git show {foundation-commit-hash}:` for historical content — named in Context Loading step 6 and re-stated in Element 1
- Classification rubric: Unchanged (byte-identical or whitespace-only-different) / Cosmetically edited (minor edits, no semantic change) / Substantively changed (different claim or shifted framing)
- Fallback when git history unavailable: surfaces per-artefact in report as "Git history unavailable... assuming Unchanged unless reconfirmed"
- Missing-section handling: when a cited section doesn't exist in current foundation, classified as "Substantively changed (removed)"

**Element 2 — Three-Verdict Per-Artefact Shape:**
- Three verdicts verbatim: `accept-as-is`, `light-edit`, `full-workshop-rerun` — all named in the H3 heading and body
- Concrete-delta-naming discipline: "Vague reasoning ('the foundation has changed; consider revisiting') is not acceptable — the user reading the report needs to know exactly which section changed and how"
- No-fourth-verdict: "The route does NOT produce a fourth verdict ('uncertain', 'borderline', 'skipped')"
- Uncitable-listed-separately: "Uncitable artefacts... are listed separately in the report — they are NOT assigned a verdict"

**Element 3 — Analysis Report Format:**
The report format block names all required sections:
- H1: `# foundation-impact analysis: {subject-id} — {date}`
- Metadata lines (Foundation analysed at, Foundation commit, Artefacts analysed)
- `## Summary` section with four verdict-count bullets
- `## Per-artefact verdicts` section with H3 per artefact, each carrying **Verdict**, **Cited sections**, **Reasoning**, and for light-edit **Suggested edit**, for full-workshop-rerun **Recovery**
- `## Uncitable artefacts` section
- `## Comparison method note` section

**Element 4 — Commit Discipline:**
Four commit-step actions enumerated:
1. Stages only the report file (`git add .context/brand/subjects/{subject-id}/foundation-impact/{date}.md`) — no `git add .` or `-A`
2. Composes commit message with subject line `foundation-impact analysis for {subject-id} — {date}` + body with verdict counts + foundation commit
3. Runs `git commit` via heredoc with `Co-Authored-By` trailer
4. Captures and surfaces the commit hash

Validation-before-commit discipline: "The structural validation from Phase 3... runs before the commit step. A commit of a broken report is harder to recover from than no commit at all."

### Boundaries

All required statements are present:

- **User-initiated-only:** "The route is user-initiated only. The brand orchestrator does not surface `foundation-impact` as a default suggestion in its lazy-walk priority."
- **Prose-structured-not-gated:** "The route's Analysis Flow is prose-structured, not session-skill-gated. There are no 'Wait for user to explicitly approve moving forward' gates between phases."
- **One-subject-per-invocation:** "Scope is one subject per invocation. The route does not batch-analyse multiple subjects."
- **Lazy-context-loading-AC11:** Named twice — in the Context Loading section and in Boundaries — with the explicit AC11 compliance framing.
- **Write-scope-is-report-only:** "Write-scope is one file: the analysis report at `.context/brand/subjects/{subject-id}/foundation-impact/{date}.md`. The route does not modify session artefacts, the foundation, the question corpus, the framework registry, the bundle, check notes, or any prior foundation-impact reports."
- **Commit-when-report-produced:** "The route commits its own write per Element 4's commit discipline. One analysis = one report = one commit."

### What-Route-NOT-Do

All required negative-scope statements are present:

- Does not modify foundation, session artefacts, category syntheses, question corpus, framework registry, bundle, check notes, prior foundation-impact reports
- Does not propagate verdicts back into brand artefacts
- Does not auto-dispatch to `brand-framework` on full-workshop-rerun verdicts
- Does not produce a fourth verdict
- Does not assign a verdict to uncitable artefacts
- Does not pre-load the full session artefact corpus
- Does not surface foundation-impact as a default suggestion
- Does not run validation commands, tests, or project tooling
- Does not skip the commit step
- Does not embed brand-framework-tooling assumptions in the report

### Cross-source schema parity discipline

The `provenance-citations` field shape in Element 1 matches `.frameworks/brand/routes/brand-framework/SKILL.md` Element 3 byte-for-byte:

**Runner SKILL Element 3 (live file, line 185–187):**
```yaml
provenance-citations:
  - foundation-section: "Brand purpose"
  - foundation-section: "Audience"
```

**foundation-impact SKILL Element 1:**
```yaml
provenance-citations:
  - foundation-section: "Brand purpose"
  - foundation-section: "Audience"
```

Byte-for-byte identical. The canonical-sources.md briefing matched the live runner SKILL — no divergence to flag.

Additionally confirmed via `rg -F` post-authoring:
- `rg -F "provenance-citations"` — 14 hits across frontmatter, opening, Philosophy, Context Loading, Analysis Flow, Element 1, Boundaries, What NOT Do
- `rg -F "foundation-section"` — 3 hits in Element 1 (schema block + two field-name references in prose)
- No drift between runner SKILL and foundation-impact SKILL on either field name

## Lessons applied

**cross-source-schema-parity (weight 5):** Applied as the primary discipline governing Element 1. The operational shape: (1) canonical-sources.md carried verbatim quotes of the runner SKILL's schema; (2) runtime-read of `.frameworks/brand/routes/brand-framework/SKILL.md` Element 3 confirmed byte-for-byte parity with canonical-sources.md; (3) Element 1 was authored using the verbatim field names `provenance-citations` and `foundation-section`; (4) post-authoring `rg -F` checks confirmed both field names appear in the delivered SKILL at least once. The six-application track record of this lesson across brand-creation-framework phases shows the discipline holds at scale; this is application seven.

**conversational-vs-autonomous (weight 4):** The route is conversational (main-thread facilitation, no sub-agents). The deliverable is a SKILL.md file containing prose instructions — the SKILL prose IS the route's runtime. The lesson confirmed the correct delivery vehicle: a single SKILL.md file, not a sub-agent dispatch chain.
