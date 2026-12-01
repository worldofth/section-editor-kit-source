# Full-Spec Review Result — frameworks-and-routes

**Task**: far-review-full
**Reviewer**: opus full-spec reviewer
**Recommendation**: **APPROVE**
**Report file**: `.claude/specs/frameworks-and-routes/reviews/full-spec-review.md` (authored inline below; orchestrator should stage this handoff artefact and the separate review report file as part of the far-review-full closure commit)

---

## Executive Summary

All nine implementation phases of `frameworks-and-routes` passed their individual phase reviews with no Critical or High findings across the entire arc. The spec's central architectural claim — that natural-language routing through CLAUDE.md → frameworks/README.md → frameworks/praxis/routes.md → route file resolves reliably — is structurally validated and in-use right now (this very task is running against the post-migration tree without error). The three-tree boundary (`.claude/` host / `frameworks/praxis/` portable framework / `context/praxis/` project state) holds cleanly; the path-rewrite residual sweep returns exactly one documented hit plus three documented PCRE-snippet preserves, all carved out correctly. The Assumption Validation Log reflects the evidence Phases 1–9 generated: A1 Partially validated, A2 Partially validated, A3 deliberately Pending post-spec, A4 Validated, A5 Validated, A6/A7/A8 Confirmed.

This review is a synthesis, not a re-audit. No stale findings carry forward: every Medium flagged across the nine phase reviews was either resolved in the phase's review-fix step, consumed by a later phase's work, or deliberately deferred post-spec with a named rationale. The closure recommendation is **APPROVE**. Residual template-catalogue recommendations (including the Phase 8 R1–R4 deferrals) should land as a follow-on spec rather than block closure.

## Changes Overview

| Area | Scope |
|---|---|
| `frameworks/praxis/templates/` | 27 framework templates + composition-diagram.md + 2 backported files (`content-copy-with-path-rewrites.md`, `evaluator/content-copy-audit.md`) |
| `frameworks/praxis/references/` | 4 files |
| `frameworks/praxis/docs/` | 4 files |
| `frameworks/praxis/diagrams/` | 4 praxis-pipeline diagrams |
| `frameworks/praxis/scripts/` | 9 worktree scripts (incl. WP-specific per A3) |
| `frameworks/praxis/routes/` | 14 route directories (13 live + `init`) |
| `frameworks/praxis/routes.md` | 55-line grouped route index, 6 groups with preambles |
| `frameworks/README.md` | Framework registry + four-case routing protocol |
| `context/praxis/lessons/` | 31 lesson files + `index.yaml` (Phase 9 weight bump: `sweep-table-in-handoff` 2→3) |
| `context/praxis/diagrams/` | 5 architecture + 2 preview + README |
| `context/praxis/templates/` | 9 scaffold templates + 3 project-bleed generators + 3 browser-testing scenarios |
| `context/praxis/specs/` | live `active.yaml` + `completed.yaml` (archive paths preserved) |
| `context/praxis/config/commands.json` | project-specific validation commands |
| `.claude/CLAUDE.md` | rewritten as thin delegating pointer |

## Validation Results

### Path-rewrite residual sweep (authoritative)

```
rg --pcre2 '\.claude/(lessons|templates|config|references|specs(?!/archive)|diagrams/praxis|diagrams/architecture|diagrams/preview|scripts|context/research|skills)' frameworks/praxis/ context/praxis/
```

Hits (verbatim):
- `frameworks/praxis/templates/generator/content-copy-with-path-rewrites.md` — PCRE illustrative snippet
- `frameworks/praxis/templates/generator/skill-implementation.md:33` — documented Phase-1 intentional preserve (host-layer prose "Skills (`.claude/skills/`)")
- `frameworks/praxis/templates/evaluator/prompt.md` — PCRE illustrative snippet
- `frameworks/praxis/templates/evaluator/content-copy-audit.md` — PCRE illustrative snippet

All four hits are documented intentional preserves. Three are identical illustrative PCRE snippets demonstrating search-pattern syntax (added by Phases 6/9 coordinated-fix discipline evolution); one is the original Phase-1 preserve. **PASS.**

### Parity diffs (inherited from Phase 9)

`diff -qr .claude/lessons/ context/praxis/lessons/`:
- `fixture-isolation-for-round-trip-tests.md` differs — path-rewrite-only (Phase 9 L3)
- `three-layered-portability-discipline.md` differs — path-rewrite-only (Phase 9 L2)
- `index.yaml` absent from output — Phase 9 L1 landed

`diff -qr .claude/templates/ frameworks/praxis/templates/`: every line matches the Phase 9 expected-residual set (path-rewrite-only diffs + context-owned scaffolds + target-ahead T5 + context-owned project-bleed generators + legit Phase-9 new files). No new divergence post Phase 9 review. **PASS.**

### Task index coherence

`rg "status: (passed|pending|failed)" .claude/specs/frameworks-and-routes/tasks/index.yaml` → **19 passed, 2 pending (far-review-full, far-final)**. Zero failed. **PASS.**

### Route file inventory

`ls frameworks/praxis/routes/` → 14 directories: compact-lessons, create-next-task, create-plan, create-spec, create-tasks, generate-diagram, init, manage-progress, manage-tasks, mermaid-diagram, pause, review-progress, review-spec, work-next. **PASS.**

### Git history

`git log --oneline main` from `13be1e69` ("Create task index") forward: every commit carries the `[task-id]` or `[far-N-M]` or `[far]` prefix convention. No stray commits. Phase 9 review passed as `39b80199`; the current HEAD `81d0bda3` is the task-folder scaffold for Phase 999. No uncommitted in-scope work (git status clean other than this review's new files).

## What's Good

- **Nine clean phase reviews with zero Critical or High findings across 21 tasks.** This is the strongest quality signal the spec provides.
- **The routing chain works and is in use.** This review's own session traversed CLAUDE.md → frameworks/README.md → frameworks/praxis/routes.md implicitly via natural-language invocation of the far-review-full task; the chain resolved without error.
- **The three-tree boundary discipline held perfectly.** Project-bleed templates (`add-field-type-yaml.md`, `test-values.md`, `browser-procedure.md`) live in `context/praxis/templates/generator/`, browser-testing scenarios in `context/praxis/templates/browser-testing/`, project-specific WP scripts in `frameworks/praxis/scripts/` per A3's acknowledged imperfection, 31 lesson files + index.yaml in `context/praxis/lessons/`.
- **The Assumption Validation Log tells a truthful story.** Every row's status matches the evidence the referenced phase generated. A1 is "Partially validated" (acknowledges evidence-based trace vs live-session gap); A4 is "Validated (Phase 2 route shape + Phase 6 context shape)" (Phase 6 review's M1 fix landed); A5 is "Validated" (Phase 5 review's M1 fix landed); A6 appends the Phase 4 implementation evidence per Phase 4 review's M1; A3 remains deliberately "Pending" per the spec's original scoping.
- **Sweep-table discipline produced auditable artefacts at every migration phase.** Phase 1 (48 rows), Phase 2 (18 rows + 17-entry slash-syntax appendix), Phase 6 (58 rows), Phase 9 (17+1 rows). Each table is consumable for audit; spot-checks against disk held.
- **Evaluator-first pipeline worked cleanly for Phases 5 and 8**, catching exactly the scope violations it was designed to catch (Phase 5: no leaks; Phase 8: MEMORY.md stale paths correctly classified as out-of-scope with user-approved out-of-band remediation).
- **Post-spec R1–R4 deferral respected in Phase 9.** The generator consciously did not author R1–R4 content despite touching R1/R2's natural homes; the session-020 "Scope Carve-out" section records the decision explicitly.

---

## Section 1: Code Findings

No Critical, High, or Medium findings. Two Low findings plus process observations below.

### Critical (0)

None.

### High (0)

None.

### Medium (0)

None.

### Low

**L1 — Deviation-tracking bookkeeping inconsistency in `tasks/index.yaml`.**

The top-level `deviation_tracking` block has `current_count: 0` and `tasks_with_deviations: []`. But `far-2-1` has four entries in its `deviations` array (terminology updates in create-plan/create-tasks; mermaid-diagram frontmatter description rewrite; pause route example path argument; create-next-task line 244 host-layer prose preserve) and `session-003.md` is registered as `type: deviation`. Session-017 (far-7-1 post-hoc fix) is also `type: deviation`. The top-level counters were never incremented to reflect these.

This is a bookkeeping Low. None of the far-2-1 "deviations" are true scope deviations — they are path-rewrite adaptations and in-spirit fix-all-errors extensions that the Phase 2 review explicitly validated as correct judgement calls (not scope violations). Similarly, session-017 was a post-hoc clarity fix, not a scope change. The per-task deviations arrays carry the real record; the top-level counter is effectively unused.

Remediation: either (a) update `deviation_tracking.current_count` to 2 with `tasks_with_deviations: [far-2-1, far-7-1]` and note in a comment that these are adaptation-class, not scope-class; or (b) leave as-is and acknowledge at closure that the top-level block was not exercised. Low severity — either is defensible; the ground truth is in the session narratives and phase review reports.

**L2 — Phase 1 review M1 "file-count contract mismatch" (25 vs 27 vs 46 vs 48) was never text-fixed in `project-plan.md`.**

Phase 1's review flagged an off-by-two in `project-plan.md` Phase 1 section ("25 framework templates" listed but 27 enumerated) and an off-by-two in the Phase 1 manifest's Section F tally (46 tally vs 48 enumeration). The Phase 1 review noted this as a Medium process finding, not blocking, and recommended a text-only fix. Reading `project-plan.md` Phase 1 enumeration today, the 27 templates are all listed but the overall Phase 1 complexity summary still reflects the 25-number drafting. Phase 1's actual implementation built 48 files correctly, so no implementation gap exists.

Similarly, Phase 6's review L2 flagged "57 destination files" in the task-creation-result and review prompt vs 58 on disk — same category of upstream-text drift without implementation impact.

Neither was blocking at the phase level and both are pure drafting-layer artefacts. At closure, demoting Phase 1 M1 from "carry-forward" to Low because the implementation is correct and the text is plan-text, not spec-text. If the user prefers, a one-line edit to `project-plan.md` Phase 1 complexity summary would close it; otherwise, accept as drafting drift that did not propagate.

### Routing-Chain Traversal Analysis (adapted from End-to-End Data Flow)

Re-verified the chain structurally at review level:

- **`.claude/CLAUDE.md`** (21 lines): opens with project identifier, `## Frameworks` section points at `frameworks/README.md` with the "Read it first to understand the routing protocol before invoking any framework operation" directive, `## Project Pointers` contains the three rewritten context paths (`context/praxis/config/commands.json`, `context/praxis/specs/active.yaml`, `context/praxis/specs/completed.yaml`), `.claude/skills/agent-browser/` and `.claude/parallel-worktrees/` carve-outs are named with rationale, `### Tools` preserves the `rg` / `rp` alias guidance. All Phase 7 acceptance criteria hold on independent re-read.

- **`frameworks/README.md`** (36 lines): `## Framework Registry` lists praxis, `## Routing Protocol` enumerates the four signal cases (framework+operation / framework-only / operation-only / no-signal) with the verbatim clarifying-question template (`"Are you asking me to use a framework like praxis for this, or is this ordinary work?"`), `## Framework and Context Convention` explains the `frameworks/<name>/` ↔ `context/<name>/` pairing plus the init-idempotence rule. "When in doubt about which case applies, default to asking" is present. Every Phase 7 review criterion holds.

- **`frameworks/praxis/routes.md`** (57 lines): preamble explains lazy-loading contract + defaults-to-asking disambiguation; 6 groups each with a one-line preamble (Authoring / Execution / Maintenance / Reflection / Diagrams / Bootstrap); 14 route entries (13 live + init, Bootstrap group preamble closes Phase 3 review L2).

- **Route frontmatter vs routes.md description spot-checks** (one route per group):
  - `create-spec` (Authoring) — routes.md "Produces a structured specification through contemplative dialogue … exploring the problem space and crystallise requirements, acceptance criteria, and open questions" vs SKILL.md description "Create a comprehensive specification through contemplative exploration. Use when starting a new feature or major change …". Faithful refinement, trigger phrases preserved.
  - `work-next` (Execution) — routes.md "Executes the next available task from the active spec's pipeline. Primary implementation command. Reads the task index, applies priority logic …" vs SKILL.md "Execute the next available task from the active spec's pipeline. Primary implementation command." Faithful, expands on frontmatter.
  - `init` (Bootstrap) — routes.md "Scaffolds a fresh `context/praxis/` directory with the complete seed set …" vs SKILL.md "Scaffolds a fresh `context/praxis/` directory for a new project or regenerates it during development". Faithful; trigger phrases match the eight-item list.

No disambiguation signal divergence between routes.md descriptions and route self-introductions. **PASS.**

### Cross-Phase Consistency

- **Sweep-table shape** evolved through the spec: Phase 1 (48 rows, 5 cols), Phase 2 (18 rows + slash-syntax appendix, 8 cols), Phase 6 (58 rows, 5 cols), Phase 9 (17+1 rows, classification/decision/reason). Each phase's shape was appropriate for its scope; no cross-phase friction.
- **Evaluator adaptation shape** was consistent: every markdown-only phase stripped `evaluator/prompt.md`'s type-check/lint/test/build mechanical checks and substituted task-specific structural sub-phases. Phases 5, 6, 8, 9 each improved the shape one step (Phase 5 added sha256sum snapshot; Phase 6 added YAML/JSON parse; Phase 8 added verbatim-evidence discipline; Phase 9 added `--pcre2` baked in via T4 forward-port). Trajectory consistent.
- **`handoff-runtime-read` discipline** held across Phases 2 (work-next refs), 4 (iteration-2 handoff), 8 (pre-sweep source check), 9 (manifest-reality parity). No drift between authoring-time numbers and execution-time reality. The lesson's reliable application is one of the spec's cleanest cross-phase patterns.

### Completeness Check

Spec acceptance criteria re-audit:

- ✅ All framework content under `frameworks/praxis/` with rewrites — verified by path-rewrite sweep.
- ✅ All context content under `context/praxis/` with rewrites — verified by Phase 6 review + sweep.
- ✅ init route runs against empty context and refuses against populated — verified by Phase 5 review's D/E/F evidence.
- ✅ `frameworks/README.md` exists and teaches protocol — verified.
- ✅ `frameworks/praxis/routes.md` exists with 13 routes grouped + init — verified (14 entries total).
- ✅ `.claude/CLAUDE.md` rewritten as pointer — verified.
- ✅ Natural-language routing exercises end-to-end — Phase 8 evidence-based trace structurally validated; A1 correctly marked "Partially validated" pending live-session proof.
- ✅ Nothing in `.claude/` deleted — `git diff` clean; additive-migration rule held throughout.

All eight acceptance criteria pass.

### Component Boundary Analysis (framework/context/harness three-tree)

The three-tree split holds cleanly:

- **`.claude/`** retains host-layer content only: `CLAUDE.md`, `skills/agent-browser/`, `parallel-worktrees/`, `settings.*json`, `specs/` (including archive).
- **`frameworks/praxis/`** retains portable framework content: templates (27 + 2 Phase 9 backports), references (4), docs (4), diagrams (4 praxis pipeline), scripts (9 worktree scripts including WP-specific per A3), routes (14).
- **`context/praxis/`** retains project state: lessons (31 + index), specs (active/completed), diagrams (5 architecture + 2 preview + README), templates (9 scaffold + 3 project-bleed generators + 3 browser-testing), config (commands.json), research/ (empty placeholder).

The one deliberate imperfection (A3: WP-specific scripts in `frameworks/praxis/scripts/`) is explicitly acknowledged as pending a future cross-project spec. No other leakage exists — the path-rewrite sweep confirms this mechanically.

### Previous Review Integration (Carry-Forward Audit)

Classification of every Medium/Low finding from the nine phase reviews:

| Phase | Finding | Status |
|---|---|---|
| P1-M1 | manifest Section F 46 vs 48 enumeration | Stale at plan-text level; implementation correct (demoted to L2 above) |
| P1-M2 | scout/ disposition wrong evidence citation | Deferred post-spec (scout/ still empty on disk; no action taken; audit trail retains the misrecorded rationale but the decision was correct) |
| P1-M3 | stale `.claude/worktrees/` comments in scripts | **Resolved** — all refs now say `.claude/parallel-worktrees/` per `rg -n "worktrees" frameworks/praxis/scripts/` |
| P2-M1 | work-next "14 script refs" vs 12 | Deferred (documentation-only in handoff, did not propagate) |
| P2-M2 | A2/A4 log update | **Resolved** — Phase 2 review-fix applied; verified at spec.md:68,70 |
| P3-L1 | evaluator "exactly 13" phrasing | Deferred (task-specific prompt, not reused) |
| P3-L2 | Bootstrap missing preamble | **Resolved** by far-4-2 |
| P4-M1 | A6 implementation-evidence polish | **Resolved** — spec.md:72 appends "; implemented in Phase 4 (init writes `context/praxis/config/commands.json` at the documented path per seed-set manifest)." |
| P5-M1 | A5 log update | **Resolved** — spec.md:71 now "Validated" with full Phase 5 evidence paragraph |
| P6-M1 | A4 log update (context shape addition) | **Resolved** — spec.md:70 now "Validated (Phase 2 route shape + Phase 6 context shape)" with Phase 6 evidence paragraph appended |
| P6-M2 | handoff-claim-fidelity lesson candidate | Deferred post-spec — not added as a new lesson; captured in phase review as a future compact-lessons candidate |
| P7-L1/L2 | README link density + PCRE look-ahead friction | Deferred (L2 addressed by Phase 9 T4 forward-port of PCRE paragraph to evaluator/prompt.md) |
| P8-M1 | pipeline-order inversion | Process catalogue signal; Phase 9 scope correctly declined |
| P8-R1–R4 | evaluator-first catalogue, Phase-1 replacement, general.md additions | Deferred post-spec per user direction; Phase 9 review confirmed carve-out respected |
| P9-L1 | T4 "three blocks merged" phrasing | Optional polish; handoff narrative accurate elsewhere |

No finding is stale in the concerning sense (neither resolved nor explicitly deferred). Every carry-forward has a named disposition. **The closure contract is satisfied.**

### Spec Fidelity

Spec vs execution: the produced trees match spec.md's Requirements section exactly. The `init` route's seed set matches the spec's inventory enumeration in "What We Know" section byte-for-byte. The routing chain structure (CLAUDE.md → frameworks/README.md → routes.md → route file) matches the Architecture Overview prose. The three-tree split's operational definitions ("framework mechanics" vs "project state" vs "host-layer/third-party") held without ambiguity across 21 tasks.

Deliberate in-flight adjustments (Phase 9 added to extend scope for backport) were surfaced and approved via the spec.md Phase table update; these are documented additions, not silent scope creep.

### Process Observations

**Systemic friction points across nine phases:**

1. **`rg` PCRE look-ahead requires `--pcre2` flag.** Flagged in Phase 1 (L3), recurred in Phase 6 (process reflection), Phase 7 (L2), and Phase 9 (generator reflection). Resolved in Phase 9 T4 by forward-porting the PCRE paragraph into `evaluator/prompt.md`. Pattern: a template-level friction that takes ~4 recurrences to land as a template fix. **The fix now exists in-tree.**

2. **"Edit-before-Read after cp" friction.** Flagged in Phase 1 (L5) and Phase 2 (process reflection). Triply-recommended for a template-level callout across Phase 1 review, Phase 2 process, Phase 2 review. Not landed as a template change within this spec; deferred as part of R1–R4 post-spec work.

3. **Pipeline-order inversion for evaluator-first-in-standard-pipeline.** Observed in Phase 5 (contained via explicit step reorder) and Phase 8 (not reordered, surfaced at runtime). Phase 8 M1 flagged as catalogue signal; Phase 9 R1 deferral respected. Template gap remains.

**Phase-over-phase improvement**: sweep-table discipline sharpened from Phase 1 (5 cols) → Phase 2 (8 cols + appendix) → Phase 6 (5 cols + stub-overwrite discipline) → Phase 9 (classification/decision/reason). Evaluator adapted from three-phase (Phase 1) → six-phase (Phase 5 init audit) → four-phase (Phase 6 content-copy-audit) → four-phase parity (Phase 9). Each phase built on its predecessor's refinements.

**Step-specific patterns**: generator reflections consistently report "parallel batching of initial reads" as the efficient pattern; evaluator reflections consistently report "two-pass acceptance audit" as value-adding. Both are stable across nine phases.

**Prompt improvement recommendations** (synthesis of per-phase reflections):
- Template-level PCRE `--pcre2` pre-pending: **resolved in-tree by Phase 9 T4**.
- Template-level Read-before-Edit-after-cp callout: **not resolved**, triply deferred, candidate for post-spec backport.
- Evaluator-first pipeline catalogue entry (`base/evaluator-first-pipeline.yaml` — already present, but composition-diagram.md guidance missing): deferred to R1 post-spec.
- Phase-1 substitution guidance in `evaluator/prompt.md`: three-times confirmed (Phases 5, 8, 9); deferred to R2 post-spec.
- Static-context-file + manifest + rubric pattern: four-times confirmed (Phases 1, 5, 6, 8, 9); deferred to R3 / TC3 post-spec.

---

## Section 2: Lesson Recommendations

### Prescribed vs applied aggregation

Lessons prescribed across the 19 phase tasks (from task index):
- `fix-all-errors` (Phases 1, 6, 9) — applied and evidenced all three times.
- `sweep-table-in-handoff` (Phases 1, 6, 9) — applied and evidenced all three times; Phase 9 bumped weight 2→3 reflecting density.
- `handoff-runtime-read` (Phases 2, 8, 9 prescribed; Phase 4 implicitly applied) — applied and evidenced at each prescription.
- `acceptance-criteria` (Phases 3, 4, 5, 7) — applied and evidenced; the `two-pass-acceptance-audit` companion emerged and stabilised across these four applications.
- `out-of-scope-validation` (Phases 5, 8) — applied correctly (see L1 below for framing note).

No lesson was prescribed-but-not-applied. No lesson was applied-but-misapplied. The Phase 8 review flagged `out-of-scope-validation` as slightly overstretched in Phase 8's "don't remediate documented preserves" usage vs its core "don't pass blocked tests" framing — this is a summary-rewrite candidate for post-spec compact-lessons, not a finding.

### Weight-adjustment outcomes

Phase 9 acted on the weight-bump signal across three phase reviews and promoted `sweep-table-in-handoff` from 2 → 3 (verified at `context/praxis/lessons/index.yaml:151`). Phase 5 review's weight-1 → 2 recommendations for `two-pass-acceptance-audit` and `three-layered-portability-discipline` were deferred pending second-spec evidence (per those lessons' own validation notes). No further weight adjustments recommended from this full-spec review.

### New lesson candidates surfaced across the spec

- `handoff-claim-fidelity` (Phase 6 M2): candidate for post-spec compact-lessons.
- `slash-syntax-prose-vs-path-reference` (Phase 2 review): candidate for post-spec compact-lessons.
- `assumption-validation-log-update-during-review` (Phase 2 review): no longer needed — the discipline is now observed consistently by phase reviewers and applied via review-fix commits. The spec itself has practiced the pattern; codifying is optional.

No new lesson is urgent enough to block closure.

---

## Section 3: Template Catalogue Recommendations

### Phase 8 R1–R4 disposition at closure

The Phase 8 review surfaced four template-catalogue recommendations explicitly deferred by user direction from Phase 9's scope:

- **R1** — Formalise "evaluator-first framing inside standard pipeline" in `composition-diagram.md`; reconcile with `base/evaluator-first-pipeline.yaml` (which exists but is not referenced from composition-diagram's pipeline-choice guidance).
- **R2** — Add a "Phase 1 replacement for migration/validation tasks" section to `evaluator/prompt.md`.
- **R3** — Add static-context-file guidance for copy-paste-critical patterns (grep sweeps, manifests) to `generator/general.md`.
- **R4** — Add iteration-1 fallback guidance to `generator/general.md` for generator-first pipelines with evaluator-first semantics.

Phase 9 review confirmed R1–R4 were not landed during Phase 9 per the carve-out, and Phase 9's own execution further evidenced R2 (third consecutive Phase-1 substitution) and R3 (fourth consecutive static-context-file use).

**Full-spec review decision on R1–R4 at closure**: **defer to a follow-on spec** (confirming the baseline direction from Phase 9 review). Reasoning:

1. R1–R4 are template-catalogue evolution recommendations, not blockers for the frameworks-and-routes spec's acceptance criteria. The spec's acceptance criteria are all met.
2. R1–R4 touch framework infrastructure (`evaluator/prompt.md`, `generator/general.md`, `composition-diagram.md`) that was just stabilised in Phase 9. Landing them as inline review-fixes on top of a fresh parity checkpoint would muddy the clean closure state.
3. R1's "evaluator-first framing" recommendation intersects with a second-framework-portability question (does the pattern generalise to the next framework, or is it a praxis-specific observation?) — which is genuinely a post-spec question.
4. The R1–R4 content is documented in the Phase 8 review report (preserved under reviews/phase-8-review.md) and visible in the post-spec backlog.

**Recommended next step for R1–R4**: author a small follow-on spec titled something like `praxis-template-catalogue-polish` that lands R1–R4 plus the Phase-9-era observations (TC1 parity-backport template, TC3 manifest+rubric catalogue pattern, Phase 6 "handoff-claim-fidelity" lesson). Keep it small (1–2 phases) and run it under the new post-migration tree as the first real post-closure spec.

### Other catalogue signals surfaced across the spec

- **`generator/infrastructure-index.md`**: triply-confirmed (Phases 3, 4, 7) signal for a framework-markdown-authoring variant. Phase 7 review P7 Rec 1 proposes a dedicated `generator/framework-markdown-authoring.md` variant. Defer to the follow-on spec alongside R1–R4.
- **`evaluator/markdown-authoring.md` or `evaluator/qualitative.md`**: five-times-confirmed (Phases 1, 2, 3, 4, 7) heavy adaptation pattern. Phase 6 and Phase 9 added the `evaluator/content-copy-audit.md` variant that partially absorbs the pattern. A further post-spec refinement (e.g., merging content-copy-audit into a broader qualitative evaluator) is worth evaluating alongside R2.
- **`handoff/sweep-table.md`**: proposed by Phase 1 review as a reusable handoff variant. Four applications across this spec (Phases 1, 2, 6, 9). Strong candidate for the follow-on spec.

### Template evolution summary

The spec itself acted as its own template evolution pipeline. Phase 1's hand-adapted generator → evaluator customisations became Phase 6's refined versions, which informed Phase 9's new `content-copy-with-path-rewrites.md` and `evaluator/content-copy-audit.md` catalogue entries. The migration pattern is now first-class in the framework tree. This is the spec's cleanest self-demonstration: it built the infrastructure for a second framework while simultaneously using that infrastructure to migrate praxis into it.

---

## Recommendation: APPROVE

**Rationale for APPROVE (not REQUEST_CHANGES, not BLOCK):**

The frameworks-and-routes spec is a coherent whole. All nine implementation phases passed their phase reviews with no Critical or High findings. The Assumption Validation Log is accurate and complete. The path-rewrite residual sweep returns only documented intentional preserves. The three-tree architectural split holds perfectly. The routing chain resolves structurally and is in active use. No stale findings remain in the carry-forward audit — every Medium from the nine phase reviews has a named disposition (resolved, deferred-within-spec-and-landed, or deferred-post-spec-with-rationale).

The two Low findings (L1 deviation-tracking bookkeeping, L2 plan-text drafting drift) are minor bookkeeping artefacts with no implementation impact and can be addressed at the user's discretion without blocking closure. Neither warrants REQUEST_CHANGES.

The Phase 8 R1–R4 template-catalogue recommendations are deferred to a follow-on spec, which is the clean closure path — landing them inline now would disturb the just-stabilised framework tree and would deny the opportunity to evaluate them against the second-framework portability question that is the real test of their generality.

**Decision for far-review-full**: `status: passed`.
**Closure readiness for far-final**: the spec is ready to move from `context/praxis/specs/active.yaml` to `context/praxis/specs/completed.yaml`.

---

## Items for the human-decision gate

The human-decision step should rule on:

1. **L1 deviation-tracking bookkeeping**: whether to set `deviation_tracking.current_count: 2` with `tasks_with_deviations: [far-2-1, far-7-1]` (adaptation-class), or leave as-is and accept that the top-level counter was effectively unused in this spec. Recommendation: set counter to reflect reality, tag as adaptation-class in a comment. Cost: one-line edit.

2. **L2 plan-text drafting drift** (`project-plan.md` Phase 1 "25" text): whether to text-fix, or accept as closed at closure given implementation correctness. Recommendation: text-fix if convenient, otherwise close.

3. **Phase 8 R1–R4 disposition**: confirm deferral to a follow-on spec (`praxis-template-catalogue-polish` or similar) rather than inline-landing now. Recommendation: confirm deferral. Land as the first post-closure spec.

4. **Follow-on-spec scope**: in addition to R1–R4, the follow-on could land `handoff-claim-fidelity` lesson (Phase 6 M2), `slash-syntax-prose-vs-path-reference` lesson (Phase 2 review), Phase-7 Rec 1 (`generator/framework-markdown-authoring.md`), and the `handoff/sweep-table.md` handoff variant. Recommendation: keep the follow-on small (1–2 phases); defer non-R1–R4 items to a later catalogue pass if scope risks swelling.

5. **Proceed to far-final**: after this review passes the human-decision gate, far-final can move the spec from active.yaml to completed.yaml. No blockers.

---

## Post-Review Checklist reminder (from MEMORY.md)

- Commit this handoff file (`tasks/far-review-full/handoffs/review-result-1.md`) AND the separate review report (`reviews/full-spec-review.md`, which the orchestrator should author from this handoff) as part of the far-review-full closure commit. MEMORY.md notes review reports are forgotten ~80% of the time.
- Record a progress session via `/manage-progress` for this review if substantive changes are made during the human-decision step (e.g., if L1 bookkeeping is fixed).
- The human-decision step is not optional — the reviewer's APPROVE is a recommendation, not the human's verdict.
