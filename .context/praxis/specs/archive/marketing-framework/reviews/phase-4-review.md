# Code Review: marketing-framework - Phase 4: Workshop Machinery

## Summary

Phase 4 authored the two SKILLs that everything the content phases produced now runs through: the `marketing` orchestrator (`.frameworks/marketing/routes/marketing/SKILL.md`, mf-4-1, 228 lines) and the `marketing-framework` shared runner (`.frameworks/marketing/routes/marketing-framework/SKILL.md`, mf-4-2, 307 lines). The orchestrator is a single-response, zero-write, non-phase-gated route that loads bounded state in one pass and surfaces four elements (state summary, content-surface excerpt, cadence status, exactly one suggestion), dispatching only on explicit acceptance; it adds the two mechanisms with no brand analogue — pull-based cadence machinery (due/overdue/approaching by period-string filename comparison against `cycle.yaml` cadences, shame-free catch-up) and the per-instance completeness model. The runner is a single shared body executing all 17 workshops through three verbatim-gated phases with zero category- or framework-conditional branching, Consumes-driven per-entry gate posture, and the instance-argument contract for the two `repeatable: true` frameworks.

This is the phase where assumption **A1** (`{framework-id}--{instance-id}-v{n}.md` grammar parsing cleanly) got its two-surface reality test and the spec's named post-Phase-4 review trigger fires. My independent re-verification (all six zero-branching greps, the full schema-parity grep suite, the portability sweep, gate-posture worked examples against live definitions, and the A1 seam-test walk) confirms both SKILLs are byte-parity-clean and structurally sound. No Critical or High findings. Four Low findings are grammar-hardening and refusal-contract-consistency polish; none blocks Phase 5. **Appendix C recommends A1 disposition: Confirmed**, ready for human ratification.

## Changes Overview

| File | Changes | Assessment |
|------|---------|------------|
| `.frameworks/marketing/routes/marketing/SKILL.md` | +228 (new) | PASS |
| `.frameworks/marketing/routes/marketing-framework/SKILL.md` | +307 (new) | PASS |
| `.context/.../progress/session-013.md` | +106 (new) | PASS — deviation session, A1/A5 evidence recorded |
| `.context/.../progress/session-014.md` | +71 (new) | PASS |
| `.context/.../progress/index.yaml` | +20/-… | PASS — sessions 13/14 registered |
| `.context/.../tasks/index.yaml` | +24/-12 | PASS — mf-4-1/mf-4-2 passed, mf-4-1 deviation recorded, deviation counter incremented |
| `tasks/mf-4-1/*`, `tasks/mf-4-2/*`, `tasks/mf-4-review/*` | task folders, handoffs, prompts | PASS — pipeline artefacts only |

No source-code changes exist in this phase; both deliverables are markdown SKILLs. `git status` is clean and both SKILLs are committed (`9d54e4fe` mf-4-1, `e0d3cef3` mf-4-2). The phase diff (`722fce85..HEAD`) touches only `.frameworks/marketing/routes/` (the two deliverables) and `.context/praxis/specs/marketing-framework/` (pipeline state) — no scope leakage into the init SKILL, registry, definitions, or `.context/marketing/`.

## Validation Results

Both tasks carry `validations: []` — markdown-only deliverables with no runtime surface (confirmed against `.context/praxis/config/commands.json`: no command applies). Per the established mf-2/mf-3 convention, no mechanical gate exists; the phase's verification surface is the independent grep suite in Appendices A–C, re-run by this review rather than trusted from the task evaluators.

| Check | Status | Notes |
|-------|--------|-------|
| Type-check | N/A | No runtime code — prose/markdown SKILL infrastructure |
| Lint | N/A | No runtime code |
| Tests | N/A | No runtime code; behavioural validation is Phase 8 |
| Build | N/A | No runtime code |

## What's Good

- **Grammar byte-parity across the producer/consumer pair.** The runner writes exactly the filenames the orchestrator parses. My independent re-grep confirms the three-positional dispatch shape, the `{framework-id}[--{instance-id}]-v{n}.md` grammar, the double-hyphen separator, and the `status: active` cycle resolution are identical across both SKILLs. This is the load-bearing A1 contract and it holds.
- **Zero-branching discipline enforced by construction.** All six greps (`if category`, `category ==`, `switch.*category`, `if framework`, `framework ==`, `switch.*framework`) return zero against the runner. The generator caught and reworded one incidental prose collision (`switch to a different framework` → `move to`) before evaluation, keeping the sweep clean rather than relying on the audit-anchor allowance.
- **Consumes-driven gate posture, verified against live definitions.** The runner reads each Consumes entry's declared posture per-entry and never invents a uniform gate. Its worked example is exact: `conversion-hub` declares both entries soft (`brand-artefact: messaging-hierarchy-v1.md`, `discovery-session: jobs-to-be-done-v1.md`), while `channel-plan` hard-gates `foundation-section: Audience` — both match the live definition files byte-for-byte.
- **Shame-free overdue framing is treated as a contract, not a tone note.** Every orchestrator surface that shows overdue state (Element 3, Element 4, the lazy-walk priority) pairs it with a three-line catch-up offer and explicitly prohibits the debt-ledger enumeration, anchored to the spec's abandonment research.
- **Honest handling of the pull-based completeness constraint.** The orchestrator does not fabricate a "pending-instance" roster it cannot source within the read ceiling; it enumerates artefacted instances from the on-disk glob and presents each repeatable framework as "open for further instances." The deviation was recorded faithfully as A1/A5 evidence rather than papered over.
- **Read-ceiling / log-cadence tension resolved in-SKILL.** The bounded read of the current month log's latest `## YYYY-MM-DD` heading is explicitly sanctioned as part of "subject/cycle state" in the ceiling prose (lines 38, 178, 194), so the ceiling and the cadence computation cannot be read as contradicting.

---

## Section 1: Code Findings

Findings are numbered within severity. No Critical or High findings. The Low findings are grammar-hardening and refusal-contract-consistency polish surfaced by the A1 seam-test walk (Appendix C); none blocks Phase 5, and all are appropriately routed to review-fix as small edits touching both SKILLs together where the grammar is shared.

### Critical (C)

None.

### High (H)

None.

### Medium (M)

None.

### Low (L)

**L1 — Orchestrator completeness model omits the numeric-suffix "latest version" sort rule the runner states.** (`.frameworks/marketing/routes/marketing/SKILL.md:151`; cf. runner Element 1 at `.../marketing-framework/SKILL.md:207`). The runner explicitly sorts re-entry matches "by the numeric `{n}` suffix so the highest-numbered file is the latest prior version." The orchestrator's completeness model reports "each instance with its latest version" but does not state numeric-vs-lexicographic sort. At v10+ a lexicographic read would mis-identify `-v9` as latest over `-v10`. At v1 corpus scale this is unlikely to bite within a cycle, but the two SKILLs describe the same `-v{n}` suffix and only one pins the sort. Fix: add "compared numerically on `{n}`" to the orchestrator's completeness-model sentence, mirroring the runner. This is a shared-grammar edit and should move with any Appendix C grammar wave.

**L2 — No instance-id vocabulary constraint is stated in either SKILL.** (orchestrator `:151`, runner `:205`/`:223`). The `--`/`-v{n}.md` parse is robust for the demonstrated ids (`email`, `linkedin`, `launch`, and hyphen-carrying ids like `paid-social`) only because the parse anchors the framework boundary on the first `--` and the version boundary on the final `-v{n}.md` before `.md`. An instance id that itself embeds `--`, or one shaped like `-v{n}` (e.g. `phase-v2`), relies entirely on the implementer end-anchoring `-v{n}.md` at string end to disambiguate. Neither SKILL states an id vocabulary (lowercase kebab; no embedded `--`; must not match `-v\d+$`). The absence does not currently break any demonstrated case, but Phase 5's living-document routes will assume this grammar, so pinning a one-line constraint now is the cheapest place to harden it. Fix: add a one-sentence instance-id vocabulary constraint to the runner's argument contract (the id-authoring surface) and reference it from the orchestrator's parse rule.

**L3 — Unknown-framework refusal lacks the "No session artefact was written" closing assertion the six numbered branches carry.** (`.../marketing-framework/SKILL.md:35`, Context Loading step 6). When no registry entry matches the supplied framework id, the runner "surface[s] an error that names the unrecognised framework id and lists the registry ... then stop[s]." Behaviourally this is safe — it fires during Context Loading, before Phase 1 and before any write, so nothing can be written — but it is a refusal-shaped exit handled inline rather than as a Pre-init Refusal branch, and it omits the explicit no-write assertion the six numbered branches each end with. The prompt's AC-4 refusal inventory expects unknown-framework to carry the three refusal elements. Fix: either lift it into the Pre-init Refusal set or append the standard "No session artefact was written." closing so the refusal contract is applied uniformly. (Placement at step 6 is itself correct — Branches 5/6 cannot be evaluated before the entry is read — so this is an explicitness gap, not a structural one.)

**L4 — Runner's gate-posture prose cites `.context/marketing/frameworks/conversion-hub.md` as "the live" file.** (`.../marketing-framework/SKILL.md:49`). The runtime path is correct (post-`init` the definition lives there), but in the current pre-`init` framework-development state the authoritative copy is the template at `.frameworks/marketing/templates/frameworks/conversion-hub.md`; `.context/marketing/` does not exist on disk. This is cosmetic — the path resolves correctly at runtime and the authoring-time verification against the template was real — but a future auditor grepping the cited path will find it absent. No action strictly required; noted for completeness. If touched, "verified against the `conversion-hub` definition's Consumes section" without the pre-`init`-absent absolute path avoids the confusion.

### Process Observations

#### Common Friction Points

Only two friction patterns recurred, both small and both already self-corrected in-phase:

1. **Zero-branching audit collides with natural routing prose.** The mf-4-2 generator's phrase "switch to a different framework" matched the `switch.*framework` audit grep; it was reworded to "move to a different framework" before evaluation (process-reflection-generator, mf-4-2). This is the second phase where the sweep's self-referential tension surfaced; the generator itself suggests a one-line prompt warning steering authors to "move/change" vocabulary from the start.
2. **Aggregate parity greps cannot localise a missing anchor.** The mf-4-1 generator's first parity sweep used a single `rg -Fc` with many `-e` patterns, which returns a total count and hid which two frontmatter keys were absent; it had to re-run per-identifier (process-reflection-generator, mf-4-1). The generator suggests running per-identifier from the start.

#### Effective Patterns

- **Runtime predecessor reads over prompt line-refs.** Both generators read the init SKILL and (for mf-4-2) mf-4-1's landed orchestrator at execution time rather than trusting the prompt's approximate line references, and both reported this resolved every schema anchor cleanly (`handoff-runtime-read`). This is the discipline that produced byte-for-byte sibling parity.
- **Evaluators re-verified rather than trusted.** Both evaluators independently re-ran every parity/branching grep and read each hit in context. The mf-4-2 evaluator correctly declined to flag a prompt-supplied grep (`{framework-id}--{instance-id}-v{n}.md`, bare/unbracketed) that returned 0 against the deliverable, after confirming the true canonical anchor (init session-template H1) uses the bracketed form — a good instance of "read the hit in context before flagging."

#### Prompt Improvement Recommendations

- **Evaluator template (`evaluator/prompt-markdown-only.md`) parity-grep list**: swap the bare `{framework-id}--{instance-id}-v{n}.md` pattern for the bracketed `{framework-id}[--{instance-id}]-v{n}.md` form, or use a form-agnostic substring (`-instance-id}-v`). Evidence: the mf-4-2 evaluator lost a context-read reconciling the bare pattern's 0-hit against the correct bracketed anchor. Priority: low.
- **Generator templates (`skill-implementation.md`, `session-skill.md`)**: add a one-line note that natural routing prose ("switch framework", "switch to a different framework") collides with the `switch.*framework` audit pattern, so authors reach for "move/change" from the start. Evidence: mf-4-2 generator hit this; the tension is now two phases old. Priority: low. (Carried into Section 3 as a recommendation.)

---

## Section 2: Lesson Recommendations

### Prescribed vs Applied Analysis

Both Phase 4 tasks were prescribed the same two lessons: `cross-source-schema-parity` (weight 5, category architecture) and `conversational-vs-autonomous` (weight 4, category platform). mf-4-2 additionally applied three universal lessons as standard procedure (`handoff-runtime-read`, `agent-git-discipline`, `out-of-scope-validation`).

- **`cross-source-schema-parity` (weight 5)** — Prescribed to both; genuinely applied and confirmed by code evidence. mf-4-1 treated the orchestrator as one source in an N-source parity set (brand donor, init File 1 registry + File 7 cycle.yaml + Files 11–12 review templates, spec Data Models) and cross-checked grace values (3/7/14), review frontmatter (`period`/`completed`/`rating`), registry shape, and the grammar tokens. mf-4-2 walked a seven-row parity table with a deliberate fourth source on the grammar row (mf-4-1's landed orchestrator) and lands the pin sentence "any drift is a finding" at Element 3 close (runner `:261`). My independent Appendix A re-run confirms every parity surface passes — the lesson demonstrably prevented drift across the four canonical sources.
- **`conversational-vs-autonomous` (weight 4)** — Prescribed to both; confirmed. Both SKILLs assert "does not spawn sub-agents" and embed all work as single-voice main-thread execution (orchestrator `:190`, `:228`; runner `:15`, `:277`, `:307`). The orchestrator dispatches only via the slash-command surface; the runner returns control to the orchestrator as a dispatch conclusion, never a Task spawn. Code evidence confirms the self-report.

No discrepancies: every prescribed lesson was mentioned in its progress session and is borne out by the diff. No non-prescribed lesson was violated.

### Suggested Actions

- **No new lessons recommended.** The two friction patterns (zero-branching prose collision; aggregate-grep localisation) are prompt/template refinements, not conceptual lessons — they are routed to Section 3 and the Process Observations, which is the correct home. Neither rises to a reusable cross-spec pattern warranting a lesson.
- **No weight adjustments.** `cross-source-schema-parity` (5) is already at ceiling and applied successfully again; `conversational-vs-autonomous` (4) applied cleanly with no evidence of under- or over-weighting.
- **No summary rewrites, deprecations, or merges.** Both prescribed lessons' one-liners guided implementation accurately.

---

## Section 3: Template Catalogue Recommendations

### Task Design Assessment

**mf-4-1 (orchestrator).** Prompt effectiveness was high. The task-creation reasoning deliberately routed the suggestion-driven single-response SKILL to `generator/skill-implementation.md` rather than `session-skill.md` (phase gates would break the single-response contract), citing a four-instance precedent — the generator produced exactly a non-gated four-element orchestrator with no imported gate ceremony. The two highest-uncertainty surfaces were pre-pinned at task-creation: the log-cadence bounded read (sanctioned as "subject/cycle state") and the glob-derived completeness display (the spec's "linkedin: pending" example presuming an out-of-ceiling source). Both pins held; the generator recorded the completeness-model departure as the pre-identified A1/A5 deviation site rather than silently reading beyond the ceiling. Validations accuracy: `validations: []` was correct (no runtime surface); the evaluator's Phase A 11-row acceptance contract plus the qualitative debt-ledger check caught what greps cannot.

**mf-4-2 (runner).** Prompt effectiveness was high. `generator/session-skill.md` was the correct archetype (bcf-5-2 shared-runner lineage), with Element 7 (per-framework facilitator notes) replaced by the gateway pattern and the zero-branching greps extended from three to six forms. The prompt embedded the standing mf-2-review L1 note as the Gate Posture worked example with a directive to verify against the live `conversion-hub.md` — which is exactly the surface this review audited and closed. Two task-creation decisions (no-active-cycle is a refusal for the runner, unlike the orchestrator's suggestion; the stale `three-word-brief-v1.md` example path replaced with a verified `voice-system-v1.md`) both proved correct. Validations accuracy: the one imperfect prescribed grep (bare vs bracketed grammar token) cost the evaluator one context-read but produced no false finding — surfaced in Section 1 Process Observations and below.

Cross-task pattern: the "no third describing surface" discipline (embedding verbatim canonical anchors in the generator prompt's parity table rather than a separate `canonical-sources.md`) was applied in both tasks and produced clean parity with no drift — a durable Phase 1–4 convention worth preserving.

### Manifest Summary

| Task | Base Pipeline | Customisations | Template Deviations |
|------|--------------|----------------|---------------------|
| mf-4-1 | `templates/base/standard-pipeline.yaml` (gen `skill-implementation.md`, eval `prompt-markdown-only.md`, doc `deviation.md`) | 5 | None structural — deliberate `skill-implementation` (not `session-skill`) routing for the non-gated single-response shape; documentation captured the one pre-identified completeness-model deviation |
| mf-4-2 | `templates/base/standard-pipeline.yaml` (gen `session-skill.md`, eval `prompt-markdown-only.md`, doc `deviation.md`) | 6 | None structural — Element 7 replaced by the gateway pattern per plan; zero-branching greps extended 3→6; no deviation recorded (A1 runner-surface evidence only) |

### Pattern Observations

- **Customisation candidates**: None. The five/six customisations per task are phase-shape adaptations (gateway pattern, non-gated routing, Po-active portability, deviation-variant documentation) already codified as conventions across Phases 1–3; no template needed customisation in 2+ tasks in a way that signals a base-template gap.
- **Context removal candidates**: None. The "no third describing surface" discipline means no separate static context file was shipped; the parity anchors live in the prompt and were used.
- **Optional step candidates**: None. No pipeline step was skipped in either task.
- **Handoff format candidates**: One minor evaluator-grep precision item (below), not a handoff-format defect. The `deviation.md` documentation variant handled the "evidence recorded, no row closes" A1 disposition correctly in both tasks.

### Specific Recommendations

**Recommendation 1** (priority: low)
- **Template**: `.context/praxis/templates/evaluator/prompt-markdown-only.md` (and any spec-local adaptation that inherits the grammar parity-grep list)
- **Change**: Use the bracketed `{framework-id}[--{instance-id}]-v{n}.md` form (or a form-agnostic substring such as `-instance-id}-v`) in the grammar parity grep, rather than the bare `{framework-id}--{instance-id}-v{n}.md`.
- **Evidence**: mf-4-2 evaluator's prescribed bare-form grep returned 0 against the deliverable because the deliverable correctly uses the bracketed form throughout; the evaluator spent a context-read confirming the true anchor (init session-template H1) uses brackets and the bare form is only an incidental comment in an unrelated registry template.
- **Rationale**: Aligns the parity check with the actual canonical anchor, removing a guaranteed false-zero the evaluator must reconcile every iteration.

**Recommendation 2** (priority: low)
- **Template**: `.context/praxis/templates/generator/session-skill.md` and `.context/praxis/templates/generator/skill-implementation.md`
- **Change**: Add a one-line authoring warning that natural routing prose ("switch framework", "switch to a different framework") collides with the `switch.*framework` zero-branching audit pattern, so authors reach for "move/change" vocabulary from the start.
- **Evidence**: mf-4-2 generator reworded "switch to a different framework" to keep the sweep clean; the same self-referential tension is now two phases old (the discipline first surfaced in the branding/shared-runner lineage).
- **Rationale**: Prevents an avoidable reword cycle and keeps the zero-branching sweep clean by construction rather than by after-the-fact correction.

---

## Phase 4-Specific Analyses

### Appendix A — Schema-Parity Audit (machinery re-run)

Every surface below was re-verified by this review independently of the task evaluators' recorded passes. Commands shown for replayability (run from repo root; `RUNNER=.frameworks/marketing/routes/marketing-framework/SKILL.md`, `ORCH=.frameworks/marketing/routes/marketing/SKILL.md`).

| # | Surface | Command | Verdict |
|---|---------|---------|---------|
| A.1 | Filename grammar token (bracketed) present in both SKILLs, byte-identical | `rg -Fn -- '{framework-id}[--{instance-id}]-v{n}.md' $ORCH $RUNNER` | **PASS** — runner `:223/:227/:267/:283`, orchestrator `:141`; identical form |
| A.2 | Repeatable per-instance grammar (`{framework-id}--{instance-id}-v{n}.md`) | `rg -Fn -- '{framework-id}--{instance-id}-v' $ORCH $RUNNER` | **PASS** — orchestrator `:151`, runner `:42/:205`; double-hyphen separator, single-hyphen framework-id rationale stated on both |
| A.3 | Singular glob (`{framework-id}-v*.md`) distinct from repeatable | `rg -Fn -- '{framework-id}-v*.md' $ORCH $RUNNER` | **PASS** — orchestrator `:151`, runner `:42/:205`; no accidental cross-match (see Appendix C seam 2) |
| A.4 | Six appendix keys, fixed order, in runner Element 3 | `rg -n 'questions-deployed\|lenses-touched\|assumption-tags\|provenance-citations\|session-retrospective-notes\|re-entry-markers' $RUNNER` | **PASS** — `:231–:236` list + `:241–:258` example, order matches init File 3 and spec Data Models |
| A.5 | Pin sentence in runner | `rg -n 'any drift is a finding' $RUNNER` | **PASS** — `:261`, cites init SKILL + spec Data Models |
| A.6 | Three provenance prefixes | `rg -n 'foundation-section:\|discovery-session:\|brand-artefact:' $RUNNER` | **PASS** — `:191/:234/:254–:256`; exactly three, no fourth |
| A.7 | `assumption-tags` shape `{decision, basis: evidence\|assumption, revisit: first-quarterly}` | `rg -n 'assumption-tags' $RUNNER` (read `:233/:249–:252`) | **PASS** — matches spec Data Models third-key replacement |
| A.8 | cycle.yaml grace values 3/7/14 | `rg -n 'grace-days' $ORCH` | **PASS** — `:169/:172/:175` block + restated `:178`; matches init File 7 |
| A.9 | Review frontmatter `period`/`completed`/`rating` + stub off `completed:` | read orchestrator `:161` | **PASS** — matches init Files 11–12; stub discrimination keyed on `completed:`, not `rating:` |
| A.10 | Period grammars `YYYY-MM` / `YYYY-Qn` | `rg -n 'YYYY-MM\|YYYY-Qn' $ORCH` | **PASS** — `:161/:141`; monthly `YYYY-MM`, quarterly `YYYY-Qn` |
| A.11 | Registry-shape validator: `total_frameworks: 17`, counts 5/4/1/4/1/2, entry shape, repeatable pair | read orchestrator `:43` | **PASS** — validator asserts all: 17, `{id, category, status, weight, repeatable, summary, file}`, 5/4/1/4/1/2, `repeatable: true` on exactly channel-plan + campaign-plan |
| A.12 | Gate-posture worked examples vs live definitions | `rg -A10 '## Consumes' .frameworks/marketing/templates/frameworks/{conversion-hub,channel-plan}.md` | **PASS** — conversion-hub both entries soft; channel-plan `foundation-section: Audience` hard; runner `:49` matches exactly |

**Anti-greps** (all pass):
- Underscored variants (`framework_id`, `instance_id`, `coverage_lenses`, `grace_days`, etc.): **0 hits**. The one apparent hit on `total_frameworks` is the *canonical* registry key name (init File 1 uses `total_frameworks: 17` — an intentional exception to the hyphenated-keys convention established in Phase 1), not leakage. Correct.
- Brand donor's replaced third appendix key `logic-treatment`: **0 hits** in both SKILLs.
- Brand category ids `verbal`/`visual`: **0 hits** (no English-word collisions in either SKILL).
- Portability (`sek|section-editor-kit|wp-component-editor|tom-hopkins|wce-config|npm run|make up|make ps|docker|wp-admin`): **0 hits** across both SKILLs. Neutral instance ids (`email`, `linkedin`, `launch`) and the `{subject-id}`-parameterised discovery foundation path are the sanctioned carve-outs and are the only project-shaped strings present.

Note on A.12: the runner's prose cites the runtime path `.context/marketing/frameworks/conversion-hub.md`, which is correct post-`init` but absent in the current pre-`init` state (the authoritative copy during framework development is the template). Cosmetic only — logged as L4.

### Appendix B — Contract-Reconciliation Audit

**Acceptance Criterion 3** (orchestrator), clause by clause:

| Clause | SKILL location | Verdict |
|--------|----------------|---------|
| State summary + artefact excerpt + cadence status + exactly one suggestion in one response | Four-Element Contract `:143–:186`; "single response ... no acknowledge-gate" `:122` | **PASS** |
| Writes nothing | Boundaries `:192`; NOT-Do `:208`; asserted 3× | **PASS** |
| Read ceiling = registry, subject/cycle state, cadence config, one artefact excerpt | Read ceiling `:194` | **PASS** |
| Sanctioned interpretation: bounded read of current-month log's latest dated heading is part of "subject/cycle state" | ceiling prose `:194`, step 9 `:38`, `:178` | **PASS** — the SKILL states the interpretation explicitly (AC 3's own wording does not name it; ratified at phase-authoring review M1). Verified present. |
| Overdue outranks pending | lazy-walk priority 1 `:126`; Element 4 `:184` | **PASS** |
| Catch-up pairing (never a debt ledger) | Element 3 `:180`; NOT-Do `:218` | **PASS** |

**Acceptance Criterion 4** (runner), clause by clause:

| Clause | SKILL location | Verdict |
|--------|----------------|---------|
| Two-arg singular execution | Context Loading step 7 `:39`; Boundaries | **PASS** |
| Three-arg repeatable execution | step 7 `:39`; instance-argument contract | **PASS** |
| Refuse instance arg on singular | Branch 5 `:134–:146` | **PASS** — three refusal elements present |
| Require instance arg on repeatable | Branch 6 `:148–:161` | **PASS** — three refusal elements present |
| Per-instance re-entry probes | step 10 `:42`; Element 1 `:205–:213` | **PASS** — per-instance glob, cross-instance isolation stated |
| Artefacts land in active cycle w/ valid six-key appendix + extended provenance | Element 3 `:222–:259` | **PASS** |
| One narrow commit surfacing the hash | Element 4 `:263–:267` | **PASS** — stages only the single artefact, surfaces hash at Phase 3 gate |

**Refusal-branch inventory** (three required elements: reason / recovery path / "No … was written"):

| Branch | Surface | Reason | Recovery | No-write assertion |
|--------|---------|--------|----------|--------------------|
| Foundation absent | runner Branch 1 `:55` / orchestrator Branch 1 `:49` | ✓ | ✓ (`/discovery …`) | ✓ |
| Marketing tree absent | runner Branch 2 / orchestrator Branch 2 | ✓ | ✓ (`/marketing init`) | ✓ |
| Subject not bootstrapped | runner Branch 3 / orchestrator Branch 3 | ✓ | ✓ (`/marketing init-subject`) | ✓ |
| No active cycle | runner Branch 4 `:113` (refusal); orchestrator handles as suggestion, by design | ✓ | ✓ (`/marketing new-cycle`) | ✓ |
| Unknown framework | runner step 6 `:35` (inline stop) | ✓ | ✓ (registry named as authoritative id source) | **missing explicit assertion** — see L3 |
| Instance-arg misuse | runner Branch 5 / Branch 6 | ✓ | ✓ | ✓ |

All refusal surfaces are behaviourally safe. The one gap is L3: unknown-framework is a refusal-shaped stop during Context Loading that omits the explicit no-write assertion the six numbered branches carry (behaviour is safe because it stops before any write). The orchestrator/runner asymmetry on no-active-cycle (orchestrator suggests `new-cycle`; runner refuses) is intentional and correct — the runner has nowhere to write without an active cycle.

### Appendix C — A1 Re-Check (the review trigger)

This is the spec's named post-Phase-4 review trigger: *"if the instance grammar proves awkward in the orchestrator's completeness model, revisit A1 before the living-document routes assume it."* A first-class analysis.

**1. Two-surface grammar walk.** The `--{instance-id}` grammar was traced through both SKILLs and reconciled at the byte level:
- *Orchestrator (consumer/read side):* the completeness model (`:151`) parses existing `{framework-id}--{instance-id}-v{n}.md` filenames by splitting on the **double**-hyphen — "everything left of the first `--` is the framework id, and everything between `--` and `-v{n}.md` is the instance id." The instance universe is glob-derived from the on-disk session glob; per-instance display reports each artefacted instance at its latest version.
- *Runner (producer/write side):* the argument contract (step 7 `:39`) and re-entry globs (`:42`, Element 1 `:205`) write and probe the same grammar. The singular glob omits the instance segment (`{framework-id}-v*.md`); the repeatable glob includes it (`{framework-id}--{instance-id}-v*.md`), threading cross-instance isolation into the glob string itself. The artefact filename (`:223`) is `{framework-id}[--{instance-id}]-v{n}.md`.
- *Reconciliation:* the runner writes exactly what the orchestrator parses. The double-hyphen separator, the single-hyphen-framework-id rationale, the bracketed optional-instance form, the three-positional dispatch shape, and the `status: active` cycle resolution are byte-identical across both SKILLs (Appendix A.1–A.3). The producer/consumer contract is closed.

**2. Seam tests** (reasoned through concretely):
- *Instance id containing hyphens (`paid-social`):* filename `channel-plan--paid-social-v2.md`. Parse: framework id = left of first `--` = `channel-plan`; instance id = between `--` and the final `-v{n}.md` = `paid-social`; version = `2`. The single hyphen in the instance id does not break the parse because the framework boundary anchors on the **double** hyphen and the version boundary anchors on `-v{n}.md` before `.md`. **Clean.**
- *Singular glob not matching a repeatable sibling's instanced files:* the singular glob `channel-plan-v*.md` requires the literal `channel-plan-v`; a repeatable file `channel-plan--email-v1.md` has `channel-plan--…` (double hyphen, no `-v` after the id), so it does not match. No singular framework id is a prefix of `channel-plan`/`campaign-plan` in a colliding way. **Clean, no cross-match.**
- *Version-suffix parsing (`-v10` vs `-v1`):* the runner explicitly sorts by the **numeric** `{n}` suffix (Element 1 `:207`), so `-v10` correctly outranks `-v9`. The orchestrator's "latest version" phrasing (`:151`) does not pin numeric sort — a latent seam at v10+ (see L1). At v1 corpus scale within a cycle this is unlikely to bite, but the two SKILLs should state the same sort rule.
- *Case/separator discipline in instance ids:* neither SKILL states an id vocabulary constraint. The parse is robust for demonstrated ids only because `-v{n}.md` is end-anchored (an id like `phase-v2` yielding `campaign-plan--phase-v2-v1.md` parses correctly *iff* the parser takes the final `-v{n}.md`). The absence of a stated constraint does not break any demonstrated case but leaves an implementation-dependent seam (see L2).

**3. Awkwardness evidence** (quoted, not paraphrased):
- mf-4-1 deviation (tasks/index.yaml): *"The `--` grammar itself parses cleanly without awkwardness (A1 confirmed); the deviation is at the illustrative display's unsupplied premise."*
- session-013: *"The `--` grammar itself parses cleanly for enumeration — A1's grammar assumption holds with no awkwardness. The spec's illustrative display conflates two separate concerns: the parsing layer (grammar correctness) and the source layer (what instance universe to enumerate). Under pull-based awareness and bounded reads, enumeration is necessarily glob-derived."*
- mf-4-2 generator-result: *"there is no parse awkwardness on the runner's side, and the runner never has to split a filename to enforce isolation (it only splits to read a version suffix). … A1 is confirmed on the runner surface; the sibling parity with mf-4-1 holds byte-for-byte."*
- session-014: *"A1 is confirmed on the runner surface; the sibling parity holds; no grammar divergence from mf-4-1's landed orchestrator was found."*

The single recorded "awkwardness" (mf-4-1's deviation) is explicitly **not** a grammar-parse concern — it is the spec's illustrative completeness display ("email: done; linkedin: pending") presuming a declared-intent instance source that lies outside the orchestrator's pull-based read ceiling. That is an **A5** (pull-based temporal awareness) concern about the *source layer*, not an A1 concern about the *parsing layer*. The orchestrator resolved it honestly with glob-derived enumeration ("open for further instances") rather than fabricating a pending roster.

**4. Disposition.**

A1 disposition recommendation: **Confirmed**

Evidence summary for human ratification: The `--` instance grammar parses cleanly on both surfaces — the orchestrator's completeness-model enumeration and re-entry globs, and the runner's argument contract, re-entry globs, and artefact filename — and the two SKILLs emit and parse byte-identical filenames (independently re-verified in Appendix A.1–A.3). All four seam tests resolve cleanly: hyphen-carrying instance ids parse correctly, singular and repeatable globs do not cross-match, and the version and instance boundaries disambiguate on the double-hyphen and end-anchored `-v{n}.md` respectively. The only awkwardness recorded across both tasks is the completeness *display* ("pending" instances), which every handoff correctly attributes to the pull-based source layer (A5), not to the grammar (A1) — the grammar assumption as worded ("parses cleanly in orchestrator completeness model and re-entry globs") holds without qualification. Two grammar-hardening polish items (L1: pin numeric-suffix sort in the orchestrator to match the runner; L2: state an instance-id vocabulary constraint before Phase 5's living-document routes assume the grammar) are the smallest coherent remediation and touch both SKILLs together where the grammar is shared; neither is a counterexample to A1 and neither blocks a Confirmed disposition. If the human ratifies Confirmed, the documentation step writes A1 → Confirmed into spec.md's Assumption Validation Log with this review as the validation event.

**A5 observations (non-binding, evidence-only, for Phase 8 closure):** Phase 4 accumulated concrete A5 evidence that pull-based temporal awareness cannot enumerate undeclared forward intentions — the completeness model can report only artefacted instances, never a "pending" roster, because the on-disk glob is the sole in-ceiling instance source. The orchestrator's "open for further instances" framing is the honest expression of this constraint. Whether pull-based awareness is *sufficient* for real use is Phase 8's pinned-date gap-recovery scenario to decide; no A5 disposition is recommended here.

### Coordination-Note Sweep Disposition

`rg -n 'COORDINATION-NOTE \(open\)'` across `progress/` and `tasks/` returned **no actual open coordination notes emitted by Phase 4 tasks**. All hits are (a) template/prompt instruction text describing the marker convention (mf-4-1/mf-4-2 documentation prompts, mf-4-review human-decision and prompt), or (b) mechanism-description prose in session-012 and the mf-3-review review-fix handoff. Session-014 explicitly records "No coordination notes required"; session-013 emitted none. The mf-3-1 `measurement.md` ordinal note was already surfaced as M1 and closed in the Phase 3 review-fix. **Zero open notes carried into Phase 4; none to disposition.**

**Standing mf-2-review L1 note** (conversion-hub declares no hard gate beyond the foundation — carried as Phase-4-runner context through the Phase 3 review): **CLOSED against the runner's gate-posture prose.** The runner reads gate posture per-Consumes-entry from each dispatched definition and never invents a uniform gate (Gate Posture section `:45–:49`, Boundaries `:277`, NOT-Do `:307`). Its worked example is exact and verified against the live definition: `conversion-hub`'s two Consumes entries are both soft gates, so a session runs to completion when both are absent, contrasted with `channel-plan`'s hard `foundation-section: Audience` gate. The note's concern — that a blanket hard gate would wrongly refuse a `conversion-hub` session — is structurally impossible in the landed runner, which acts on each entry's declared posture alone. The L1 note is dispositioned closed; no re-carry into Phase 5.

---

## Recommendation: APPROVE

Phase 4's two SKILLs are sound. The A1 review trigger's substantive question — does the instance grammar prove awkward — resolves cleanly: the grammar parses byte-identically across both surfaces, all seam tests hold, and the only recorded awkwardness is correctly attributed to the A5 source layer, not the grammar. No Critical, High, or Medium findings. The four Low findings are grammar-hardening (L1, L2) and refusal-contract-consistency (L3) polish plus one cosmetic path-phrasing note (L4); L1 and L2 are worth applying before Phase 5's living-document routes assume the grammar, and they move together as a single small shared-grammar wave, but none blocks approval.

Recommended follow-through (review-fix scope, both SKILLs together where grammar is shared):
- Apply L1 (pin numeric-suffix "latest version" sort in the orchestrator to match the runner).
- Apply L2 (state a one-line instance-id vocabulary constraint in the runner's argument contract, referenced from the orchestrator's parse rule).
- Apply L3 (add the "No session artefact was written" closing to the unknown-framework stop, or lift it into the Pre-init Refusal set).
- L4 is cosmetic; apply opportunistically or leave.
- Section 3 Recommendations 1–2 are low-priority template refinements for future phases.

Human-decision gate items: ratify **A1 → Confirmed** (Appendix C), on which basis the documentation step writes the AVL row; confirm the standing L1 note is **closed** (Coordination-Note Sweep Disposition); note the A5 evidence carried to Phase 8. A5 remains correctly Pending.
