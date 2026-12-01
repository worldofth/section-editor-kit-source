# Documentation Session — mf-2-1 (Phase 2: Categories 1–2 definitions & corpora)

**Session number:** 7  
**Timestamp:** 2026-07-20T14:30:00Z  
**Task:** mf-2-1  
**Type:** standard  
**Status:** passed

## Summary

Task mf-2-1 (Nine framework definitions — situation-objectives (5) + strategy (4)) completed successfully. The generator authored all nine framework definition files at `.frameworks/marketing/templates/frameworks/`, each file following the File 2 schema from mf-1-3's init SKILL exactly. The evaluator verified the nine-file inventory, the five-section spine per file, the Consumes citation shapes and paths, and the three spec-anchored role anchors (`market-landscape-scan` = workshop 1b live-web-research required, `capacity-envelope` = workshop 1d `cycle.yaml` capacity-block writer, `kpi-definition` = workshop 1e `kpis.yaml` writer). All nine proposed registry ids were kept (no id renames); the pre-identified deviation site for registry-id finalisation authority was not triggered.

The evaluator passed all phases: Structural (nine-file set, no backport needed), Pattern-Parity (five-section spine, Consumes citation shape, donor-file density parity), Portability Grep (zero project-specific strings), Source-Citation Spot-Check (all Consumes paths verified real), Two-Pass Acceptance Audit (handoff substantiveness + independent re-verification), and Qualitative Review (capacity-adversary content exact, referral-first counsel present in correct location with exact spec figures, role anchors realised, conversion-hub framing non-definitional, RACE 4-stage correct, terminology boundaries respected, schema parity on cycle.yaml keys, coherence with category files confirmed).

Verdict: **passed** on iteration 1.

## Registry-Sync Outcome

The prompt designated registry-id finalisation authority to the generator with a pre-identified deviation site (File 1 of `.frameworks/marketing/routes/init/SKILL.md` and any corresponding backport renames to the framework files). All nine proposed ids (`audience-positioning-inputs`, `market-landscape-scan`, `objective-setting`, `capacity-envelope`, `kpi-definition`, `positioning`, `conversion-hub`, `race-structuring`, `tactical-mandate`) were kept as authored — no id renames occurred. Consequently, no File 1 backport was required or executed. The registry-sync contract is complete: registry and framework files remain byte-identical to their File 1 state, per-id anchored `rg -F` verification confirms 18/18 pairs (9 ids, 9 file pointers), zero misses.

**Pre-identified deviation site disposition:** NOT TRIGGERED. The generator exercised its authority to keep all nine ids; no backport was needed.

## Definitions Authored

**Situation & Objectives category** (5 files):
- `audience-positioning-inputs.md` — the consumption-heavy workshop (10 Consumes entries: 5 hard, 5 soft; foundation-section/discovery-session/brand-artefact mix)
- `market-landscape-scan.md` — live-web-research required (1 hard Consumes entry; Facilitator notes explicitly name the required facilitation move)
- `objective-setting.md` — input-based cycle-one default + assumption tagging (1 hard Consumes entry; carries the `first-quarterly` revisit marker and assumption-surfacing discipline)
- `capacity-envelope.md` — capacity-adversary posture (1 hard Consumes entry; full capacity-adversary doctrine with per-activity cost table, below-viability push-back, envelope arithmetic rule)
- `kpi-definition.md` — writes `kpis.yaml` (1 hard Consumes entry; states the referenced-never-redefined discipline explicit and references the schema without restating it)

**Strategy category** (4 files):
- `positioning.md` — workshop 2a (2 hard Consumes entries from foundation)
- `conversion-hub.md` — workshop 2b (2 soft Consumes entries; Purpose carries the workshop-framing "session works through" language, Facilitator notes explicitly disclaim the definitional framing per mf-1-review's phase-finding L2)
- `race-structuring.md` — workshop 2c (1 hard Consumes entry; fixes 4-stage RACE vocabulary, explicitly states the Plan-stage-dissolution lens under SOSTAC-outer)
- `tactical-mandate.md` — workshop 2d (2 Consumes entries: 1 hard, 1 soft; carries the referral-first counsel in full)

All nine files carry the five-section spine (`## Purpose`, `## Coverage map`, `## Facilitator notes`, `## Consumes`, `## Primary sources`) in fixed order with zero extra top-level sections. H1 headings are framework-specific and class-appropriate.

## Referral-First Placement Outcome

The task prompt (Step 1.5) designated the referral-first counsel placement choice to the generator: either `objective-setting.md` (Facilitator notes) or `tactical-mandate.md` (Facilitator notes). The generator chose `tactical-mandate.md`, reasoning that referral/partnership systematisation is fundamentally a tactical-priority decision — what the mandate tells the three Tactics categories to prioritise — rather than a methodological choice. The placement is recorded in the exact required form:

**Named key in tactical-mandate.md:** `Referral-first placement: tactical-mandate.md — Facilitator notes` (embedded verbatim in Facilitator notes section for mechanical parsing by mf-2-2).

The referral-first counsel in tactical-mandate.md's Facilitator notes carries the spec's evidence bullets exactly: ~75–84% top client source, ~70% unsystematised, highest-converting/fastest-payback, referral/partnership systematisation as presumptive cycle-one priority. The evaluator confirmed this placement against spec.md lines 20 and 119 and confirmed no other Category 1–2 file states these figures as counsel.

**Placement rationale recording:** Documented in the generator's Deviations section (not a deviation to the plan, but a placement choice within authoring scope). The choice materialises in mf-2-2's question-corpus task: mf-2-2 must tag questions with `lens:` ids drawn from the coverage maps authored here. The referral-first counsel placement in tactical-mandate.md Facilitator notes informs which tactical-mandate question(s) carry the referral-partnership-priority lens. Recorded for mf-2-2's mechanical parsing.

## Three Spec-Anchored Role Anchors

Per the task prompt's explicit Content Requirements, three framework definitions anchor to specific workshops that produce cycle-state output:

1. **`market-landscape-scan.md`** (Workshop 1b, Facilitator notes) — states live web research is a **REQUIRED** facilitation move ("the only workshop… where it is required"). This is the unique anchored role: mf-2-2's question corpus for this workshop must assume web research is happening. Verified unique: no other of the nine Category 1–2 files claims this requirement.

2. **`capacity-envelope.md`** (Workshop 1d, Facilitator notes) — states the workshop writes into `cycle.yaml`'s `capacity` block with key names `hours-per-week` and `budget-per-month` (byte-matched to spec.md line 163's schema declaration). The Facilitator notes carry the full capacity-adversary doctrine without restating the `cycle.yaml` schema. This anchors the workshop's output shape.

3. **`kpi-definition.md`** (Workshop 1e, Facilitator notes) — states the workshop writes `kpis.yaml` once per cycle with stable ids referenced-never-redefined downstream. References the canonical schema in the init SKILL without restating it. This anchors the id-definition-and-reference discipline. Verified: `kpi-definition.md` deliberately does not quote literal `kpis.yaml` key names (per its stated discipline), maintaining discipline coherence.

All three role anchors are realised in full with their required content per the task prompt's specifications. No missing anchors.

## Consumes Verification

Every `foundation-section:` H2 title used across the nine files was verified against live `.context/discovery/subjects/wp-component-editor/foundation.md` (8-section inventory: Brand purpose, Positioning statement, Audience, Core message, Brand narrative, The three words, Next steps, Provenance). Every `discovery-session:` filename cited (`ideal-client-v1.md`, `jobs-to-be-done-v1.md`, `empathy-map-v1.md`, `cx-journey-v1.md`, `cx-journey-v2.md`) was verified present in `.context/discovery/subjects/wp-component-editor/sessions/`. Every `brand-artefact:` cited (`messaging-hierarchy-v1.md`, `voice.yaml`'s `marketing:` tone-by-context entry) was verified present. No invented artefacts. No out-of-scope consumption paths cited (Requirement 9 constraint: only the five audience-layer sessions are sanctioned consumption paths; the generator did not cite other discovery sessions even though they exist on disk).

The Consumes citation shape uses short labels (`foundation-section: Audience`, not a full filesystem path), matching the File 2 schema's literal Consumes bullet shape and the mf-1-3 predecessor's provenance-citations example verbatim.

## Downstream Coordination Note for mf-2-2

mf-2-2 (Nine question corpora for Categories 1–2) must tag every question in each corpus with a `lens:` id drawn from the coverage maps authored here. The generator provided the full lens inventory (9 frameworks × 4–5 lenses per framework, 44 lenses total):

- `audience-positioning-inputs`: `audience-tiers`, `positioning-anchor`, `message-carryover`, `voice-fit-check`, `unresolved-tensions`
- `market-landscape-scan`: `competitor-landscape`, `market-conditions`, `channel-viability`, `opportunity-gaps`, `pricing-and-framing-signals`
- `objective-setting`: `current-baseline`, `input-vs-outcome-framing`, `assumption-surfacing`, `objective-to-race-mapping`, `capacity-sanity-check`
- `capacity-envelope`: `time-inventory`, `activity-costing`, `sustainable-floor`, `budget-ceiling`, `envelope-arithmetic-pushback`
- `kpi-definition`: `objective-to-kpi-mapping`, `race-stage-tagging`, `kpi-type-classification`, `baseline-and-target`, `source-of-truth`
- `positioning`: `differentiation-check`, `audience-fit`, `category-framing`, `emphasis-selection`, `consistency-guard`
- `conversion-hub`: `destination-mapping`, `segment-to-action`, `reach-act-to-hub-flow`, `convert-engage-mechanics`, `friction-audit`
- `race-structuring`: `stage-vocabulary-fix`, `primary-secondary-tagging`, `plan-stage-dissolution`, `stage-balance-check`
- `tactical-mandate`: `mandate-synthesis`, `channel-content-campaign-steer`, `referral-partnership-priority`, `capacity-alignment-check`, `non-goals`

The `referral-partnership-priority` lens in `tactical-mandate` is the annotation point for the referral-first counsel — mf-2-2 must ensure questions tagged with this lens surface the referral/partnership-systematisation evidence and decision framework. Recorded for mechanical parsing.

## Assumption Validation Log (AVL) Disposition

Spec.md carries seven assumptions (A1–A7), all marked Pending. mf-2-1 authors static definition content (framework prose, coverage-map lists, Consumes bullets, Facilitator notes). No assumption is exercised or closed by definition authoring:

- **A1** (`--` instance grammar) — Deferred to Phase 4 review (instance grammar tested in orchestrator completeness model)
- **A2** (17 workshop count) — Deferred to Phase 3 review (post-Phase-3 trigger: re-check 17-count and category boundaries before machinery is built)
- **A3–A7** (corpus mechanics, cycle discipline, hard/soft gates, commitment noise, temporal awareness, granularity, consumption posture) — Deferred to Phase 4–8 behavioural validation and SEK's first real cycle

No AVL edits required. `git diff -- .context/praxis/specs/marketing-framework/spec.md` shows zero changes to spec.md's Assumption Validation Log rows. All seven rows remain correctly Pending.

**Disposition:** "mf-2-1 is definition authoring (static content). No assumption is exercised or validated by prose authoring; all seven rows reviewed and correctly deferred to their named trigger phases (A1→Phase 4, A2→Phase 3, A3–A7→Phase 8 behavioural validation)."

## Lessons Applied

**`cross-category-schema-parity-via-predecessor-read` (weight 4)** — Applied. Before drafting, read the immediate predecessor task's full output (mf-1-3's generator-result) plus the live `.frameworks/marketing/routes/init/SKILL.md` (File 2 framework-detail schema and File 1 registry). Cross-checked all nine authored files against File 2's exact five-section order, section names, and Consumes citation shape (short-label form: `foundation-section: {H2 title}` not a filesystem path). Additionally read the sibling-framework donor (`.frameworks/brand/templates/frameworks/voice-system.md`) for prose density and coverage-map granularity guidance — the nine files' 589–837 word range (±32% of the donor's 635) and 4–5 lens counts matched the donor's parity bounds exactly.

**`spec-assumption-verification` (weight 3)** — Applied. Verified all upstream artefacts exist before citing them. Ran live greps against the discovery foundation (8 H2 titles confirmed), discovery sessions directory (five audience-layer sessions confirmed as the only sanctioned consumption paths per Requirement 9), and brand system files (`voice.yaml` `marketing:` entry and `messaging-hierarchy-v1.md` confirmed present). Did not cite any out-of-scope discovery sessions even though other files exist on disk (`dunford-positioning-v1.md`, `golden-circle-v1.md` deliberately not cited). Every Consumes entry is backed by a live path verification performed before citation.

**`two-pass-acceptance-audit` (weight 3)** — Applied via substantive Acceptance Reasoning section in the generator's handoff: maps the 9-file inventory, five-section spine, per-file Consumes gate postures, registry-sync statement (with live per-id `rg -F` re-run), three role anchors, and referral-first placement. Each claim is paired with the exact grep or read that verifies it, enabling the evaluator's Phase A to replay every check named rather than re-deriving. The two-pass discipline is materialized: Pass 1 verified the generator's substantiveness; Pass 2 independently re-verified every claim against the live files, with exact count matches and no discrepancies found.

## Validation

**Structural (no code changes)** — No npm/PHP gates per the plan's uniform Evaluator Selection decision. Evaluator re-ran all verification greps:

- Nine-file inventory: **confirmed** (exact set matches expected, all in `.frameworks/marketing/templates/frameworks/`)
- Five-section spine per file: **confirmed** (`rg -c '^## '` returns 5 for every file, `rg -n '^## '` confirms `Purpose, Coverage map, Facilitator notes, Consumes, Primary sources` order, no extras)
- Per-file Consumes gate postures: **confirmed** (audience-positioning-inputs 10/5-hard/5-soft, market-landscape-scan 1/1-hard, objective-setting 1/1-hard, capacity-envelope 1/1-hard, kpi-definition 1/1-hard, positioning 2/2-hard, conversion-hub 2/2-soft, race-structuring 1/1-hard, tactical-mandate 2/1-hard-1-soft)
- Registry sync: **confirmed** (18/18 byte-matched id/file pairs; per-id `rg -F` anchored form; no misses)
- Three role anchors: **confirmed** (each Facilitator notes section carries the exact required claim; no other file claims these roles)
- Referral-first placement: **confirmed** (tactical-mandate.md carries the counsel with exact spec figures; no other file carries this content)
- Portability sweep: **0 hits** (no project-specific strings found in nine framework files)
- Primary-sources attribution: **verified** (five spot-checked citations correct: PR Smith/SOSTAC, Dave Chaffey/RACE, Chaffey & Smith/co-authored book, April Dunford/Obviously Awesome, Al Ries & Jack Trout/Positioning; no generic-attribution patterns found)

All verifications pass.

## Next Action

**mf-2-2** (Nine question corpora for Categories 1–2) is unblocked and the natural next task. It depends on this task's completion and uses the coverage-map lens inventory and referral-first placement metadata documented here.

---
