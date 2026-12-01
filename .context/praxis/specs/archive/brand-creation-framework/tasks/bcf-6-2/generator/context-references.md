# Context References — bcf-6-2

## Runtime reads (open before drafting)

These files are required reading before authoring `.frameworks/brand/routes/check/SKILL.md`. The first seven are reading-list discovery / brand context; the last two are mandatory handoff templates the generator-result and process-reflection must conform to.

1. `.context/praxis/specs/brand-creation-framework/spec.md` — Requirements / Routes (8 total) Route 7 `check` description; Architecture Overview (the lightweight ad-hoc route shape — `check` and `foundation-impact` follow a lighter shape than workshop routes); Acceptance Criteria (AC7 — check route's three-outcome shape with optional note artefact; AC11 lazy context loading).
2. `.context/praxis/specs/brand-creation-framework/project-plan.md` — Phase 6 / bcf-6-2 section names the lightweight conversational route shape (≤ 10 exchanges), the three-outcome verdict (Aligned / Adjustable / Misaligned with Misaligned routing back to brand-framework), the optional note artefact, and the Gotchas paragraph (lazy-context-loading; Misaligned routing not buried in a footnote).
3. `.frameworks/brand/routes/brand/SKILL.md` — bcf-5-1's output. The orchestrator's `check` dispatch contract: `check` is NOT in the lazy-walk priority's six steps; the orchestrator dispatches to `check` only when the user explicitly names it. The route's Philosophy section must mirror this user-initiated-only nature.
4. `.frameworks/brand/routes/brand-framework/SKILL.md` — bcf-5-2's output. The runner's argument signature (`{subject-id} {framework-id}`) — the Misaligned recovery path names this exact form.
5. `.frameworks/brand/routes/init/SKILL.md` — bcf-1-3's output. Confirms the brand tree shape the route's pre-init refusal points at; confirms the framework registry shape (24 entries — 9 verbal / 9 visual / 6 system) the relevance heuristic considers.
6. `.frameworks/brand/references/communication-style.md` — prose-over-lists convention.
7. `.context/praxis/templates/generator/skill-implementation.md` — the parent template the generator adapts (background reading; check is genuinely novel in shape so no perfect sibling pattern source applies).
8. `.context/praxis/specs/brand-creation-framework/tasks/bcf-5-1/handoffs/generator-result-*.md` (highest-numbered iteration that passed) — predecessor handoff. Confirms the orchestrator's dispatch behaviour for `check` matches what the spec describes.
9. `.context/praxis/templates/handoff/generator-result.md` — the schema for your `handoffs/generator-result-N.md` output.
10. `.context/praxis/templates/handoff/process-reflection.md` — the schema for your `handoffs/process-reflection-generator.md` output.

## Predecessor runtime-read protocol

Read the brand orchestrator SKILL (item 3) and the brand-framework runner SKILL (item 4) before authoring. The check SKILL's content depends on:

- The orchestrator's user-initiated-only dispatch contract for `check` — the orchestrator NEVER surfaces check as a default lazy-walk suggestion; the user explicitly invokes `/brand check {subject-id} {idea}`. Confirm by `rg`-ing the orchestrator's Element 1 (Lazy-Walk Suggestion Priority) for the explicit anti-clause naming `check` and `foundation-impact` as user-initiated-only. If the orchestrator does NOT carry this anti-clause, the route's Philosophy section has nothing to mirror — escalate via your handoff before authoring.
- The brand-framework runner's argument signature — check's Misaligned recovery path names `/brand brand-framework {subject-id} {framework-id}` and this must match the runner's actual `argument-hint`. Confirm by reading the runner SKILL's frontmatter.
- The framework registry's actual ids — the relevance heuristic in check's Context Loading step 5 names framework ids (messaging-hierarchy, voice-system, colour-system, etc.). The ids must match the registry verbatim. Confirm by reading the init SKILL's File 1 description and `rg`-ing for the relevant framework ids.

If any predecessor SKILL records a deviation that changes a path, argument signature, or framework id, the predecessor's actual shipped output wins; reflect the divergence in the check SKILL prose and flag the divergence in your handoff.

## What the predecessor reads tell you (anchor facts)

### check is genuinely novel in shape

There is no perfect sibling pattern source. The brand framework's other routes are either:
- Workshop routes (`brand-framework`, `category-retrospective`) — phase-gated, accumulated-state-load, multi-exchange dialogue. Check is NOT phase-gated.
- Orchestrator (`brand`) — single-response state-summary + dispatch. Check is NOT a single-response dispatch.
- Workshop-adjacent (`review-questions`) — corpus mutations. Check does NOT mutate corpus.
- Synthesis (`synthesise-system`) — multi-file transform. Check produces 0 or 1 file.

The closest analogues:
- The orchestrator's user-initiated-only dispatch contract is the precedent check's Philosophy mirrors.
- `templates/generator/skill-implementation.md` provides general SKILL authoring discipline.
- Discovery's `synthesise-foundation` provides the Pre-init Refusal shape (though check uses two branches, not synthesise-foundation's two branches with different content).

Author from scratch using `skill-implementation.md` as background, with the six load-bearing constraints named in the generator prompt's Step 1.

### The orchestrator's user-initiated-only anti-clause

bcf-5-1's orchestrator SKILL declares in Element 1 (Lazy-Walk Suggestion Priority):

> The two brand-specific ad-hoc routes (`check` and `foundation-impact`) are NOT surfaced by the lazy-walk priority. They are user-initiated only — the orchestrator dispatches to them when the user explicitly names them (e.g., "I want to run check on this tagline" or "run foundation-impact"), not as a default suggestion.

Check's Philosophy section MUST mirror this anti-clause — explicitly stating that the orchestrator never surfaces check as a default suggestion and that the user explicitly invokes it.

### The brand-framework runner's argument signature

bcf-5-2's runner SKILL frontmatter:

```yaml
argument-hint: <subject-id> <framework-id>
```

Check's Misaligned recovery path: `/brand brand-framework {subject-id} {framework-id}`. The placeholder names must match the runner's argument-hint verbatim.

### The framework registry's 24 framework ids (per category)

bcf-1-3's File 1 registry shape:

- **Verbal (9)**: `brand-architecture`, `naming`, `aaker-dimensions`, `archetype-expression`, `voice-system`, `terminology-bank`, `do-dont-pairs`, `messaging-hierarchy`, `ai-voice`
- **Visual (9)**: `semiotic-positioning`, `aaker-visual-bridge`, `visual-spectra`, `reference-gathering`, `pattern-surfacing`, `distilled-principles`, `fixed-vs-variable-decomposition`, `sensorial-coherence`, `inclusive-inputs`
- **System (6)**: `token-architecture`, `colour-system`, `typography-system`, `spacing-shape-motion`, `imagery-iconography`, `components-and-rules`

The relevance heuristic in check's Context Loading step 5 uses these ids verbatim. Drift means the heuristic loads from non-existent paths.

### The four load-bearing brand-extensions check carries

1. **Lightweight no-phase-gates discipline**. Check is intentionally lightweight — a single short conversation (≤ 10 exchanges). No `## Phase 1` H3 sub-sections; no "Wait for user to explicitly approve moving forward" gates. Adding gates inflates ceremony beyond the route's lightweight purpose.

2. **Lazy-relevant-framework loading heuristic**. Check reads 2-4 framework artefacts based on the idea — NOT all 24. The heuristic covers common idea types (tagline / voice / colour / button copy / etc.) mapping to specific framework ids. When the heuristic is uncertain, the route asks the user before loading. The 4-framework cap holds regardless of idea breadth — ideas spanning more frameworks are too broad and the route asks the user to narrow.

3. **Three-outcome verdict shape with Misaligned routing back**. The evaluation closes with exactly Aligned / Adjustable / Misaligned. Misaligned routes back to `/brand brand-framework {subject-id} {framework-id}` for a partial workshop rerun — explicitly, not in a footnote.

4. **Optional artefact + commit-when-produced**. The note artefact is optional; the user requests it at end of conversation or declines. When produced, the commit fires with narrow staging (`git add` of the single note file). When not produced, no commit fires. Default behaviour on silence is to ask once more, then close without an artefact.

### The lazy-context-loading bound (AC11)

The route's read scope: 2-4 framework session artefacts + 1-3 category syntheses + the framework registry + optionally one preferences.yaml. The route does NOT pre-load all 24 framework definition files or the question corpus. The bound holds regardless of corpus growth.

## What the new deliverable must contain (per-section structural contract)

### `.frameworks/brand/routes/check/SKILL.md`

YAML frontmatter:

- `name: check`
- `description:` — names what the route does + trigger phrases ("run check", "/brand check", "check this idea", "test this against the brand", "does this align with the brand")
- `argument-hint: <subject-id> <idea>`
- `user-invocable: true`
- `model: sonnet`
- `effort: max`

Body sections (H2 in order, with H3 sub-sections only under The Three-Element Contract):

1. Opening role-statement paragraph (no heading; sits between frontmatter and Philosophy section)
2. `## Philosophy and Lifecycle Role` — prose; lightweight ad-hoc not workshop; user-initiated-only; single-voice no-subagent; lazy-context-loading; prose-over-lists
3. `## Context Loading on Startup` — numbered list, 8 loads (foundation check at step 3, brand-tree check at step 4, relevance heuristic at step 5, lazy-context-loading bound named at end)
4. `## Pre-init Refusal` — two branches (foundation absent takes precedence; brand tree absent)
5. `## Conversational Evaluation Flow` — prose with three sub-sections (idea presentation; short evaluation conversation; three-outcome verdict + optional artefact prompt). NOT phase-gated. NO `### Phase` H3 sub-sections. NO "Wait for user to explicitly approve moving forward" gate sentences.
6. `## The Three-Element Contract` — H2 with three H3 sub-sections (Element 1 Relevant-Framework Identification / Element 2 Three-Outcome Assessment Shape / Element 3 Optional Note Artefact and Commit Discipline)
7. `## Boundaries` — required statements as a prose section
8. `## What This Route Does NOT Do` — required negative-scope statements as a prose section

Length expectation: ~150-220 lines. The lightweight no-phase-gates shape keeps the SKILL shorter than workshop routes (which run 240-360 lines). A file under 130 lines is a finding (under-specified). A file over 280 lines is a finding (scope drift — likely importing workshop-route ceremony).

## What the new deliverable must NOT contain

- No phase-gated flow. No `## Phase 1`, `### Phase 1` H3 sub-sections. No "Wait for user to explicitly approve moving forward" gate sentences. The lightweight conversation is the route's runtime; ceremony breaks it.
- No fourth outcome ("uncertain", "borderline", "neutral"). The three-outcome shape (Aligned / Adjustable / Misaligned) is load-bearing.
- No Misaligned recovery path buried in a footnote. The recovery path naming `/brand brand-framework {subject-id} {framework-id}` MUST appear in the Misaligned outcome's rationale prose, visible to the user reading the verdict.
- No pre-loading of all 24 framework artefacts. The relevance heuristic caps the load at 4 framework artefacts.
- No mandatory artefact write. The note artefact is optional; user-discretion gated.
- No commit when no artefact is produced. Commit-when-produced is the discipline.
- No surfacing of check as a default suggestion. The orchestrator never suggests check via its lazy-walk priority; check is user-initiated only.
- No write operations beyond the optional note artefact at `.context/brand/subjects/{subject-id}/check/{date}-{slug}.md`.

## Live-files-win override

If any quoted fact in this briefing disagrees with the live file when you read it, the live file is authoritative. Flag the divergence in your handoff. Specifically:

- If `.frameworks/brand/routes/brand/SKILL.md` Element 1 has been edited and no longer carries the user-initiated-only anti-clause for `check`, that is a regression to flag — check's Philosophy section cannot honour an anti-clause the orchestrator no longer carries. Escalate before authoring.
- If `.frameworks/brand/routes/brand-framework/SKILL.md` argument-hint has changed, the Misaligned recovery path must align with the new shape.
- If `.frameworks/brand/routes/init/SKILL.md` File 1 registry shape has changed (different framework ids, different category enumeration), the relevance heuristic must align with the live registry.
- If `.context/praxis/specs/brand-creation-framework/spec.md` Routes 7 description has been edited (different three-outcome wording, different recovery path), the spec wins.
