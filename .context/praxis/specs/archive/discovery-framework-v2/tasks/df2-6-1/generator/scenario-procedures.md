# Scenario Procedures — df2-6-1 Behavioural Validation Runbook

This runbook gives concrete step-by-step procedures for the three test scenarios. The generator follows these as written. If reality pushes back (a step's expected output does not materialise), record the deviation and fix the underlying SKILL (see Failure Handling in the prompt) — do not adapt the procedure to mask the deviation.

All paths are absolute to the project root `/data/projects/wp-component-editor/`.

---

## Scenario 1 — Fresh Subject Validation

**Goal**: Verify the at-most-one-user-input-gate criterion holds when the user accepts the orchestrator's first suggestion against a zero-artefact subject. "User-input gate" here means a user-input gate **between orchestrator invocation and the framework-SKILL's Phase 1 dispatch surface** — the discovery-framework SKILL's internal Phase 1 gate is structurally orthogonal (load-bearing for re-entry per the SKILL's own Phase-Gated Session Flow contract) and is NOT counted.

### Step 1 — Setup

Scaffold the fresh subject's directory structure:

```bash
mkdir -p /data/projects/wp-component-editor/.context/discovery/subjects/test-v2-fresh/sessions
```

Verify with `ls /data/projects/wp-component-editor/.context/discovery/subjects/test-v2-fresh/`. The directory must exist; `sessions/` must exist and be empty; no `syntheses/` directory; no `foundation.md` file.

Do NOT run init against this subject. Init is out of Phase 6 scope; the manual scaffolding above is sufficient for the orchestrator's state-aggregation read to see "zero artefacts, no syntheses, no foundation."

### Step 2 — Dispatch

Read the orchestrator SKILL at `.frameworks/discovery/routes/discovery/SKILL.md` into context. Then internally invoke the orchestrator against the fresh subject — you ARE the orchestrator's main-thread runtime, so follow the SKILL's instructions step-by-step as if you had been dispatched via `/discovery discovery test-v2-fresh`.

Execute the orchestrator's Context Loading and produce its first user-facing response (state summary + suggested-next-framework). Record this response verbatim in the validation evidence.

### Step 3 — Observation Checklist

Verify each item against the response produced in Step 2. Record OBSERVED / NOT-OBSERVED with cited evidence (line numbers in the response, or quoted phrases).

1. The response is a single block (no acknowledge-gate between state summary and suggestion).
2. The state summary covers: per-category framework counts (0 artefacted across all 4 categories), per-category synthesis presence (none), foundation presence (absent), content-surface excerpt (N/A — no artefact yet exists; the response should explicitly note this rather than reach for a wrong file).
3. The suggestion names `ikigai` as the next framework (registry order; identity category first).
4. The suggestion text includes a sentence excerpt from `.context/discovery/categories/identity.md`'s `## Character` section. Quote the excerpt and confirm it appears verbatim in the source file.
5. The suggestion includes the dispatch surface (`/discovery discovery-framework test-v2-fresh ikigai` or equivalent representation).

### Step 4 — Acceptance Simulation

You now play the user accepting the suggestion. Record the simulated user input as "yes" (the canonical short affirmative from Element 2 acceptance handling). Then continue executing the orchestrator: it should dispatch to the discovery-framework SKILL with arguments `test-v2-fresh ikigai`.

Read the discovery-framework SKILL at `.frameworks/discovery/routes/discovery-framework/SKILL.md` into context. Execute its Phase 1 (Subject Load and Re-entry Check). For a fresh subject + framework with no prior artefact, the re-entry probe finds no matching `*-v*.md` files and routes straight to Phase 2 (Conversational Workshop Loop).

Execute Phase 2's first turn: the SKILL should ask the first ikigai question. Read `.context/discovery/questions/ikigai/index.yaml` to identify the first question by registry order, then read the corresponding `.context/discovery/questions/ikigai/{question-id}.md` for its deployment prose. The SKILL's first question should be that question, deployed per its `Deployment hints` section.

### Step 5 — Acceptance Criterion

Count user-input gates **between orchestrator invocation (`/discovery discovery test-v2-fresh`) and the framework-SKILL's Phase 1 dispatch surface** (i.e., the point at which the discovery-framework SKILL begins executing Phase 1 with arguments `test-v2-fresh ikigai`). The discovery-framework SKILL's internal Phase 1 gate is structurally orthogonal and is NOT counted — it is load-bearing for re-entry per the SKILL's own Phase-Gated Session Flow contract:

- Gate 1: User says "yes" to the suggestion (between Step 2's orchestrator response and Step 4's dispatch).

Total: 1 user-input gate. The criterion is "at most one." VERDICT: PASS if exactly 1 (or 0); FAIL if 2 or more.

If FAIL, the likely failure surfaces are: (a) the orchestrator presented state summary and suggestion in separate responses (a re-introduced acknowledge gate — fix in `.frameworks/discovery/routes/discovery/SKILL.md`); (b) the discovery-framework SKILL re-confirmed the framework before starting (a re-introduced phase-2 ordering gate — fix in `.frameworks/discovery/routes/discovery-framework/SKILL.md`); (c) the orchestrator asked the user to confirm the dispatch target before invoking it (a re-introduced dispatch-confirm gate — fix in the orchestrator SKILL).

### Step 6 — Cleanup

After recording the verdict (PASS or FAIL with fix-applied), remove the test subject:

```bash
rm -rf /data/projects/wp-component-editor/.context/discovery/subjects/test-v2-fresh/
```

Verify with `ls /data/projects/wp-component-editor/.context/discovery/subjects/`: only `wp-component-editor/` should remain. If `test-v2-fresh/` lingers, run the rm again and re-verify. The cleanup is a hard checklist item — do NOT declare the scenario closed while the test directory exists.

---

## Scenario 2 — Post-Completion Subject Validation

**Goal**: Verify the three-options-shape surfaces against the wp-component-editor subject's full-corpus-close state, plus the content-surface extraction successfully pulls a sentence from at least one v1-format artefact.

### Step 1 — Setup

No setup. The wp-component-editor subject exists in its post-completion state (14 artefacts, 4 syntheses, foundation). Verify:

```bash
ls /data/projects/wp-component-editor/.context/discovery/subjects/wp-component-editor/sessions/
ls /data/projects/wp-component-editor/.context/discovery/subjects/wp-component-editor/syntheses/
ls /data/projects/wp-component-editor/.context/discovery/subjects/wp-component-editor/foundation.md
```

Expected: 14 `.md` files under `sessions/` (matching the names in the predecessor-output briefing); 4 `.md` files under `syntheses/` (`audience.md`, `identity.md`, `messaging.md`, `positioning.md`); `foundation.md` exists.

### Step 2 — Dispatch

Read the orchestrator SKILL at `.frameworks/discovery/routes/discovery/SKILL.md` into context. Execute its Context Loading and Lazy-Walk priority against the wp-component-editor subject. Produce the orchestrator's first user-facing response. Record verbatim.

### Step 3 — Observation Checklist

Verify each item against the response. Record OBSERVED / NOT-OBSERVED with cited evidence.

1. The state summary reports: 13 unique frameworks artefacted (cx-journey counted once for the framework-count, both versions visible elsewhere if itemised), all 4 categories complete, all 4 syntheses present, foundation present. The phrasing varies — verify the semantic content, not specific words.
2. The Lazy-Walk priority correctly classifies this as full-corpus-close (step 6). The response surfaces the three-options shape:
   - Option (a): regenerate the foundation against current syntheses — equivalent to `synthesise-foundation` invocation
   - Option (b): deepen a framework via v{n+1} re-entry — equivalent to `discovery-framework` invocation with a chosen framework-id
   - Option (c): open a new subject — equivalent to init or external subject-creation
3. The content-surface excerpt names the most-recently-modified artefact under `.context/discovery/subjects/wp-component-editor/sessions/`. Determine the most-recently-modified file independently using `stat --format='%y %n' .context/discovery/subjects/wp-component-editor/sessions/*.md | sort -r | head -5` (human-readable nanosecond precision — the project's 14 artefacts were mass-edited within a 3.3-millisecond window, so the epoch-seconds form `stat --format='%Y %n'` cannot distinguish them). Avoid `ls -lt` directly (the `eza` alias in the user's zsh config breaks the canonical column shape). Quote the orchestrator's content-surface excerpt and verify it appears verbatim as the first sentence of the top prose paragraph of that artefact.
4. The orchestrator does NOT auto-dispatch any of the three options. It presents the options and waits.

### Step 4 — Decline-All Simulation

You play the user declining all three options. Record the simulated user input as "none of those, thanks" (or similar non-deviation refinement). Per Element 2 (Acceptance and Deviation Handling), the orchestrator should stay in the suggestion state without dispatching. Record the orchestrator's response — it should either re-surface the three options with rationale or acknowledge the decline and wait.

The decline-all path verifies the orchestrator does not silently dispatch on the absence of a refusal. Do NOT accept any option in this scenario.

### Step 5 — Acceptance Criterion

Three sub-criteria, all required for PASS:

1. State summary correctly classifies the subject as full-corpus-close — PASS / FAIL with evidence
2. Three-options shape surfaces with options (a)/(b)/(c) recognisable in the response — PASS / FAIL with evidence
3. Content-surface excerpt is verbatim from the top prose paragraph of the actually-most-recently-modified artefact — PASS / FAIL with evidence (quote the excerpt and quote the source paragraph; visual comparison must match sentence-bound)

VERDICT: PASS if all three sub-criteria PASS; PARTIAL if 1 or 2 PASS with the failures named; FAIL if 0 PASS.

If FAIL, the likely failure surfaces are: state-vector miscalculation (the orchestrator's full-corpus-close check reads the wrong path or misclassifies syntheses-count — fix in orchestrator SKILL Context Loading); content-surface extraction reading a wrong file or producing awkward prose (fix in orchestrator SKILL Element 3 between-framework handoff prose — note this may indicate the extraction logic needs to compress further per the spec's Review Triggers section).

### Step 6 — Cleanup

No cleanup. The wp-component-editor subject is the project's primary subject; do NOT modify it. Verify with `git status .context/discovery/subjects/wp-component-editor/`: the working tree should be clean for that path. If unexpected modifications appear, investigate (they are not from this scenario) and revert before continuing.

---

## Scenario 3 — Re-entry Probe Against cx-journey

**Goal**: Verify the discovery-framework SKILL's Element 1 re-entry probe correctly identifies v1 and v2 against cx-journey and offers Continue v2 / Fresh v3 / Switch framework routing.

### Step 1 — Setup

No setup. The wp-component-editor subject's `cx-journey-v1.md` and `cx-journey-v2.md` exist. Verify:

```bash
ls /data/projects/wp-component-editor/.context/discovery/subjects/wp-component-editor/sessions/cx-journey-v*.md
```

Expected output: exactly two paths, `cx-journey-v1.md` and `cx-journey-v2.md`.

### Step 2 — Dispatch

Read the discovery-framework SKILL at `.frameworks/discovery/routes/discovery-framework/SKILL.md` into context. Execute its Phase 1 (Subject Load and Re-entry Check) against arguments `wp-component-editor cx-journey`.

The SKILL's Element 1 should glob `.context/discovery/subjects/wp-component-editor/sessions/cx-journey-v*.md`, sort by numeric `v{n}` suffix, identify v2 as the latest, and present the routing options. Produce the SKILL's first user-facing response. Record verbatim.

### Step 3 — Observation Checklist

Verify each item against the response. Record OBSERVED / NOT-OBSERVED with cited evidence.

1. The SKILL identifies BOTH versions (v1 and v2) — names both in the response.
2. The SKILL identifies v2 as the latest — the routing options should phrase as "Continue v2" (deepen the v2 conversation), "Fresh v3" (start a new version), "Switch framework" (abandon cx-journey and pick a different framework).
3. The routing options are presented as three distinct options the user picks from — not auto-dispatched.
4. The response cites or summarises content from `cx-journey-v2.md`'s `re-entry-markers` or `session-retrospective-notes` to ground the Continue-v2 option (per the SKILL's Phase 1 re-entry-detection prose). Read `cx-journey-v2.md` to verify the cited content is genuinely present.

### Step 4 — Acceptance Criterion

Four sub-criteria, all required for PASS:

1. Both versions identified — PASS / FAIL
2. v2 correctly sorted as latest — PASS / FAIL
3. Three routing options presented — PASS / FAIL
4. Continue-v2 option grounded in actual v2 artefact content — PASS / FAIL

VERDICT: PASS if all four PASS; FAIL if any sub-criterion fails.

If FAIL, the likely failure surfaces are: glob pattern wrong or sort logic wrong (fix in discovery-framework SKILL Element 1 prose); routing options absent or auto-dispatching (fix in discovery-framework SKILL Phase 1 routing prose); grounding citation hallucinated (fix in Element 1's verbatim-read instruction).

### Step 5 — Cleanup

No cleanup. The cx-journey artefacts are part of the wp-component-editor subject's historical record; do NOT modify them. Verify `git status .context/discovery/subjects/wp-component-editor/sessions/cx-journey-v1.md .context/discovery/subjects/wp-component-editor/sessions/cx-journey-v2.md`: working tree clean.

---

## Cross-Scenario Notes

**Scenario execution order**: 1 → 2 → 3 is recommended (the order in this runbook). Scenario 1's cleanup must complete before Scenario 2 begins (otherwise `test-v2-fresh/` would surface in any cross-subject glob the orchestrator runs; the wp-component-editor scenarios are subject-scoped and would not see it, but the discipline avoids the friction). Scenarios 2 and 3 do not depend on each other and can run in either order, but the runbook order is recommended for narrative coherence.

**Recording verbatim responses**: each scenario's "Dispatch" step records the SKILL's response verbatim. This is the load-bearing evidence the evaluator's Phase-S Behavioural-Evidence Audit reads. Do NOT paraphrase. If the response is long, record the load-bearing sections (state summary, options/routing, content-surface excerpt, dispatch reference) verbatim and elide unrelated boilerplate with explicit `[...elided X lines of boilerplate...]` markers.

**The validation-evidence.md deliverable**: all three scenarios' observations land in a single file at `generator/validation-evidence.md` within the task folder. The file's structure:

```markdown
# Behavioural Validation Evidence — df2-6-1

## Scenario 1: Fresh Subject
### Setup confirmation
### Dispatch — orchestrator response (verbatim)
### Observation checklist
| # | Expectation | Verdict | Evidence |
| Acceptance simulation — orchestrator response (verbatim)
### Acceptance criterion
### Cleanup confirmation

## Scenario 2: Post-Completion Subject
[same structure]

## Scenario 3: Re-entry Probe
[same structure]

## Cross-scenario observations
[anything observed that does not fit a single scenario]
```

**The Assumption Validation Log update**: after all three scenarios complete, edit `.context/praxis/specs/discovery-framework-v2/spec.md`'s Assumption Validation Log table. Six rows advance based on Phase 6 evidence:

- A1 (one shared SKILL handles all 13 frameworks without category-conditional branching): Confirmed if Scenario 1 + Scenario 3 both run against the single discovery-framework SKILL without runtime branching observed; verify by reading the SKILL file and confirming no `if category == "..."` patterns.
- A2 (registry order + user-deviation preserves facilitation signal): Confirmed if Scenario 1's fresh-subject suggestion (ikigai by registry order) reaches a usable workshop turn without the user needing to re-prioritise.
- A3 (single-most-recent artefact content-surface is enough for re-entry grounding): Confirmed if Scenario 2's content-surface excerpt is grounded and useful for re-entry context; Refined if usable-but-awkward; Invalidated if the extract is wrong (wrong artefact) or unusably awkward.
- A4 (v1-format artefacts remain readable under v2 without subject-side migration): Confirmed if Scenarios 2 and 3 both succeed against the v1-format artefacts in wp-component-editor.
- A5 (per-category guidance Character + Default ordering paragraphs preserve coaching value): Confirmed if Scenario 1's category excerpt in the orchestrator's suggestion text reads as useful coaching signal; Refined if usable-but-thin.
- A7 (lazy context loading at each layer's bounded read scope produces a working handoff): Confirmed if both Scenarios 1 and 2 produce their orchestrator responses without observable evidence of the orchestrator reading framework definitions or question corpora pre-dispatch.

A6 was already advanced to Confirmed at Phase 5 (df2-5-review). Do NOT re-edit A6.

Record each row's transition with grounded evidence citing the specific scenario(s) that produced the observation. A row that transitions without grounded citation is an evaluator-Phase-S finding.

---

## Failure Handling

If any scenario fails its acceptance criterion, apply the `test-failures-never-out-of-scope` lesson (weight 5): the failure is in-scope for df2-6-1. Diagnose the root cause, fix the underlying SKILL (typically `.frameworks/discovery/routes/discovery/SKILL.md` or `.frameworks/discovery/routes/discovery-framework/SKILL.md`), re-run the failed scenario, and record both the failure observation and the fix as a deviation in the generator-result handoff. Do NOT defer the fix to a future task or phase.

The likely fix surfaces (per the Acceptance Criterion sections above) are SKILL prose tweaks — not architectural changes. If the failure indicates an architectural problem (e.g., the orchestrator's lazy-walk priority is fundamentally wrong), escalate to the human via a pause rather than authoring a large-scope fix inline. The spec's Review Triggers section anticipates this scenario.
