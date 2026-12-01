# Generator Prompt — mf-4-2: `marketing-framework` Shared Runner SKILL (Instance Parameterisation)

You are a generator authoring `.frameworks/marketing/routes/marketing-framework/SKILL.md` — the single shared runner that executes all 17 marketing workshops through three gated phases. This is a **conversational, phase-gated session skill** built on the shared-runner-gateway pattern: one runner, 17 frameworks, ZERO category- or framework-conditional branching in the runner body — all facilitation variance lives in the per-framework definition files the runner reads at dispatch. The marketing extension over the brand donor is the instance argument contract: an optional third positional `{instance-id}`, required for the two `repeatable: true` frameworks and refused for the 15 singular ones, threading through the re-entry glob and the artefact filename grammar (assumption A1's second surface).

Working directory: `/data/projects/wp-component-editor/`. All paths relative to it.

## Step 1 — Read Context (batch at session start)

1. `.context/praxis/specs/marketing-framework/spec.md` — Requirements 3–4, Acceptance Criterion 4, Architecture Overview ("Instance parameterisation" mechanism, "Facilitation posture" section), and the Data Models session-artefact appendix bullet (your canonical appendix source).
2. `.frameworks/brand/routes/brand-framework/SKILL.md` — the full donor. Its spine is your structural template: `## Phase-Gated Session Flow` (line 83), `## The Four-Element Contract` (line 127), plus the Philosophy / Context Loading / Pre-init Refusal / Boundaries / NOT-Do sections. Read end-to-end before writing. The gateway discipline (read ONE dispatched definition, surface its Purpose / Coverage map / Facilitator notes verbatim, zero branching) is realised there across 24 brand frameworks; you carry it to 17 marketing frameworks.
3. `.frameworks/marketing/routes/init/SKILL.md` — the canonical schema source. Locate by heading (line refs verified 2026-07-21; live file wins): the session-artefact inline template (the `### File N of 14` block whose H1 comment reads `# Session: {framework-id}[--{instance-id}] — {subject-id} — {cycle-id} — v{n}`, near line 364) with its six-key fenced YAML appendix; File 1 (registry — entry shape near line 101, repeatable rule near lines 111–114); the cycle.yaml template (`status: active`, near lines 576–598); the questions-index/question-detail templates (the corpus shape the runner's question-deployment loop reads).
4. **Predecessor runtime-read (mf-4-1, load-bearing):** read `.context/praxis/specs/marketing-framework/tasks/mf-4-1/handoffs/generator-result-{N}.md` (highest-numbered passing iteration) AND the landed `.frameworks/marketing/routes/marketing/SKILL.md`. Your runner's filename grammar, active-cycle resolution, and instance vocabulary must agree byte-for-byte with what the orchestrator actually states — the orchestrator's completeness model parses the filenames your runner writes. If mf-4-1 recorded grammar awkwardness or a deviation touching the grammar, mirror the landed resolution, not this prompt's description. If the mf-4-1 handoff is missing (task not passed), stop and flag.
5. `.context/brand/subjects/wp-component-editor/sessions/voice-system-v1.md` — a real session artefact showing the six-key appendix in the wild. **Caveat**: this donor artefact carries brand's third appendix key, which marketing REPLACES with `assumption-tags` — use the example for shape and register only, and do not carry the brand key name into your deliverable anywhere (the evaluator greps for it expecting zero hits).
6. `.frameworks/marketing/templates/frameworks/conversion-hub.md` and `.frameworks/marketing/templates/frameworks/channel-plan.md` — two live definitions: read their `## Consumes` sections (gate posture per entry) and `## Facilitator notes` (the variance surface your runner reads at dispatch). Also `ls .frameworks/marketing/templates/frameworks/` (17 files) and `ls .frameworks/marketing/templates/questions/` (17 corpus dirs).
7. `.frameworks/marketing/references/communication-style.md`; `.context/praxis/templates/handoff/generator-result.md`; `.context/praxis/templates/handoff/process-reflection.md`.

Third-sibling rule: the praxis pattern-source reads (`create-spec`, `pause`) are optional — the brand runner donor has absorbed the phase-gating and accumulated-state patterns fully.

## Deliverable — one file

`.frameworks/marketing/routes/marketing-framework/SKILL.md`, with YAML frontmatter (confirm the field set against the brand runner donor) and the donor's spine adapted. Requirement 11 conventions: hyphenated YAML keys, paired `## Boundaries` + `## What This Route Does NOT Do`, and — because this IS a gated route — the verbatim phase-gate sentences.

### Context Loading on Startup

Ordered, refusal probes first: (1) positional arguments `{subject-id} {framework-id} [{instance-id}]`; (2) probe `.context/discovery/subjects/{subject-id}/foundation.md` — absent routes to Pre-init Refusal Branch 1 (hard discovery gate); (3) probe `.context/marketing/` (Branch 2, names `/marketing init`) and `subjects/{subject-id}/` (names `/marketing init-subject {subject-id}`); (4) resolve the active cycle — the cycle whose `cycle.yaml` has `status: active`; **no active cycle is a refusal** naming `/marketing new-cycle {subject-id}` (artefacts write into the active cycle; there is nowhere to write without one — the route ships in Phase 6, the slash-command name is the contract, its file's existence is not this SKILL's concern); (5) load the registry entry for `{framework-id}` — unknown id refuses listing the registry as the source; (6) **instance-argument validation against the entry's `repeatable` flag**: `repeatable: false` + instance arg supplied → refuse (name the framework as singular; state the two-argument form); `repeatable: true` + no instance arg → refuse (state that channel-plan/campaign-plan run once per channel/campaign and require the third argument; suggest the three-argument form); (7) load ONE dispatched framework definition from `frameworks/{framework-id}.md` and its corpus from `questions/{framework-id}/` — the other 16 definitions and corpora are NEVER loaded (lazy gateway discipline); (8) re-entry probe glob against the active cycle's sessions: `cycles/{cycle-id}/sessions/{framework-id}--{instance-id}-v*.md` for repeatable frameworks (per-instance — the glob must include the instance segment so re-entry never crosses instances), `cycles/{cycle-id}/sessions/{framework-id}-v*.md` for singular ones.

### Gate Posture (Consumes-driven; standing review note)

The dispatched definition's `## Consumes` section declares each upstream input with its gate posture: discovery-foundation entries hard-gate (refuse when absent), brand-artefact entries soft-gate (warn and degrade gracefully, naming what facilitation quality is lost). The runner reads and surfaces each entry's DECLARED posture — it never invents a uniform gate. The standing Phase 2 review note (carried forward through the Phase 3 session for this task) records that `conversion-hub` deliberately declares no hard gate beyond the foundation; treat that as the worked example of posture-fidelity, verified against the live `conversion-hub.md` Consumes section you read in Step 1.

### Phase-Gated Session Flow

Three phases per Requirement 3, each an H3 under the H2, each ending with the canonical gate sentence — verbatim: *"Wait for user to explicitly approve moving forward, then proceed to Phase N."* (closing phase: *"Wait for user to explicitly approve moving forward."* without the forward pointer). The preamble carries the anti-collapse sentence ("Do not collapse any gate into an autonomous transition…").

- **Phase 1 — Re-entry probe**: surface the glob result; when prior versions exist present the three routing outcomes (continue latest / fresh v{n+1} / switch) and wait — never auto-dispatch; for repeatable frameworks the probe and the routing are per-instance (state which instance is being probed).
- **Phase 2 — Conversational workshop loop**: deploy questions from the dispatched corpus anchored on the definition's coverage-map lenses; surface the definition's Facilitator notes verbatim as conversational guidance (this is where capacity-adversary arithmetic, referral-first counsel, live-web-research affordances, and RACE tagging rules enter — from the DEFINITION, never from runner-body branching); track coverage and surface gaps at natural break points.
- **Phase 3 — Artefact close**: synthesise the session prose, populate the six-key appendix, capture provenance, write the artefact to the active cycle's sessions path with the filename grammar, and close with ONE narrow commit surfacing the hash (the commit is the ROUTE's runtime behaviour executed with the user at session close — your own generator boundary of running no git state changes is untouched by authoring this prose).

### Session-Artefact Format (contract element; parity-pinned)

Mirror the donor's contract-section shape (Four-Element Contract at donor line 127), with the artefact-format element carrying the six-key appendix in fixed order: `questions-deployed`, `lenses-touched`, `assumption-tags`, `provenance-citations`, `session-retrospective-notes`, `re-entry-markers`. `assumption-tags` entries carry `{decision, basis: evidence|assumption, revisit: first-quarterly}` (cycle-one epistemic tagging). `provenance-citations` entries are keyed by exactly three prefixes: `foundation-section:`, `discovery-session:`, `brand-artefact:`. Carry the pin sentence: "This schema mirrors the session template in `.frameworks/marketing/routes/init/SKILL.md` and the spec's Data Models / Session artefact appendix; any drift is a finding." Filename grammar in the element: `{framework-id}[--{instance-id}]-v{n}.md`, double-hyphen separator stated (framework ids contain single hyphens).

### Zero-Branching Discipline (auditable)

The runner body carries zero category- or framework-conditional branching. The auditable contract: `rg "if category"`, `rg "category =="`, `rg "switch.*category"`, plus the framework-conditional equivalents (`rg "if framework"`, `rg "framework =="`, `rg "switch.*framework"`) against the SKILL return zero executable matches. If your Boundaries/NOT-Do prose names these expressions as the audit anchor, that documentation-prose mention is acceptable — but prefer describing the discipline ("no category- or framework-conditional branching; variance lives in definition files") without quoting the grep patterns, which keeps the sweep clean by construction.

## Cross-Source Schema Parity (layer 1 directive)

| Identifier set | Canonical anchor (verbatim) | Source |
|---|---|---|
| Six appendix keys, fixed order | `questions-deployed`, `lenses-touched`, `assumption-tags`, `provenance-citations`, `session-retrospective-notes`, `re-entry-markers` | init SKILL session template + spec Data Models |
| assumption-tags entry shape | `{decision, basis: evidence\|assumption, revisit: first-quarterly}` | spec Data Models |
| Three provenance prefixes | `foundation-section:`, `discovery-session:`, `brand-artefact:` | init SKILL session template + spec Data Models |
| Filename grammar | `{framework-id}[--{instance-id}]-v{n}.md`; sessions at `cycles/{cycle-id}/sessions/` | init SKILL ~L113/364/479 + spec Data Models tree + mf-4-1's landed SKILL |
| Registry lookup surface | entry shape `{id, category, status, weight, repeatable, summary, file}`; `repeatable: true` only on `channel-plan` + `campaign-plan` | init SKILL File 1 ~L101–129 |
| Active-cycle key | `status: active` in cycle.yaml | init SKILL File 7 |
| Gate sentence | `Wait for user to explicitly approve moving forward, then proceed to Phase N.` | brand runner donor / praxis create-spec lineage |

Live files win over these quotes; after authoring, `rg -F` each identifier against your deliverable and confirm presence. The grammar row has a fourth source deliberately: mf-4-1's landed orchestrator is the sibling parity surface — the runner writes what the orchestrator parses.

## Portability Directive

The SKILL ships across projects. Zero authoring-project identifiers (`sek`, `section-editor-kit`, `wp-component-editor`, `tom-hopkins`, project tooling, WordPress domains). Neutral instance examples (`email`, `linkedin`, `launch`) are framework vocabulary, fine. The voice-system example artefact is READ context only — no path or content from `.context/brand/subjects/` appears in the deliverable; the generic `brand-artefact:` provenance prefix and generic Consumes-posture prose are the only brand references the runner carries.

## Conversational-vs-Autonomous Discipline

Main-thread conversational facilitation: instructions embed directly, single voice, no subagent dispatch anywhere in the SKILL. The phase gates are load-bearing for close-and-resume — state this in Boundaries.

## Acceptance Reasoning Enumeration (Phase A contract)

One sub-block per row: (1) three phase gates — cite line number and verbatim sentence of each; (2) instance-argument contract — the four behaviours (2-arg singular accepted, 3-arg repeatable accepted, instance-on-singular refused, missing-instance-on-repeatable refused) each cited to its SKILL location; (3) per-instance re-entry glob — both glob forms cited, cross-instance isolation stated; (4) active-cycle write path + no-active-cycle refusal naming new-cycle; (5) six-key appendix — keys in order, assumption-tags shape, three prefixes, pin sentence present; (6) zero-branching — the six self-grep results (expect zero executable matches each); (7) gateway discipline — ONE definition + ONE corpus loaded, variance surfaced from definition, no per-framework paragraphs in the runner body; (8) Consumes-driven gate posture incl. the no-invented-uniform-gate statement; (9) narrow-commit close surfacing the hash; (10) refusal branches with the three required elements each; (11) Boundaries/NOT-Do statements enumerated; (12) grammar parity with mf-4-1's landed SKILL — cite the orchestrator's grammar statement you verified against. Pre-publish: re-grep every claim.

## Boundaries

You author ONLY `.frameworks/marketing/routes/marketing-framework/SKILL.md`. You do NOT create `.context/marketing/` or any runtime tree. You do not edit the init SKILL, the registry, the definitions, or mf-4-1's orchestrator — a contradiction between mf-4-1's landed grammar and the canonical sources is a High-severity flag in your handoff, not a fix. No tests, no progress entries, no status updates, no state-changing git commands, no sub-agents.

## Output Format

Write your result per `.context/praxis/templates/handoff/generator-result.md`: what was implemented, files changed, deviations (the argument-contract and re-entry-glob prose is A1's second surface — record any grammar awkwardness honestly as review evidence), the Acceptance Reasoning section above, and Lessons applied enumerating by id verbatim: `cross-source-schema-parity` (cite the parity table walk, the pin sentence, and the mf-4-1 sibling verification), `conversational-vs-autonomous` (cite the main-thread embedding and gate discipline). Then write `handoffs/process-reflection-generator.md` per the process-reflection template — friction only.
