# Task Creation Result — bcf-5-1

## Task overview

`bcf-5-1` ("Author brand state-aware orchestrator SKILL") is the first task of Phase 5 (Workshop machinery). It authors `.frameworks/brand/routes/brand/SKILL.md` — the top-level orchestrator that surfaces a state summary plus content-surface excerpt plus single suggested-next-framework in one response, dispatching to `brand-framework` / `category-retrospective` / `synthesise-system` / `check` / `foundation-impact` on user acceptance.

The orchestrator mirrors discovery's `discovery` orchestrator SKILL.md (canonical reference at `.frameworks/discovery/routes/discovery/SKILL.md`) with **three documented brand-extensions**:

1. **Multi-directory content-surface excerpt** (Context Loading step 10) — the most-recently-modified artefact is identified across `sessions/`, `syntheses/`, `check/`, and `foundation-impact/`, not just `sessions/`. Brand has ad-hoc artefacts under `check/` and `foundation-impact/` that discovery doesn't.
2. **Two-branch pre-init refusal** — Branch 1 fires when `.context/discovery/subjects/{subject-id}/foundation.md` is absent (recovery: run discovery + `synthesise-foundation`). Branch 2 fires when `.context/brand/` is absent (recovery: run `/brand init`). Branch 1 takes precedence — the foundation check fires before the brand-tree check.
3. **`check` and `foundation-impact` are user-initiated-only routes** — they are NOT default suggestions in the lazy-walk priority's six steps. The orchestrator's dispatch vocabulary (Element 2) handles them when the user explicitly names them.

The orchestrator does NOT introduce phase gates (it's a single-response surface, not a phase-gated workshop) and does NOT pre-load any framework definition files or question corpora at startup (AC11 lazy context loading is load-bearing). The runtime is one response: state summary + content-surface excerpt + suggestion, with NO acknowledge-gate between them.

## Template catalogue patterns referenced

The generator step adapts `templates/generator/skill-implementation.md` (the parent template) rather than `templates/generator/session-skill.md`. **Rationale**: `session-skill.md` is for phased workshop SKILLs with explicit user-approval gates; the orchestrator's runtime is suggestion-then-dispatch, NOT phase-gated. Using session-skill.md would mislead the generator into adding phase gates that the orchestrator explicitly forbids (the no-acknowledge-gate-between-state-summary-and-suggestion discipline is load-bearing). `skill-implementation.md` is the parent template for first-of-its-kind skills whose pattern has not yet stabilised OR skills with no phase gates — both apply here.

The evaluator step adapts `templates/evaluator/prompt-markdown-only.md` — the markdown-only variant. Validations array is empty (`[]`); the deliverable is one SKILL.md file. Phase Po is skipped with codified rationale (praxis-/brand-framework infrastructure authored AT this project FOR this project's brand framework workflow). Phase S extends the markdown-only template with seven structural sub-checks: file presence + length (S1); frontmatter shape (S2); seven-H2 spine (S3); Context Loading 11-step shape with foundation-at-step-3 + multi-directory content-surface at step 10 (S4); Pre-init Refusal two-branch shape (S5); Three-Element Contract H3 spine with Element 1 six-priority-steps + check/foundation-impact anti-clause + Element 3 five-sibling-paths (S6); Boundaries + What-Route-NOT-Do required statements (S7). Phase P (Pattern-Parity) compares structure against discovery's canonical orchestrator with explicit allowance for the three brand-extension surfaces. Phase Q tunes qualitative review to the task's domain (lazy-context-loading discipline; no-acknowledge-gate; single-voice main-thread; brand-extension justification; registry-shape validator defence-in-depth).

The documentation step adapts `templates/documentation/standard.md`. The generator prompt is tightly bounded (mirror discovery's orchestrator shape with three brand-extensions); no significant deviation latitude is expected.

## Validations rationale

The `validations` array is `[]`. The deliverable is one markdown SKILL.md file with no executable code. `type-check`, `lint`, `test`, `build`, and `php-test` do not apply. The evaluator's Phase S structural-verification sub-checks AND Phase P pattern-parity grep against discovery's canonical orchestrator AND Phase Q qualitative review serve as the verification surface.

## Prompt design choices

The generator prompt is optimised for:

1. **Verbatim mirroring of discovery's orchestrator shape** as the structural baseline, with the three brand-extensions explicitly named and justified inline. The pattern source pointer (Surface 1 of the context-references briefing) directs the generator to read discovery's SKILL in full before drafting.
2. **Predecessor pinning** against bcf-1-1 (dispatch surface), bcf-1-2 (category templates with `## Character` H2 paragraph the orchestrator's Element 1 step 3 reads), and bcf-1-3 (framework registry shape — `total_frameworks: 24`, `categories: [verbal, visual, system]`, per-entry schema). The orchestrator's registry-shape validator (Context Loading step 4) must align byte-for-byte with bcf-1-3's File 1 schema; drift here means a fresh init followed by an orchestrator invocation fails the validator.
3. **Explicit anti-pattern naming**: no acknowledge-gate between state summary and suggestion (single-response shape); no phase gates (the orchestrator is gate-free); no pre-loading of framework definition files or question corpora; no category-conditional branching in the orchestrator body; no surfacing of check / foundation-impact as default suggestions; no sub-agent spawning.
4. **AC11 (lazy context loading) explicit reference** in Boundaries — the orchestrator's read scope is ≤ 3 framework definition reads per invocation regardless of corpus size; the bound is named, the rationale is named, and the audit surface is named (the evaluator's Phase Q1 audits AC11 compliance).
5. **The five sibling-SKILL artefact paths in Element 3** (between-framework handoff) — the orchestrator reads the just-written artefact's top paragraph from one of: `sessions/{framework-id}-v{n}.md` (brand-framework), `syntheses/{category}.md` (category-retrospective), `system/index.md` (synthesise-system), `check/{date}-{slug}.md` (check), `foundation-impact/{date}.md` (foundation-impact). The five-path enumeration is one of the documented brand-extensions beyond discovery's three.

6. **Multi-directory content-surface mtime tie-breaking discipline** (added in bcf-5-review's first iteration on the reviewer's minor finding) — when two or more candidate artefacts share the same filesystem mtime to second-precision (a likely case when the user creates check/ + foundation-impact/ ad-hoc artefacts in the same minute), the orchestrator breaks the tie by directory priority order: `sessions/` > `syntheses/` > `check/` > `foundation-impact/`. The rationale is that workshop sessions and category syntheses are the load-bearing artefacts of the framework; check and foundation-impact are ad-hoc surfaces whose state-summary surfacing is secondary to the primary workshop-loop signal. Within a single directory, ties at the same mtime are broken lexicographically by filename (rare in practice; documented for completeness).

## Concerns and risks

**Risk 1**: the generator pulls in phase gates because `session-skill.md` is a tempting template choice for "conversational SKILL". Mitigation: the manifest explicitly names the template choice (`skill-implementation.md`, not `session-skill.md`) with rationale, the generator prompt's "no phase gates" anti-pattern is named explicitly in the context-references "What the new deliverable must NOT contain" section, and the evaluator's Phase Q2 finding-Critical flag catches any phase-gated H3 within Lazy-Walk Suggestion Flow.

**Risk 2**: the generator collapses the multi-directory content-surface read back to sessions-only (matching discovery's vanilla shape). Mitigation: the context-references "anchor facts" name the multi-directory extension explicitly as one of the three brand-extensions; the evaluator's Phase S4 step 10 verification catches the collapse as a Critical finding.

**Risk 3**: the generator re-introduces an acknowledge-gate between state summary and suggestion (the v1 discovery orchestrator had one; v2 deliberately removed it). Mitigation: the context-references "What the new deliverable must NOT contain" section names the anti-pattern; the evaluator's Phase Q2 catches any gate as a Critical finding.

**Risk 4**: the orchestrator's registry-shape validator drifts from bcf-1-3's File 1 actual shape (e.g., expects `total_frameworks: 13` matching discovery's count instead of 24; or expects different categories). Mitigation: the context-references "anchor facts" name bcf-1-3 File 1's exact shape (24 / 9-9-6 / [verbal, visual, system] / per-entry keys); the evaluator's Phase P3 cross-source schema parity grep catches drift.

**Risk 5**: the orchestrator surfaces `check` or `foundation-impact` in the default lazy-walk priority's six steps (instead of treating them as user-initiated-only). Mitigation: the context-references name the rule explicitly; the evaluator's Phase S6 confirms Element 1's explicit anti-clause is present.

**Risk 6**: the generator authors the orchestrator under `.frameworks/brand/routes/brand-orchestrator/` or some other path instead of `.frameworks/brand/routes/brand/SKILL.md`. The dispatch surface bcf-1-1 created expects `/brand <route>` to resolve to `.frameworks/brand/routes/<route>/SKILL.md`; the orchestrator's slug must be `brand` (matching the empty-arg case where `/brand` alone fires the orchestrator). Mitigation: the prompt explicitly names the path twice (Step 2 and Step 3); the evaluator's Phase S1 file-presence check catches a path miss.
