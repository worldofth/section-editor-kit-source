# Evaluator Result — bcf-6-2

## Verdict

**PASS**

No Critical findings. No High findings. No Medium findings. All evaluation phases returned clean.

---

## Context Loading — Precondition Checks

- `validations: []` confirmed in `index.yaml`. No type-check, lint, test, or build runs apply.
- `manifest.yaml` confirms evaluator variant is `templates/evaluator/prompt-markdown-only.md`. Phase Po is skipped with codified rationale.
- Generator handoff `generator-result-1.md` read. Acceptance Reasoning section is substantive and covers every required contract element.
- Deliverable `.frameworks/brand/routes/check/SKILL.md` read in full.
- Orchestrator `.frameworks/brand/routes/brand/SKILL.md` read for user-initiated-only anti-clause cross-check.
- Runner `.frameworks/brand/routes/brand-framework/SKILL.md` read; argument-hint confirmed as `<subject-id> <framework-id>`.
- Init SKILL `.frameworks/brand/routes/init/SKILL.md` read; full 24-id registry confirmed.
- Spec not re-read (deliverable and generator handoff provide sufficient signal; AC7 and AC11 are both addressed in the file).

---

## Phase S — Structural Verification

### S1 — File presence and length

File present at `.frameworks/brand/routes/check/SKILL.md`. Line count: **200 lines**. Sits within the 150–220 line target range. No finding.

### S2 — Frontmatter shape

All six required fields present at lines 1–8:
- `name: check` (line 2)
- `description:` — non-empty, names route purpose and all five trigger phrases (line 3)
- `argument-hint: <subject-id> <idea>` — both slots present (line 4)
- `user-invocable: true` (line 5)
- `model: sonnet` (line 6)
- `effort: max` (line 7)

No extra or missing fields. No finding.

### S3 — Required section H2 spine (NO phase-gated section)

`rg -n '^## '` returns the following SKILL-level H2s (the `## Evaluation` and `## Rationale` headings at lines 140 and 144 are inside a markdown code-fence block — artefact format example — not structural SKILL sections):

1. `## Philosophy and Lifecycle Role` (line 12)
2. `## Context Loading on Startup` (line 24)
3. `## Pre-init Refusal` (line 41)
4. `## Conversational Evaluation Flow` (line 87)
5. `## The Three-Element Contract` (line 99)
6. `## Boundaries` (line 160)
7. `## What This Route Does NOT Do` (line 180)

Exactly seven H2 sections in the prescribed order. Opening role-statement paragraph present between frontmatter and first H2 (lines 10–10). No phase-gated H2 or H3 headings. No `### Phase` or `Wait for user to explicitly approve moving forward` occurrences in structural prose (lines 89 and 166 contain these phrases only as negative-assertion examples: "no `Wait for user to explicitly approve moving forward` gate sentences"). No finding.

### S4 — Pre-init Refusal two-branch shape

Both branches present:
- Branch 1 (foundation absent) at line 45: names `.context/discovery/subjects/{subject-id}/foundation.md (absent)`, recovery path `/discovery discovery {subject-id}` + `/discovery synthesise-foundation {subject-id}`, no-write assertion "No artefact was written." (line 63). Branch 1 precedence stated at line 43.
- Branch 2 (brand tree absent) at line 66: names `.context/brand/ tree does not exist on disk`, recovery path `/brand init {subject-id}`, no-write assertion "No artefact was written." (line 82).

Two-branch shape confirmed. No three-branch or single-branch drift. No finding.

### S5 — Three-Element Contract H3 spine

Exactly three H3 sub-sections present in prescribed order:
1. `### Element 1 — Relevant-Framework Identification` (line 103)
2. `### Element 2 — Three-Outcome Assessment Shape` (line 111)
3. `### Element 3 — Optional Note Artefact and Commit Discipline` (line 125)

Within Element 1: relevance heuristic maps 11 idea-type categories to specific framework ids; user-asks-when-uncertain branch present ("ask the user: 'Which areas of the brand should this check against?'"); 4-framework hard cap named explicitly ("a hard cap of 4 framework artefacts per check invocation"); lazy-load enforcement stated (does NOT pre-load all 24; does NOT read question corpus).

Within Element 2: three outcomes named verbatim (Aligned / Adjustable / Misaligned); Misaligned recovery path `/brand brand-framework {subject-id} {framework-id}` in prose body at lines 119 and 121 (not in a footnote); no-fourth-outcome assertion at line 123.

Within Element 3: artefact path `.context/brand/subjects/{subject-id}/check/{date}-{slug}.md` named; filename convention `YYYY-MM-DD` + kebab-case slug + maximum 5 words / 50 characters documented; commit-when-produced discipline enumerated in four steps; narrow-staging discipline named (`git add .context/brand/subjects/{subject-id}/check/{date}-{slug}.md` — not `git add .` or `-A`) at line 153; no-artefact-no-commit rule at line 158.

No finding.

### S6 — Lazy-context-loading discipline

`rg` on lazy-context-loading variants returns six hits. The 4-framework cap is named in all three required locations: Context Loading closing paragraph (line 39), Element 1 (line 105 and 109), and Boundaries (line 170). The prohibition on pre-loading all 24 artefacts is named in all three locations and also in What-Route-NOT-Do (line 186). AC11 is referenced by name in Element 1 and Boundaries. User-asks-when-uncertain branch present and concrete (line 32). No finding.

### S7 — Boundaries + What-Route-NOT-Do required statements

Boundaries section confirms all eight required statements:
- Runs in main conversation thread; does not spawn sub-agents (line 162)
- User-initiated only; orchestrator does not surface as default suggestion (line 164)
- Not phase-gated; single-conversation rhythm; no gate sentences (line 166)
- Scope is one subject + one idea per invocation (line 168)
- Lazy-context-loading bound AC11 (line 170)
- Write-scope is optional; zero or one files (line 172)
- Commit-when-produced; narrow-staging (lines 174–175)
- Prose-over-lists reference (line 178)

What-Route-NOT-Do section confirms all ten required negative-scope statements:
- does-not-modify-brand-artefacts (line 182)
- does-not-propagate-findings-back (line 184)
- does-not-pre-load (line 186)
- does-not-produce-fourth-outcome (line 188)
- does-not-bury-Misaligned-recovery (line 190)
- does-not-write-on-inferred-consent (line 192)
- does-not-commit-without-artefact (line 194)
- does-not-run-validation (line 196)
- does-not-surface-as-default (line 198)
- does-not-embed-tooling-assumptions (line 200)

No finding.

---

## Phase P — Pattern-Parity

### P1 — Frontmatter parity against brand orchestrator

Both files carry the same six-field set: `name`, `description`, `argument-hint`, `user-invocable`, `model`, `effort`. Orchestrator's `argument-hint` is `[subject-id]` (optional); check's is `<subject-id> <idea>` (both required) — documented brand-extension. Check's `model: sonnet` matches. Check's `user-invocable: true` matches. No finding.

### P2 — No phase-gated H3 (cross-check against orchestrator and runner)

- `brand/SKILL.md`: zero `### Phase` H3s or gate sentences (confirmed — orchestrator is single-response)
- `brand-framework/SKILL.md`: three `### Phase` H3s (confirmed — runner is phase-gated)
- `check/SKILL.md`: zero `### Phase` H3s; gate sentences appear only in negative-assertion prose ("no 'Wait for user to explicitly approve moving forward' gate sentences") — not as structural gates

Check follows the orchestrator's no-phase-gates precedent, not the runner's phase-gated shape. No Critical finding.

### P3 — Orchestrator user-initiated-only anti-clause honoured

Orchestrator's Element 1 at line 131 confirms: "The two brand-specific ad-hoc routes (`check` and `foundation-impact`) are NOT surfaced by the lazy-walk priority. They are user-initiated only."

Check's Philosophy section at line 16 explicitly mirrors this: "The route is user-initiated only. The brand orchestrator does not surface `check` as a default suggestion in its lazy-walk priority... The orchestrator's Element 1 names this anti-clause..." The mirror is explicit and names the orchestrator's anti-clause as the precedent. No finding.

### P4 — Misaligned recovery path matches brand-framework runner argument signature

Runner's `argument-hint: <subject-id> <framework-id>` confirmed at line 4 of brand-framework SKILL. Check's Element 2 and Conversational Evaluation Flow both name `/brand brand-framework {subject-id} {framework-id}` — placeholder names match the runner's argument-hint verbatim. No finding.

### P5 — Relevance heuristic framework ids match registry

Spot-check of framework ids named in check's heuristic (line 32) against init SKILL's registry (lines 744–750):

- `messaging-hierarchy`, `voice-system`, `archetype-expression`, `ai-voice`, `terminology-bank`, `do-dont-pairs`, `brand-architecture`, `naming` — all in Verbal (9): confirmed
- `aaker-visual-bridge`, `visual-spectra`, `reference-gathering`, `distilled-principles` — all in Visual (9): confirmed
- `colour-system`, `typography-system`, `spacing-shape-motion`, `imagery-iconography`, `components-and-rules` — all in System (6): confirmed

All 17 distinct ids in the heuristic appear verbatim in the registry. No underscores replacing hyphens, no plural variants, no abbreviations. No finding.

---

## Phase Q — Qualitative Review

### Q1 — Lightweight no-phase-gates discipline

Conversational Evaluation Flow section (lines 87–97) is prose with three sub-sections (idea presentation; short evaluation conversation; three-outcome verdict + optional artefact prompt). No `### Phase` H3 sub-sections. No gate sentences as structural gates. The section explicitly states: "The evaluation is a single short conversation — no phase gates, no 'Wait for user to explicitly approve moving forward' gate sentences, no numbered phases." The "≤ 10 exchanges" bound is named at lines 14 and 93. No finding.

### Q2 — Three-outcome verdict shape

Element 2 (lines 111–123): three outcomes named verbatim (Aligned / Adjustable / Misaligned) with prose rationale per outcome including concrete examples of when each fires. Misaligned recovery path `/brand brand-framework {subject-id} {framework-id}` is in the prose body at lines 119 and 121 — not a footnote. No-fourth-outcome assertion present at line 123. No finding.

### Q3 — Lazy-relevant-framework loading heuristic

Element 1 and Context Loading step 5 provide concrete idea-type → framework-id mappings for 11 common idea types. User-asks-when-uncertain branch present and concrete with quoted phrasing. 4-framework hard cap named in both Element 1 and Context Loading. "If the idea is too broad, ask the user to narrow" recovery present at line 39 and 105. No finding.

### Q4 — Optional artefact and commit-when-produced

Element 3 confirms: artefact is optional (Conversational Evaluation Flow line 97 and Element 3 line 127); artefact format includes Idea, Outcome, Frameworks consulted, Evaluation H2, Rationale H2 (lines 131–147); filename convention is concrete (line 149); commit fires only when artefact lands (lines 151–158); narrow-staging named (line 153). No finding.

### Q5 — User-initiated-only nature

Philosophy section (line 16) and Boundaries (line 164) both name user-initiated-only. Orchestrator's anti-clause is mirrored with explicit attribution in Philosophy. Concrete invocation syntax `/brand check {subject-id} {idea}` named at lines 16 and 164. No finding.

### Q6 — Single-voice main-thread operation

Philosophy (line 18) and Boundaries (line 162) confirm single-voice main-thread, no sub-agents. No Task tool invocations, no imports/extends/inline-call patterns against sibling SKILLs (line 176 limits invocations to `git add` / `git commit` only). No finding.

---

## Phase Po — Portability Grep

**Skipped.** Deliverable is praxis-/brand-framework infrastructure authored AT this project FOR this project's brand framework workflow. The codified default-skip per `templates/evaluator/prompt-markdown-only.md` Phase Po applies.

---

## Phase A — Two-Pass Acceptance Audit

### Pass 1 — Handoff substantiveness

Generator's Acceptance Reasoning section in `handoffs/generator-result-1.md` is substantive and non-boilerplate. It enumerates:
- Frontmatter fields with line numbers (lines 1–8 by name)
- Philosophy framings — five required framings with quoted prose
- Context Loading — all eight loads with step-by-step enumeration of the relevance heuristic
- Two-branch refusal — both branches with three required elements each, precedence stated
- Conversational Evaluation Flow — three sub-sections named, no-phase-gates discipline explicitly quoted
- Three-Element Contract — all three Elements with content enumeration including artefact format, filename convention, commit steps
- Boundaries — all eight required statements
- What-Route-NOT-Do — all ten required negative-scope statements
- Cross-source discipline — Misaligned recovery path, relevance heuristic ids, foundation path verified verbatim

Covers every required element per the generator prompt's Step 6 list. No boilerplate pattern detected.

### Pass 2 — Independent verification

Each enumerated claim was independently verified against the deliverable:

| Claim | Verified |
|---|---|
| Three outcomes verbatim: Aligned, Adjustable, Misaligned | Confirmed — present at lines 95, 113, 115, 117, 119 |
| Misaligned recovery path `/brand brand-framework {subject-id} {framework-id}` | Confirmed — present at lines 95, 119, 121, 184, 190 |
| 4-framework cap (≤ 4 / 4 framework) | Confirmed — present at lines 39, 105, 109, 170 |
| User-initiated-only | Confirmed — present at lines 3, 16, 164, 198 |
| No phase-gated H3 in check | Confirmed — zero structural `### Phase` headings |
| No-fourth-outcome assertion | Confirmed — line 123 and line 188 |
| Narrow-staging discipline | Confirmed — line 153 explicitly names `git add .context/brand/subjects/{subject-id}/check/{date}-{slug}.md` and line 153/175 prohibit `git add .` or `-A` |
| does-not-bury-Misaligned-recovery | Confirmed — line 190 |

No contradictions between Pass 1 enumeration and Pass 2 verification.

---

## Summary

All phases clean. No Critical, High, or Medium findings. The deliverable is structurally complete, pattern-consistent with its sibling routes, qualitatively well-specified, and the generator's acceptance reasoning is substantive and independently verifiable.

**Verdict: PASS**

Next step: documentation step (bcf-6-2 documentation).
