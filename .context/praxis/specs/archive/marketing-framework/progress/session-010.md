## Session 10 - 2026-07-21T00:00:00Z DEVIATION SESSION

### Task: mf-3-1 - Eight framework definitions — channel-plan + campaign-plan (repeatable), content-system (4), measurement (2) with RACE tagging rules
**Status**: passed
**Complexity**: 2hr (no change from estimate)

### What was done

- Authored eight Category 3–6 framework definition files at `.frameworks/marketing/templates/frameworks/` completing the 17-definition registry started by mf-2-1: `channel-plan.md` (1, repeatable), `pillar-cluster-architecture.md`, `repurposing-engine.md`, `production-workflow.md`, `editorial-calendar.md` (Content System, 4 total), `campaign-plan.md` (1, repeatable), `measurement-setup.md`, `reporting-rhythm.md` (Measurement, 2 total).
- Each file authored to the File 2 schema (H1 framework name, then `## Purpose`, `## Coverage map`, `## Facilitator notes`, `## Consumes`, `## Primary sources` in fixed order), matching mf-2-1's nine sibling files structurally and in register.
- All eight proposed ids from the registry kept as authored—no id renames required, so no registry backport to `.frameworks/marketing/routes/init/SKILL.md` was needed.
- Two spec-anchored repeatable frameworks (`channel-plan`, `campaign-plan`) carry instance-parameterisation framing (`--{instance-id}`, shared corpus, instance-neutral lenses) in both Purpose and Facilitator notes.
- Eight definitions passed generator Phase S/P/Po/C/A/Q and evaluator Phase A checks; passed two iterations—iteration 1 generated eight files, iteration 1 evaluator flagged four findings, iteration 2 applied targeted fixes (one gate-posture schema correction, one lens-count fold, one explicit filename citation, one coordination note escalation out-of-scope).

### Deviations from Plan

**Expected approach:**
Generator would author eight Category 3–6 framework definitions with planner-deferred judgment authority on two fronts: registry-id finalisation (rename if the delivered id doesn't match the anticipated content shape) and Consumes-distribution judgment calls (channel-plan borrowing discovery artefacts, measurement-setup's reference-never-redefine posture, etc.).

**Reality required:**
The generator exercised the planner-anticipated registry-id finalisation authority (pre-identified deviation site in prompt MAINTENANCE NOTE). All eight proposed ids (`channel-plan`, `pillar-cluster-architecture`, `repurposing-engine`, `production-workflow`, `editorial-calendar`, `campaign-plan`, `measurement-setup`, `reporting-rhythm`) were kept as authored rather than renamed. No id-rename cycle occurred, therefore no File 1 registry backport was required. Confirmed via per-id `rg -F` verification: all 16 byte-paired matches (8 ids + 8 file pointers in `.frameworks/marketing/routes/init/SKILL.md`) verified by grep.

The Consumes-distribution judgment call across the four Content System siblings was exercised as in-task authoring scope (not a deviation): `pillar-cluster-architecture.md` and `editorial-calendar.md` each cite `messaging-hierarchy-v1.md` alone based on genuine relevance; `repurposing-engine.md` cites the same for derivative proof-point integrity; `production-workflow.md` cites `foundation-section: Brand purpose` instead because operational register determines workflow overhead, the same rationale `capacity-envelope.md` already uses for the identical section. Every citation was verified against the live subject tree before finalising.

Iteration 1 evaluator returned four findings; iteration 2 applied three targeted in-scope fixes (Finding 1: `measurement-setup.md` gate posture `soft gate` → `hard gate`; Finding 3: `channel-plan.md` Coverage map lens count 6 → 5 by folding `audience-presence` into `channel-fit`; Finding 4: `campaign-plan.md` explicit `cycle.yaml`/`capacity-envelope.md` reference added to match `channel-plan.md`). Finding 2 (`measurement.md` category file ordinal contradiction) was correctly deferred as a coordination note because the file sits outside mf-3-1's edit boundaries (Boundaries section forbids edits to category guidance files).

**Why the deviation:**
The pre-identified deviation site (registry-id finalisation authority) is part of the planner's anticipated delegation. The prompt explicitly names this as "a pre-identified deviation site with a same-task backport contract" — the prompt authorises the generator to exercise this authority and mandates that any id rename be recorded at both task and meta level. No renames occurred, making this the normal path through that authority site (kept all ids rather than renamed any); the site is tracked regardless of outcome per the documentation prompt's instruction to record the pre-identified site's disposition.

The Consumes judgment calls are recorded in the generator handoff as content choices within in-task authoring scope, not as deviations from plan.

**What assumption was wrong:**
None. The planner correctly anticipated the registry-id finalisation authority and delegated it. The generator correctly exercised it by reading mf-2-1's precedent, verifying all eight ids against live content shape, and keeping all eight because each read as a clear, specific noun phrase with no id/content mismatch.

**What this teaches us:**
The pre-identified deviation site machinery (planner-anticipated authority with backport contract) works as designed. Marking a site "pre-identified" and asking the documentation step to record its outcome regardless of whether it moves (vs whether it isn't triggered) surfaces the difference between "site was exercised and moved" (genuine deviation requiring count) vs "site was considered and not triggered" (no runtime scope change). This task went the "not triggered" path (all ids kept, no renames, no backport). The generator's acceptance reasoning proved the real strength of the machinery — verifying every id, every citation, every rule via grep and live subject-tree reads before finalising made the scope boundary explicit, even though no deviation crossed it.

**Impact on remaining tasks:**
- mf-3-2 (question corpus authoring) consumes the lens inventory from the generator handoff. Iteration 2's Finding 3 (lens fold) made the generator-result-1.md lens inventory stale for `channel-plan` (6 lenses → 5). Generator-result-2.md Acceptance Reasoning (line 55) surfaces this and notes the corrected 5-lens list explicitly. No downstream drift occurred because mf-3-2 has not yet run (no session recorded past mf-2-review in the progress index).
- mf-3-review (Phase 3 review task) is unaffected; no plan changes are required. The 17-definition set is complete and structurally sound.

### Disposition Shifts

**Reinforced patterns:**
- Cross-category schema parity discipline (mf-2-1's nine plus mf-3-1's eight = 17 definitions, all at H1 + five fixed H2 sections, matching the File 2 schema byte-for-byte across the full 17-file set).
- Consumes gate posture convention (hard gate on discovery foundation unconditionally; soft gate on brand artefacts — confirmed registry-wide by Finding 1 verification: all 17 files now read `hard gate` for every `foundation-section:` entry, zero exceptions).
- Registry discipline (all eight proposed ids kept; repeatable flags on exactly two entries: `channel-plan` and `campaign-plan`, per spec-anchored constraint).
- Spec assumption verification in real time (every Consumes citation verified against live subject tree before writing; upstream files verified to exist and carry expected sections).

**Challenged patterns:**
None. The iteration cycle (generator → evaluator → generator fix → evaluator pass) confirmed the two-pass acceptance-audit discipline works as designed. Four findings were structural (gate-posture schema violation, lens-count parity, filename citation parity, ordinal drift in an upstream category file) rather than content defects. Each fix was surgical and did not require design rethinking.

**New patterns emerged:**
- Pre-identified deviation sites can have two outcomes: "triggered and moved" (genuine scope change, count it) vs "anticipated but not triggered" (no scope change, track it for audit trail). This task exemplified the second case. Recording both paths in the documentation output ensures clarity when reviewing what actually happened against what was planned.

### Validations

- Type-check: not-applicable (markdown/YAML deliverable, no code)
- Lint: not-applicable (deliverable is framework definitions, not code)
- Tests: not-applicable (framework definitions undergo structural audit and behaviour validation in Phase 8, not unit/integration tests)
- Build: not-applicable

### Assumption Validation Log Audit

mf-3-1 completes the 17-definition set (9 from mf-2-1 + 8 from this task). Evidence accumulates for two assumptions:

**A2 — 17 workshop definitions is right-sized for solo scale**

Current status: Pending (no row closes this task). Evidence accumulated: The 17-definition set is now complete and verified to split exactly per the fixed counts specified in Requirements (situation-objectives 5, strategy 4, channel-plans 1, content-system 4, campaigns 1, measurement 2). Each definition carries capacity-adversary notes and referral-first counsel in facilitator notes. The real evidence for right-sizing is whether some definitions merge under live use (brand precedent suggests ±5 is plausible range). Post-Phase-3 review trigger (mf-3-review) is named in spec Review Triggers line 194: "re-check workshop count and category boundaries against A2 before machinery is built on top." No closure at this task; review point lies downstream.

**A3 — One shared question corpus per repeatable workshop works across instances**

Current status: Pending (no row closes this task). Evidence accumulated: Two repeatable frameworks (`channel-plan`, `campaign-plan`) are now defined with instance-parameterisation framing in facilitator notes. Each states that the shared corpus spans instances — channel-specific wisdom lives in the session artefact and live web research, not in the corpus. Question-shaped corpora designed to stay evergreen where answer-shaped ones would rot. The real test is SEK's first cycle: when the first real channel-plan instances (email, LinkedIn, etc.) run against a shared corpus, that will either confirm or challenge this assumption. Spec names this as a review trigger (line 197): "When SEK's first real cycle starts: the first monthly review and first quarterly review are scheduled reality-tests for A3–A7." No closure at this task; real test lies downstream in live use.

No other rows reviewed during mf-3-1. A1 (instance grammar) requires phase 4 orchestrator implementation to validate. A4–A7 require phase 4–6 machinery to validate.

### Lessons Applied

**`cross-category-schema-parity-via-predecessor-read`** (weight 4) — Applied. Before drafting the eight definitions, read mf-2-1's generator handoff and four of its nine live definition files in full (`capacity-envelope.md`, `kpi-definition.md`, `race-structuring.md`, `tactical-mandate.md`) plus skimmed two directly-relevant siblings (`audience-positioning-inputs.md`, `conversion-hub.md`). This confirmed the exact five-section spine, the short-labelled Consumes citation shape (`foundation-section:`, `discovery-session:`, `brand-artefact:`), the "at least one Consumes entry per file" convention, and the register density/specificity. Cross-checked every one of the eight new files against this predecessor pattern before finalising. Iteration 2's Finding 3 fix required re-validating `channel-plan.md` against the sibling 4–5 lens-count band (all nine mf-2-1 siblings except one land at 5; one lands at 4; none reach 6) — confirmed the fold from 6 to 5 restored parity.

**`spec-assumption-verification`** (weight 3) — Applied both iterations. Did not assume any upstream artefact existed. Ran live verification before citing: `rg '^##? '` against `.context/discovery/subjects/wp-component-editor/foundation.md` confirmed 8 H2 titles before using `Audience`, `Core message`, `Brand purpose`, `Positioning statement` in `foundation-section:` entries; `ls .context/discovery/subjects/wp-component-editor/sessions/` confirmed `cx-journey-v1.md` exists before citing; `rg -n 'marketing'` against `.context/brand/subjects/wp-component-editor/system/voice.yaml` confirmed the `marketing:` tone-by-context entry at line 50 before citing; `ls` confirmed `messaging-hierarchy-v1.md` exists across brand sessions/syntheses before citing. Iteration 2 required no new upstream-artefact citations (all four fixes were internal consistency corrections against already-verified schema/spec rules).

**`two-pass-acceptance-audit`** (weight 3) — Applied via the Acceptance Reasoning sections in both generator-result-1.md and generator-result-2.md. Every structural claim paired with the exact grep or read that verifies it, so evaluators could replay every check named rather than re-derive them. Iteration 2's acceptance reasoning re-ran every claim that intersected the four fixes plus portability sweep and registry-sync check.

### Next action

- mf-3-2: Eight question corpora for Categories 3–6 (shared corpus per repeatable workshop). Depends on mf-3-1. Consumes the eight framework definitions and their lens inventories (corrected version: `channel-plan` 5 lenses, not 6).

---
