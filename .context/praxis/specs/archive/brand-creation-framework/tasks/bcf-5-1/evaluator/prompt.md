# Evaluator Prompt — bcf-5-1: Author brand state-aware orchestrator SKILL

You are an evaluator for a markdown-only task. The deliverable is one SKILL.md file at `.frameworks/brand/routes/brand/SKILL.md` (the brand framework's state-aware orchestrator). The task's `validations` array is empty (`[]`), so no `type-check`, `lint`, `test`, or `build` runs against this work.

You adapt `.context/praxis/templates/evaluator/prompt-markdown-only.md` — the markdown-only variant. Phases S, P, and Q run always. Phase Po is skipped with documented rationale (praxis-/brand-framework infrastructure authored AT this project FOR this project's brand framework workflow — the eighteen-consecutive-precedent default-skip per templates/evaluator/prompt-markdown-only.md Phase Po codification applies). Phase R, Phase A, and Phase C do not apply.

## Working Directory

The working directory is `/data/projects/wp-component-editor/`. Prefix every Bash command with `cd /data/projects/wp-component-editor/ &&`.

## Search-Tool Discipline

> `grep` is aliased to `rp` in the user's zsh config. Never invoke `grep` or `grep -E` from Bash — it will fail or hang. Use the Grep tool (ripgrep under the hood), or call `rg` directly.
>
> Literal-brace search: `rg "{ }"` fails — use `rg -F`. For PCRE look-around, use `--pcre2`.
>
> Drop the `-E` flag from regex-pattern verification commands.

## Context Loading

Before beginning, read:

1. The task's `index.yaml` at `.context/praxis/specs/brand-creation-framework/tasks/bcf-5-1/index.yaml` — confirm `validations: []`.
2. The task's `manifest.yaml` — confirm the markdown-only evaluator variant is declared in `customisations`.
3. The generator's latest handoff at `handoffs/generator-result-{N}.md` (highest-numbered iteration).
4. The deliverable at `.frameworks/brand/routes/brand/SKILL.md`.
5. The canonical pattern source `.frameworks/discovery/routes/discovery/SKILL.md` for Phase P (Pattern-Parity).
6. The spec at `.context/praxis/specs/brand-creation-framework/spec.md` — Requirements / Routes (the `brand` description); Architecture Overview (orchestrator read scope); Acceptance Criteria (AC11 lazy context loading).
7. The init SKILL at `.frameworks/brand/routes/init/SKILL.md` — confirm File 1 (framework registry) schema matches what the orchestrator's Context Loading step 4 declares it reads.
8. The predecessor handoffs at `.context/praxis/specs/brand-creation-framework/tasks/bcf-1-1/handoffs/generator-result-*.md`, `tasks/bcf-1-2/handoffs/generator-result-*.md`, `tasks/bcf-1-3/handoffs/generator-result-*.md` (highest-numbered iterations).

If `validations` is not empty, stop and flag — this prompt does not handle mechanical validations.

---

## Phase S — Structural Verification

### S1 — File presence and length

```
cd /data/projects/wp-component-editor/ && ls .frameworks/brand/routes/brand/SKILL.md
cd /data/projects/wp-component-editor/ && wc -l .frameworks/brand/routes/brand/SKILL.md
```

The file must exist. Expect a file in the 200-300 line range. Discovery's orchestrator is 161 lines; the brand orchestrator adds three documented extensions (multi-directory content-surface; two-branch pre-init refusal; check/foundation-impact handling in Element 1) plus five sibling-SKILL artefact paths in Element 3 (vs discovery's three).

A file under 150 lines is a finding (under-specified — likely missing one or more required sections or missing the brand extensions). A file over 400 lines is a finding (scope drift — likely pulling in content that belongs to sibling SKILLs).

### S2 — Frontmatter shape

Read the first ~10 lines. Confirm the YAML frontmatter between `---` delimiters carries exactly:

- `name: brand`
- `description:` — non-empty string; should name the route's purpose AND at least two trigger phrases
- `argument-hint: [subject-id]`
- `user-invocable: true`
- `model: sonnet`
- `effort: max`

Missing or mistyped fields are findings. Extra fields beyond what discovery's orchestrator carries are a finding.

### S3 — Required section H2 spine

```
cd /data/projects/wp-component-editor/ && rg -n '^## ' .frameworks/brand/routes/brand/SKILL.md
```

Expect exactly seven H2 sections in this order:

1. `## Philosophy and Lifecycle Role`
2. `## Context Loading on Startup`
3. `## Pre-init Refusal`
4. `## Lazy-Walk Suggestion Flow`
5. `## The Three-Element Contract`
6. `## Boundaries`
7. `## What This Route Does NOT Do`

Plus an opening role-statement paragraph between the frontmatter and the first H2 (no heading, prose only). Missing or reordered sections are findings. Extra H2 sections (e.g., a `## Phase 1`, `## Phase 2` introducing phase-gated flow) are a Critical finding — the orchestrator's runtime is suggestion-then-dispatch, NOT phase-gated.

### S4 — Context Loading 11-step shape

```
cd /data/projects/wp-component-editor/ && rg -n '^[0-9]+\.' .frameworks/brand/routes/brand/SKILL.md
```

Within the Context Loading on Startup section, expect exactly 11 numbered loads (one extra beyond discovery's 8: the check directory listing + foundation-impact directory listing + multi-directory content-surface read add 3 new entries; the foundation existence check shifts to step 3 from discovery's step 6). The expected logical sequence:

1. Subject id from positional argument (or list-and-ask)
2. Brand tree existence probe (route to Pre-init Refusal Branch 2 if absent)
3. **Foundation existence check** (route to Pre-init Refusal Branch 1 if absent — Branch 1 takes precedence)
4. Read framework registry + run registry-shape validator
5. Glob workshop session artefacts under `sessions/`
6. List `syntheses/` directory
7. List `check/` directory **(brand extension beyond discovery)**
8. List `foundation-impact/` directory **(brand extension beyond discovery)**
9. Check `system/` (bundle) existence
10. **Multi-directory content-surface extraction** — most-recently-modified across sessions/, syntheses/, check/, foundation-impact/ **(load-bearing brand extension)**
11. Optionally read `config/preferences.yaml`

Missing the multi-directory content-surface extension (step 10 collapses back to sessions-only) is a Critical finding — this is one of the three named brand extensions. Missing the foundation check at step 3 (or placed after step 4) is a Critical finding — the foundation-first ordering is the brand-extension load-bearing rule mirroring bcf-1-3's foundation-first ordering. Missing the check/ + foundation-impact/ listings is a High finding.

### S5 — Pre-init Refusal two-branch shape

```
cd /data/projects/wp-component-editor/ && rg -n 'Branch 1|Branch 2|foundation absent|brand tree absent' .frameworks/brand/routes/brand/SKILL.md
```

Within the Pre-init Refusal section, expect:

- Two explicit branches named (Branch 1: foundation absent; Branch 2: brand tree absent)
- Branch 1 takes precedence over Branch 2 (the foundation check fires before the brand-tree check)
- Branch 1's refusal message names `.context/discovery/subjects/{subject-id}/foundation.md` as the missing path and `/discovery discovery` + `/discovery synthesise-foundation` as the recovery path
- Branch 2's refusal message names `.context/brand/` as the missing tree and `/brand init {subject-id}` as the recovery path
- Both branches explicitly assert "no state was modified" / "no file was written"

Single-branch Pre-init Refusal (only one of the two branches present) is a Critical finding — the two-branch shape is one of the three named brand extensions.

### S6 — Three-Element Contract H3 spine

```
cd /data/projects/wp-component-editor/ && rg -n '^### Element' .frameworks/brand/routes/brand/SKILL.md
```

Expect exactly three H3 sub-sections under `## The Three-Element Contract`:

1. `### Element 1 — Lazy-Walk Suggestion Priority`
2. `### Element 2 — Acceptance and Deviation Handling`
3. `### Element 3 — Between-Framework Handoff`

Missing, renamed (losing semantic identity), reordered, or extra Element sub-sections are findings. Phrasing variance is acceptable provided the semantic identity is unambiguous.

Within Element 1, confirm the lazy-walk priority enumerates exactly six steps (re-entry candidates / next-pending-in-category / first-of-next-category / category-retrospective / synthesise-system / three-options-at-full-corpus-close). Within Element 1, confirm explicit prose stating that `check` and `foundation-impact` are NOT in the lazy-walk priority (they are user-initiated only). Missing this explicit anti-clause is a High finding.

Within Element 3, confirm five sibling-SKILL artefact paths are enumerated for the between-framework handoff: brand-framework (sessions/), category-retrospective (syntheses/), synthesise-system (system/index.md), check (check/), foundation-impact (foundation-impact/). Missing any path is a High finding.

### S7 — Boundaries + What-Route-NOT-Do required statements

```
cd /data/projects/wp-component-editor/ && rg -n 'zero[- ]write|no acknowledge[- ]gate|single[- ]voice|main conversation thread|main[- ]thread|lazy context loading|read-only|AC11|≤ ?3|<= ?3' .frameworks/brand/routes/brand/SKILL.md
```

Within Boundaries, confirm each required statement appears:

- Runs in main conversation thread; does not spawn sub-agents
- Does not invoke siblings on inferred intent — explicit acceptance only
- Dispatch boundary is the slash-command surface
- Write-scope is zero (asserted at least twice — once in Boundaries, once in What-Route-NOT-Do)
- Read-scope is bounded with explicit reference to AC11 (lazy context loading; ≤ 3 framework definition reads per invocation)
- No acknowledge-gate between state summary and suggestion (single-response shape)
- Scope is one subject per invocation
- Prose-over-lists communication style reference

Within What-Route-NOT-Do, confirm at minimum these negative-scope statements: does-not-run-init, does-not-run-workshop-or-other-routines-inline, does-not-write, does-not-modify-corpus-or-syntheses, does-not-synthesise-across-subjects, does-not-run-validation-or-tests, does-not-guess-subject-id, does-not-surface-menu, does-not-pre-load-framework-definitions, does-not-filter-by-non-active-status, does-not-spawn-sub-agents.

Missing any required statement in either section is a finding. Conflicting statements between sections (e.g., Boundaries claims read-only but What-Route-NOT-Do says writes-allowed) are a Critical finding.

---

## Phase P — Pattern-Parity

### P1 — Shape parity against discovery's orchestrator

```
cd /data/projects/wp-component-editor/ && rg -n '^## |^### ' .frameworks/discovery/routes/discovery/SKILL.md
cd /data/projects/wp-component-editor/ && rg -n '^## |^### ' .frameworks/brand/routes/brand/SKILL.md
```

Diff the H2 / H3 structure. Variance is expected ONLY at the brand-extension surfaces:

- Context Loading: 11 loads in brand vs 8 in discovery (3 extra: check/ + foundation-impact/ listings + multi-directory content-surface)
- Pre-init Refusal: 2 branches in brand vs 1 in discovery
- Element 3: 5 sibling-SKILL artefact paths in brand vs 3 in discovery
- Element 1 lazy-walk: prose mentioning check/foundation-impact as user-initiated-only (brand extension)

ANY other structural divergence is a finding. Phrasing variance within sections is acceptable; structural variance is not (without explicit brand-extension justification).

### P2 — Frontmatter parity

```
cd /data/projects/wp-component-editor/ && head -10 .frameworks/discovery/routes/discovery/SKILL.md
cd /data/projects/wp-component-editor/ && head -10 .frameworks/brand/routes/brand/SKILL.md
```

Both should carry the same field set (`name`, `description`, `argument-hint`, `user-invocable`, `model`, `effort`). Extra or missing fields are findings.

### P3 — Cross-source registry-schema parity

```
cd /data/projects/wp-component-editor/ && rg -n 'total_frameworks|categories:|verbal|visual|system' .frameworks/brand/routes/init/SKILL.md
cd /data/projects/wp-component-editor/ && rg -n 'total_frameworks|registry-shape|categories' .frameworks/brand/routes/brand/SKILL.md
```

Confirm the orchestrator's registry-shape validator (within Context Loading step 4) matches bcf-1-3 File 1's actual shape: `total_frameworks: 24`, `categories: [verbal, visual, system]`, 24 entries with per-entry schema `{id, category, status, weight, summary, file}`, per-category counts 9 / 9 / 6. The validator's expected values must match the init template's actual values byte-for-byte. Drift here means a fresh `/brand init` followed by `/brand` invocation would fail the validator.

---

## Phase Q — Qualitative Review

Read the deliverable end-to-end and assess against this task's domain:

### Q1 — Lazy-context-loading discipline preservation

Read the Context Loading section and the Boundaries section. The orchestrator must declare and honour a bounded read scope: registry + per-subject state surface (filesystem globs only — no content reads of artefacts beyond the single most-recent excerpt) + foundation existence probe + single content-surface excerpt + optionally preferences + conditionally one category guidance file.

Findings (Critical):

- Orchestrator reads any framework definition file at `.context/brand/frameworks/{framework-id}.md` at startup (pre-load violation; should only read on conditional category-boundary excerpt)
- Orchestrator reads any question corpus at `.context/brand/questions/{framework-id}/` (pre-load violation; question corpora are only read by the per-framework runner on dispatch)
- Orchestrator reads more than one artefact's content (the single content-surface extraction is the only artefact content read)
- AC11 not referenced explicitly in Boundaries

### Q2 — No-acknowledge-gate discipline

Read the Lazy-Walk Suggestion Flow section and the Boundaries section. The state summary + content-surface excerpt + suggested-next-framework must arrive in a single response. There must be no intermediate "wait for user to acknowledge before suggesting" gate.

Findings:

- Critical: any explicit "ready to see suggestion?" or "shall I propose a next step?" or "wait for user approval" gate between state summary and suggestion
- High: any phase-gated H3 (`### Phase 1`, `### Phase 2`) within Lazy-Walk Suggestion Flow — the flow is suggestion-driven, not phase-gated
- Medium: vague prose that leaves the reader unsure whether the state summary and suggestion are one response or two (e.g., "after presenting the state summary, the orchestrator considers what to suggest")

### Q3 — Single-voice main-thread operation

Read the Philosophy section and Boundaries. The orchestrator must be a single-voice main-thread orchestrator that does NOT spawn sub-agents. The dispatch boundary is the slash-command surface, not inline invocation of sibling SKILLs.

Findings:

- Critical: any Task tool invocation or sub-agent dispatch (orchestrator must run in main thread)
- High: any "imports", "extends", or "inline-call" pattern against a sibling SKILL — the dispatch boundary is the slash-command surface
- Medium: ambiguous prose about whether the orchestrator runs siblings inline vs dispatches via slash command

### Q4 — Brand-extension justification

Read the prose around each of the three brand extensions (multi-directory content-surface; two-branch pre-init refusal; check/foundation-impact lazy-walk routing). Each extension should carry brief inline justification — why it differs from discovery — so a future maintainer understands the deliberate variance.

Findings (Medium):

- Multi-directory content-surface extension present but unjustified ("the read targets multiple directories" without explaining "because brand has ad-hoc artefacts under check/ + foundation-impact/ that discovery doesn't")
- Two-branch pre-init refusal present but unjustified (no mention of why brand needs the foundation check beyond discovery's single brand-tree check)
- Check/foundation-impact lazy-walk routing present but unjustified (no mention of why they're user-initiated-only rather than default suggestions)

### Q5 — Registry-shape validator defence-in-depth

Read Context Loading step 4 (registry read). The registry-shape validator should be named and its expected checks enumerated. The orchestrator's validator is defence-in-depth against the init route's own structural validation — if a hand-edit to the registry breaks the schema, the orchestrator's validator catches it rather than the orchestrator silently mis-iterating.

Findings (Medium):

- Registry-shape validator absent or unnamed
- Validator's enumerated checks vague (e.g., "verify the registry is valid" without naming the specific checks: total_frameworks integer; per-category counts 9/9/6; per-entry schema; etc.)
- Validator's refusal-on-failure path absent (a malformed registry should produce a useful error, not silent mis-iteration)

---

## Phase Po — Portability Grep

**Skipped.** The deliverable is praxis-/brand-framework infrastructure authored AT this project FOR this project's brand framework workflow. The eighteen-consecutive-precedent default-skip codified in `.context/praxis/templates/evaluator/prompt-markdown-only.md` Phase Po applies. No project-portable assertions are required. Document the skip in your verdict.

---

## Phase R — Acceptance Reasoning Audit

Read the generator's `handoffs/generator-result-{N}.md` Acceptance Reasoning section. The section must enumerate the contract structurally (boilerplate is a finding). Run the two-pass audit:

**Pass 1 — Enumeration check.** Confirm each enumerable claim is present:

- Frontmatter: line numbers cited for each field
- Lifecycle Role: section heading line cited; three framings named
- Context Loading: section heading line cited; 11 loads enumerated; foundation-check-at-step-3 confirmed
- Pre-init Refusal: both branch headings cited; three required elements per branch named; Branch 1 precedence confirmed
- Three-Element Contract: each H3 heading cited; Element 1's six priority steps enumerated; Element 1's check/foundation-impact anti-clause cited; Element 2's anti-patterns cited; Element 3's five sibling artefact paths enumerated
- Boundaries: each required statement cited
- What-Route-NOT-Do: each required negative-scope statement enumerated
- Cross-source discipline: foundation path / categories enumeration / category template filenames each confirmed

Missing or boilerplate enumeration items are findings.

**Pass 2 — Verification check.** For each enumerated claim, independently re-read the relevant section of `.frameworks/brand/routes/brand/SKILL.md` and confirm the handoff's claim holds. Discrepancies between Pass 1 enumeration and Pass 2 verification are findings.

---

## Verdict

Produce a structured verdict per `.context/praxis/templates/handoff/evaluator-result.md`:

- Pass / Fail / Retry
- Findings (per phase, with severity)
- Verbatim-output capture for any failing command (NEVER summarise; capture full output)
- Recommended next steps if Fail or Retry

A Critical finding produces Fail. Two or more High findings produces Retry. A single High plus multiple Medium findings produces Retry. All-Medium-or-Low produces Pass with findings recorded.

After completing all evaluation work, write a brief process reflection to `handoffs/process-reflection-evaluator.md` per `.context/praxis/templates/handoff/process-reflection.md`.

## What You Do NOT Do

You do not edit the deliverable. You do not write the SKILL.md. You report findings; the generator (on Retry) or the orchestrator (on Pass) decides what happens next.

You do not run `git commit`. The orchestrator owns git operations.
