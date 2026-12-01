## Session 13 - 2026-07-21T00:00:00Z DEVIATION SESSION

### Task: mf-4-1 - marketing orchestrator SKILL — pull-based temporal awareness, overdue tier, per-instance completeness model
**Status**: passed
**Complexity**: 4hr

### What was done

Authored `.frameworks/marketing/routes/marketing/SKILL.md`, the marketing framework's suggestion-driven top-level orchestrator. The route is a single-response, zero-write, non-phase-gated SKILL that loads bounded state in one pass and surfaces four elements: state summary, content-surface excerpt, cadence status block, and exactly one suggestion. It dispatches only on explicit user acceptance via slash-command surface.

The deliverable adapts the brand donor's seven-section H2 spine in identical order; only the contract section is count-adapted ("The Four-Element Contract" vs. the donor's "Three-Element Contract") to match the four response elements.

The two marketing-specific mechanisms carry the substance:

1. **Cadence machinery (Element 3)**: Computes due/overdue/approaching for review tiers by period-string filename comparison against `cycle.yaml` cadences with byte-matched grace days (3/7/14). Lexicographic filename ordering is chronological by construction. Stub discrimination via `completed:` frontmatter (stub lacks this key). The monthly log cadence is resolved via a bounded read of the current month log's latest `## YYYY-MM-DD` heading, the one sanctioned bounded read within the read ceiling.

2. **Completeness model (Element 1)**: Parses the DOUBLE-hyphen `--` separator to enumerate repeatable-framework instances. Repeatable detection is registry-flag-driven, never hardcoded. Instance universe is glob-derived from the on-disk session glob.

**Files changed**: Created `.frameworks/marketing/routes/marketing/SKILL.md` (229 lines). No other files created or modified. Confirmed `.context/marketing/` remains absent.

**Acceptance**: All 11 acceptance criteria verified by evaluator:
- Single-response discipline with no acknowledge-gate between elements
- Zero-write assertion verified throughout
- Read ceiling enumerated precisely: registry, subject/cycle state (including sanctioned log-heading read), cadence config, one artefact excerpt, plus two conditional reads
- Cadence machinery byte-matched to cycle.yaml specifications
- Completeness model confirmed for glob-derived enumeration
- Overdue tier outranks pending workshops; paired with three-line catch-up offer
- Exactly-one-suggestion discipline with explicit dispatch shapes
- Three pre-init refusal branches with recovery paths
- Donor spine parity: seven H2 sections in identical order
- Parity self-greps: all identifiers present, zero underscored variants leaked
- No phase gates outside negation prose

### Deviations from Plan

**Expected approach:**
The spec's illustrative completeness model ("email: done; linkedin: pending") suggests a source enumerating instances the subject intends to run but has not yet artefacted, presented as a done/pending roster over a known instance universe.

**Reality required:**
Within the orchestrator's read ceiling there is no authoritative source of declared-intent instances. The only authoritative instance list is the on-disk `sessions/` glob, which by construction contains only instances that already have an artefact. The orchestrator cannot produce "linkedin: pending" without either expanding reads (forbidden) or inventing an instance universe (forbidden). The completeness model was therefore implemented as glob-derived enumeration: it reports artefacted instances with their latest versions and presents each repeatable framework as "open for further instances" rather than as a done/pending roster over a known set.

**Why the deviation:**
The plan's Deviation Budget pre-identified the completeness-model prose as a likely deviation site (assumption A1: the `--` grammar's first reality test). The generator exercised prescribed latitude at this site by reading the spec's illustrative display against the read-ceiling constraint and discovering an unsupplied premise: a declared-intent source outside the read boundary. This is A1 evidence.

**What assumption was wrong:**
A1 assumed the completeness-model display presumed a source within the read ceiling. It does not. A5 (pull-based temporal awareness) is also implicated: "pending-instance" display requires knowing the subject's forward intentions, which is push-based (the subject declares plans) not pull-based (the framework derives state from on-disk artefacts). The orchestrator's pull-based read ceiling cannot supply this.

**What this teaches us:**
The `--` grammar itself parses cleanly for enumeration — A1's grammar assumption holds with no awkwardness. The spec's illustrative display conflates two separate concerns: the parsing layer (grammar correctness) and the source layer (what instance universe to enumerate). Under pull-based awareness and bounded reads, enumeration is necessarily glob-derived.

**Impact on remaining tasks:**
The deviation is localised to the completeness model within mf-4-1. The runner (mf-4-2) and downstream living-document routes (mf-5+) inherit no changes from this deviation. The `--` grammar contract for dispatch remains unchanged and byte-identical to the runner's argument contract.

### Disposition Shifts

**Reinforced patterns:**
- The seven-section brand donor spine is a durable template: adapting it for marketing's four-element response (vs. brand's three) was mechanical and confirmed the spine's utility
- Bounded-read discipline is tractable: the orchestrator's read ceiling is achievable and remains non-negotiable across all nine main routes (init, init-subject, orchestrator, runner, log, review, new-cycle, synthesise-plan, check)
- Cross-source parity discipline (cross-source-schema-parity lesson) scales to multi-source schema verification: 11 acceptance criteria verified independently by evaluator found zero missing identifiers

**Challenged patterns:**
- The spec's illustrative display was aspirational rather than implementable under the stated constraints; this is not a flaw in the spec's prose but a real-world discovery: pull-based awareness cannot enumerate undeclared intentions
- "Pending" as a state requires push-based (declared) or mutable (writable) sources; neither is available to a read-only orchestrator

**New patterns emerged:**
- Cadence-for-shame-free-recovery is a novel pattern for this framework (not in brand precedent): the overdue tier design allows guilt-free re-entry after a gap, and this surfaces in session prose and in Element 3's recovery narrative
- The monthly log's latest `## YYYY-MM-DD` heading as a bounded-read resolution for temporal scope is the first real instance of this sub-ceiling technique working in practice

### Validations
- Type-check: not-applicable (prose SKILL, no code to check)
- Lint: not-applicable
- Test: not-applicable
- Build: not-applicable
- Structural verification: pass (file exists, scope is clean, no forbidden edits)
- Pattern-parity: pass (all 8 cross-source patterns ≥1 hit; zero anti-patterns; no phase gates)
- Portability: pass (0 hits on project identifiers, brand category ids, or project-specific hostnames)
- Acceptance audit: pass (all 11 criteria verified; no contradictions found)
- Qualitative review: pass (internal coherence, lazy-loading discipline, read-ceiling agreement, dispatch shapes, communication style, scope containment)

### Lessons Applied

**`cross-source-schema-parity` (weight 5)** — Applied as the task's layer-1 directive. Treated the SKILL as one source in an N-source parity set: the brand donor (`.frameworks/brand/routes/marketing/SKILL.md` — read at runtime, not from memory), the init SKILL's inline templates (File 1 registry, File 7 cycle.yaml), the spec's Data Models tree, and the orchestrator's own prose. Cross-checked every identifier (grace-days, repeatable, completed, period grammars, category ids, framework count, registry shape, capacity sub-keys, seeded-from) at authoring time and re-grepped every anchor at evaluation with `rg -F` anti-pattern sweeps for underscored variants. The parity-table walk in the evaluator's Acceptance Reasoning (Phase P) is the auditable record.

**`conversational-vs-autonomous` (weight 4)** — The orchestrator's runtime is the main conversation thread; its work is embedded directly in the SKILL prose as main-thread operations, never delegated to spawned sub-agents. All orchestration logic — context loading, cadence computation, completeness parsing, suggestion flow, acceptance/deviation handling — executes on the main thread when the user invokes `/marketing marketing {subject-id}`. The SKILL explicitly asserts "Does not spawn sub-agents. Single-voice main-thread for all of its work." Dispatch is via the slash-command surface (deterministic, no dynamic execution), composing cleanly with `deterministic-dispatch-vs-dynamic-execution`.

### Assumption Log Implications

This task produces the **FIRST evidence** for **A1** (the `--` grammar parses cleanly in the orchestrator's completeness model and re-entry globs):

- **Evidence accumulated**: The generator implemented the completeness model using the `--` grammar for enumeration. The parse rule splits cleanly on the DOUBLE-hyphen separator, resolving ambiguity with single-hyphen framework ids without awkwardness. The evaluator independently re-verified the grammar is unambiguous and correct.

- **A1's disposition**: The grammar assumption (A1) is **confirmed for parsing correctness**. The spec's illustrative display (the "pending-instance" roster), however, revealed an unsupplied premise: a declared-intent source outside the read ceiling. This is not a grammar defect but an implementability constraint under pull-based awareness (A5).

- **Why closure waits**: A1's named review point is the post-Phase-4 review gate that mf-4-review's Appendix C executes with human ratification. The human review will decide whether the glob-derived enumeration is acceptable for the intended use (Phase 8 behavioural validation will test it at pinned dates). A5 (pull-based temporal awareness) is also implicated and will benefit from the Phase 8 gap-recovery scenario.

- **A5 evidence**: Pull-based awareness cannot enumerate undeclared forward intentions. This is not a limitation but a design choice: the framework reads what exists on disk, never what the subject intends to do. Phase 8's pinned-date scenarios will exercise whether this is sufficient for real use.

**Rows reviewed**: All A1–A7. A1 and A5 accumulate evidence this session. A2 was confirmed in Phase 3. A3–A4, A6–A7 remain Pending (their evidence will come from later phases and the full-spec review).

### Next action

- Phase 4 continues with mf-4-2 (marketing-framework shared runner), which depends on mf-4-1
- mf-4-review will close Phase 4 with human-gated review of A1's grammar disposition and mf-4-2's dispatch mechanics
- No spec edits required at this time; A1 and A5 disposition details will be recorded in the session prose (this file) and the mf-4-review documentation

---
