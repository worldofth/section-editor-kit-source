# Code Review: marketing-framework - Phase 5: Living-Document Routes

## Summary

Phase 5 authored the framework's living-document route pair — the artefact class that appends and mutates where every earlier sibling artefact is write-once. mf-5-1 delivered `.frameworks/marketing/routes/log/SKILL.md` (a sub-two-minute, no-gate conversational append to month-file logs, four refusal branches, a closed-month guard, one narrow commit per exchange). mf-5-2 delivered `.frameworks/marketing/routes/review/SKILL.md` (a tier-parameterised monthly/quarterly review with three verbatim gates, facts-only agent pre-fill, a ≤5-questions-plus-1-rating interview, shame-free gap recovery, and the quarterly `## Decisions` producer contract for Phase 6's `new-cycle`).

Both deliverables are markdown-only SKILL files. The two routes sit on opposite sides of Requirement 11's gate-sentence contract, and I verified both directions independently: the log route carries zero gate sentences and no phase structure; the review route carries exactly three gate sentences byte-identical to the runner's canonical form plus the anti-collapse preamble. All three producer-consumer seams (Appendix C) reconcile at the byte level. Schema parity against init Files 7/9/10/11/12 holds across every surface. Portability is clean on both files. Shame-free framing holds — every debt-ledger reference is in the prohibition/anti-pattern context.

One Medium finding surfaces: the log route's Philosophy and Boundaries prose asserts that the orchestrator's lazy-walk "surfaces this route as its top suggestion whenever the cadence status computes the weekly log tier as due or overdue" — a cross-SKILL claim the shipped orchestrator does not implement (its lazy-walk priority list and dispatch shapes carry no `/marketing log` step). This is the disposition of the single open coordination note carried forward from mf-5-1. It is the exact seam-drift shape this review is chartered to catch: correct within each per-task evaluator's same-context view, contradictory across the pair.

## Changes Overview

| File | Changes | Assessment |
|------|---------|------------|
| `.frameworks/marketing/routes/log/SKILL.md` | +200 (new) | PASS with one WARN (M1 cross-SKILL overclaim in Philosophy/Boundaries) |
| `.frameworks/marketing/routes/review/SKILL.md` | +252 (new) | PASS |

Commit range for the phase: `de55057d` (mf-5-1 log route) → `021adbe7` (mf-5-2 review route), on top of the phase-boundary commit `65934134` (task-folder creation).

## Validation Results

Both Phase 5 tasks carry `validations: []` — markdown-only deliverables with no runtime surface. No mechanical gate applies. Per the established mf-2 / mf-3 / mf-4 convention, the phase's verification surface is the independent grep suite in the appendices below (schema-parity re-greps, gate-sentence counts, portability sweep, debt-ledger sweep, Decisions-grammar byte-compare), each re-run by the reviewer rather than trusted from the task evaluators.

| Check | Status | Notes |
|-------|--------|-------|
| Type-check | N/A | No runtime code; markdown/YAML infrastructure only |
| Lint | N/A | No runtime code |
| Tests | N/A | No runtime code; behavioural validation is Phase 8 |
| Build | N/A | No runtime code |

## What's Good

- **The gate-contract split is exact in both directions.** The log route's two `Wait for user to explicitly approve moving forward` hits are both negation-prose ("There is no numbered phase, no ... sentence"), leaving zero live gate sentences; the review route carries exactly three, each byte-identical to the runner's canonical form. This is the phase's hardest discipline and it landed cleanly.
- **Byte-level seam hygiene.** The quarterly `## Decisions` line grammar in the review route (`- {channel or pillar}: double-down | adjust | stop — {one-line rationale}`) matches init File 12 character-for-character, so Phase 6's `new-cycle` pre-seed can quote the producer verbatim. The closed-month `completed:` mechanism is described identically on both sides of the log↔review seam.
- **Shame-free framing is engineered, not garnished.** The review route's Element 5 makes the debt-ledger prohibition a contract row ("does NOT enumerate ... does NOT create backfilled review files ... does NOT total up") and repeats the "evidence about the plan, not a fault of the person" framing at every surface an empty period appears.
- **Single-writer clarity is stated and re-stated.** The monthly close's log-immutability consequence operates entirely through the review file's own `completed:` frontmatter; both routes assert the other's file is never written.
- **Interview cap is a ceiling, not a quota.** The review route repeatedly frames five-plus-one as a hard maximum ("a two-line month may warrant only one or two"; "does not manufacture questions to reach it"), and the pre-fill is facts-only with judgment drafted *from* the human's answers.
- **Iteration discipline on mf-5-2.** The iteration-1 finding was a pinning-discipline gap (three parity surfaces lacked explicit canonical-source citations), closed in iteration 2 with three additive pin sentences and no content churn — the correctness was right the first time.

---

## Section 1: Code Findings

### Critical (C)

None.

### High (H)

None.

### Medium (M)

**M1 — Log route overclaims the orchestrator's suggestion behaviour; the orchestrator's lazy-walk never surfaces or dispatches `/marketing log`.**

`.frameworks/marketing/routes/log/SKILL.md:172` (and echoed at `:196`) asserts:

> "The marketing orchestrator's lazy-walk legitimately surfaces this route as its top suggestion whenever the cadence status computes the weekly log tier as due or overdue, always paired with the shame-free catch-up framing named in the orchestrator's Element 3 ..."

The shipped orchestrator (`.frameworks/marketing/routes/marketing/SKILL.md`) does not implement this. Its Lazy-Walk Suggestion Flow (lines 124–129) has exactly four priority steps — (1) an overdue *review*, (2) no active cycle, (3) the next pending workshop, (4) the tail (approaching review / `synthesise-plan`). The log tier appears nowhere in the walk. Its Dispatch-on-acceptance shapes (lines 135–137) are `marketing-framework`, `review`, and `new-cycle` only — there is no `/marketing log` dispatch shape. The orchestrator *computes and displays* the weekly log tier's standing in Element 3 (via the sanctioned bounded read of the latest `## YYYY-MM-DD` heading), but computing/displaying a tier's standing is not the same as surfacing the route as a suggestion or carrying a dispatch shape for it. Further, the "shame-free catch-up framing named in the orchestrator's Element 3" that the log route cross-references is, in Element 3 (line 180), specifically a *review* pre-fill offer ("the facts already on hand ... that the review will pre-fill") — it is not a log-append catch-up.

This is the disposition of the open coordination note carried forward from mf-5-1 (recorded in `progress/session-017.md:46`). The note framed it as "a gap in the orchestrator's Dispatch-on-acceptance prose, not a flaw in this route's implementation." From the pair-level seam view it is a genuine two-sided drift: the Phase 5 log route (in scope for this review) asserts a sibling behaviour its Phase 4 counterpart does not carry. Requirement 2 names only overdue *reviews* as suggestions that outrank workshops; the spec never states the orchestrator suggests `/marketing log`. On the current evidence the log route is the overclaiming side.

Failure scenario: a Phase 8 behavioural scenario (or a reader designing one) trusts the log route's Philosophy/Boundaries and scripts an expectation that the orchestrator suggests `/marketing log` when the weekly tier is due; the orchestrator's prose produces no such suggestion, and the scenario fails or, worse, the SKILL prose gets "fixed" to match a mis-expectation.

Recommended disposition (route to review-fix): reconcile the two describers. The lower-risk fix, and the one that keeps the already-reviewed Phase 4 orchestrator untouched, is to soften the log route's claim at lines 172 and 196 to match what the orchestrator actually does — the weekly log tier's standing is *computed and surfaced in the orchestrator's Element 3 cadence-status block*, and the log route is not user-initiated-only, without asserting a "top suggestion" / dispatch relationship the orchestrator does not implement. If the design intent is genuinely that an overdue log should be an orchestrator suggestion, the alternative fix is to extend the orchestrator's lazy-walk and dispatch shapes with a log step — but that is a design change to a shipped, reviewed SKILL and should be a deliberate human decision, not a silent review-fix. The finding names both; the human-decision gate should pick the direction. Either way, the coordination note's token flips to `(closed: phase-5-review)` when the reconciling fix lands.

### Low (L)

None. (One sub-threshold observation on Seam 1 is recorded in Appendix C rather than raised as a finding — the log route's "add a new `## YYYY-MM-DD` heading at the appropriate point" is mildly imprecise about placement, but the orchestrator resolves the *latest* heading by date-scan rather than by file position, so the seam is robust to it.)

### Process Observations

#### Common Friction Points

- **Leading-dash `rg -F` patterns misparse as flags.** Both the mf-5-1 generator and the mf-5-1 evaluator independently hit `rg -F '- key: text'` being rejected with "unrecognized flag", each resolving it with `--`/`-e` (`process-reflection-generator.md`, `process-reflection-evaluator.md`). This is a recurring, cross-agent friction on the log-entry schema's list-item grammar specifically, and it will recur in every future review that greps `- key: text` or the Decisions line.

#### Effective Patterns

- **Single batched parallel context reads.** Both tasks' agents report resolving their entire context surface (donor SKILLs, init File blocks, orchestrator/runner sections, lesson detail, handoff templates) in one parallel Read batch with no re-reads — the discipline is paying off in clean first-pass audits.
- **Additive-only fix iterations.** mf-5-2's iteration 2 flagged its fix as additive with exact line numbers, letting the evaluator's targeted-fix fast-path re-verify only the three new sentences plus the iteration-1 invariants rather than re-auditing from scratch.

#### Prompt Improvement Recommendations

- **Codify the leading-dash grep workaround in the evaluator/review templates' Search-Tool Discipline section.** Evidence: mf-5-1 generator and mf-5-1 evaluator reflections both cite the same one-shot retry; both suggest naming the `--`/`-e` convention up front, mirroring the existing "Literal-brace search" callout. The fix is a one-line addition to the template's search-tool guidance. (This is a template-catalogue recommendation as well — see Section 3, Recommendation 1.)

---

## Section 2: Lesson Recommendations

### Prescribed vs Applied Analysis

**mf-5-1** — prescribed `[conversational-vs-autonomous]`.
- *Reported*: `session-017.md` narrates the lesson applied directly — the route embeds its whole dialogue (one open question, composed-line preview, write-on-affirmative) as main-thread prose with no subagent dispatch, named in Philosophy and restated in Boundaries.
- *Code evidence confirms*: `log/SKILL.md:17` and `:158` both assert single-voice main-thread facilitation and "No sub-agents are spawned." Grep for `sub-agent|fork|dispatch` returns only these no-dispatch assertions. Lesson genuinely applied, not merely claimed.

**mf-5-2** — prescribed `[cross-source-schema-parity, conversational-vs-autonomous]`.
- *Reported*: `session-018.md` narrates `cross-source-schema-parity` (weight 5) as the load-bearing discipline — iteration 1 was correct in content but missing explicit pins on three of seven parity surfaces; iteration 2 added the pin sentences. `conversational-vs-autonomous` applied as the three-gate main-thread design.
- *Code evidence confirms*: every declared parity surface now carries a "mirrors init File N ...; any drift is a finding" pin (`review/SKILL.md:35, 178, 182, 190`). The Decisions grammar byte-matches File 12; the review-file spine matches Files 11/12; portability and no-dispatch both grep clean. Both lessons genuinely applied.

No discrepancies: no lesson was claimed-but-contradicted, and no non-prescribed lesson was clearly violated. The `cross-source-schema-parity` prescription was demonstrably *effective* — its iteration-1 finding was precisely the discipline's second pillar (pin the canonical source in prose), caught before the phase closed.

### Suggested Actions

- **No new lessons recommended.** The M1 seam drift is a candidate pattern ("a route's prose about a sibling's behaviour can assert a contract the sibling does not implement, and a same-context per-task evaluator cannot see it"), but this is already the substance of the existing coordination-note register mechanism and of `cross-source-schema-parity`'s cross-file discipline. Codifying a new lesson from a single instance would be premature; if a second cross-SKILL behavioural-overclaim (as distinct from schema drift) surfaces in Phase 6/7, revisit whether `cross-source-schema-parity` should be widened from schema parity to behavioural-contract parity, or a sibling lesson minted.
- **No weight adjustments.** `cross-source-schema-parity` (weight 5) and `conversational-vs-autonomous` (weight 4) both sit at appropriate weights; both were applied successfully again this phase.
- **No deprecations or merges.**

---

## Section 3: Template Catalogue Recommendations

### Task Design Assessment

**mf-5-1** (`generator/skill-implementation.md`, lightweight no-phase-gates branch; `evaluator/prompt-markdown-only.md`; `documentation/deviation.md`).
- *Prompt effectiveness*: high. The task-creation reasoning explicitly pre-pinned the non-gated contract "because the adjacent marketing routes ... are gated and a generator pattern-matching on siblings would import gate ceremony that breaks the sub-two-minute contract." The generator produced exactly that — zero gate sentences, no phase structure — on the first pass. The four refusal branches, closed-month guard, heading rules, and open key set all landed as pre-pinned.
- *Prompt issues*: the one prompt-traceable friction is that the task-creation-result itself (concerns section) *predicted* the producer-consumer claim could go stale if the orchestrator's Element 3 prose shifted — and the M1 drift is a variant of exactly that: not the orchestrator shifting under the log route, but the log route asserting more than the orchestrator ever carried. The prompt directed the generator to *not* import brand's user-initiated-only boundary and to assert the orchestrator-suggests-this-route relationship; the generator did so faithfully, but the asserted relationship overshot the orchestrator's actual lazy-walk. The prompt could have bounded the claim to "surfaced in the cadence-status block" rather than "surfaced as the top suggestion."
- *Template usage*: the lightweight-branch selection was correct; forking away from `session-skill.md` was the right call and is what kept the sub-two-minute contract intact.
- *Validations accuracy*: `validations: []` correct (no runtime surface). The evaluator's Phase Q ceremony-creep check and producer-consumer seam read passed the deliverable, but the seam read confirmed the log route's claim against the orchestrator's *stated read* (Element 3's bounded heading read) rather than against the orchestrator's *suggestion/dispatch* surface — which is why M1 survived the per-task evaluator and surfaced only at the pair-level review. This is the expected division of labour (the coordination note was correctly escalated), not an evaluator miss.

**mf-5-2** (`generator/session-skill.md`; `evaluator/prompt-markdown-only.md`; `documentation/deviation.md`).
- *Prompt effectiveness*: high. The "parameterise, don't fork" instruction produced a single three-phase machine read by the tier argument, with no per-tier branching. The seven-row multi-pin parity table drove byte-exact schema conformance.
- *Prompt issues*: the iteration-1 finding (three unpinned parity surfaces) is a mild signal that the seven-row pin table told the generator *what* to pin but the generator under-applied the *pin-in-prose* half on first pass. Not a prompt defect so much as the known cost of a dense pin surface; the two-iteration recovery was cheap and clean.
- *Template usage*: `session-skill.md` was the correct selection for a phase-gated conversational flow; the gate sentences were correctly pinned to the runner (the canonical sibling) rather than to praxis pattern sources.
- *Validations accuracy*: `validations: []` correct. Phase Q's forward-reference guard (naming `new-cycle` as consumer is correct; claiming its file exists is a finding) and the read-surface check both did their job — the review route names `new-cycle` as the Decisions consumer without asserting its existence, and excludes plan artefacts from the read surface.

Cross-task pattern: both tasks correctly embedded their canonical-source anchors *in the prompt* rather than in a separate `canonical-sources.md`, honouring the spec-local no-third-describing-surface convention. This continues to be the right call and produced replayable audits.

### Manifest Summary

| Task | Base Pipeline | Customisations | Template Deviations |
|------|--------------|----------------|---------------------|
| mf-5-1 | `templates/base/standard-pipeline.yaml` | 7 (lightweight no-gate branch; 4 pre-pinned refusal branches; closed-month guard; non-transferred donor boundary; embedded parity table; Phase Po/A active; standard-variant doc fallback) | None structural — deliverable matched the non-gated archetype; standard session-doc variant applied (no deviation landed) |
| mf-5-2 | `templates/base/standard-pipeline.yaml` | 7 (session-skill phase-gated flow; multi-pin parity table; 5 refusal branches; pre-pinned gap recovery; stub/re-entry semantics; unanchored-grep Phase P; standard-variant doc fallback) | None structural — one iteration for a pin-discipline gap, resolved additively |

### Pattern Observations

- **Customisation candidates**: The "embed canonical anchors in the prompt, not a separate context file" customisation now appears in every Phase 2–5 authoring task in this spec. It is a stable, spec-wide pattern rather than a per-task deviation — a candidate to be lifted from per-task customisation into named selection guidance for skill-authoring tasks whose deliverable restates a schema owned by an init/scaffold SKILL. (Already partially codified via mf-2-review's T2 two-appendix guidance; the *prompt-embedded-anchor* half is not yet named in the generator templates.)
- **Context removal candidates**: None. Both tasks' context sets were used (predecessor reads and donor reads are all cited in the reflections).
- **Optional step candidates**: None — every pipeline step ran and produced load-bearing output.
- **Handoff format candidates**: None. The mf-5-1 coordination-note escalation flowed correctly from evaluator → documentation → session file → this review's sweep, which is the register working as designed.

### Specific Recommendations

**Recommendation 1** (priority: low)
- **Template**: `.context/praxis/templates/evaluator/prompt-markdown-only.md` (and the phase-review template's Search-Tool Discipline note).
- **Change**: Add a one-line callout to the Search-Tool Discipline guidance that `rg -F` patterns beginning with `- ` (markdown list-item grammar, e.g. `- key: text` or the `- {channel or pillar}: ...` Decisions line) must be passed after `--` or via `-e` to avoid being parsed as a flag.
- **Evidence**: mf-5-1 generator and mf-5-1 evaluator reflections both independently hit and worked around this exact failure; both suggested the same fix. It will recur in every future audit that greps the log-entry or Decisions grammar.
- **Rationale**: eliminates a repeated one-shot retry that has now been observed in two separate agents on the same schema surface.

**Recommendation 2** (priority: low)
- **Template**: `.context/praxis/templates/generator/skill-implementation.md`.
- **Change**: In the guidance for authoring a route that describes a *sibling* route's behaviour, add a note to bound cross-SKILL behavioural claims to what the sibling's prose actually carries — assert only the surface the sibling implements (e.g. "displayed in the cadence-status block"), and route any richer claimed relationship ("suggested as the top step", "dispatched on acceptance") through a same-task verification read of the sibling's suggestion/dispatch surface, not only its read surface.
- **Evidence**: M1 — the log route asserted an orchestrator suggestion/dispatch relationship the orchestrator's lazy-walk does not carry; the per-task seam read verified against the orchestrator's *read* surface (Element 3) and missed the *suggestion* surface. mf-5-1's own task-creation-result flagged the producer-consumer claim as a staleness risk.
- **Rationale**: this is the precise seam-drift class the review prompt names as "the failure shape that survives same-context per-task evaluators"; a small prompt note would move the catch earlier than phase review.

---

## Phase 5-Specific Analyses

### Appendix A — Schema-Parity Audit (living-document re-run)

Every surface re-verified independently against the canonical sources (init SKILL File blocks); greps re-run by the reviewer, not trusted from the task evaluators.

| Surface | Canonical source | Command (abbrev.) | Verdict |
|---------|------------------|-------------------|---------|
| Log entry heading grammar `## YYYY-MM-DD` | init File 10 | `rg -F '## YYYY-MM-DD' log/SKILL.md` → lines 15, 128, 140 | PASS |
| Log entry line form `- key: text` | init File 10 | `rg -F -- '- key: text' log/SKILL.md` → lines 126, 140 | PASS |
| Log month-file path `logs/{YYYY-MM}.md` | init File 10 / spec Data Models | `rg -F 'logs/{YYYY-MM}.md'` → lines 3, 33, 154 | PASS |
| Four recognised keys + open-set contract | init File 10 comment | keys `published:/drafted:/note:/referral-touch:` present (line 126, 140); open-set explicitly preserved ("the set is open") | PASS |
| Review frontmatter `period`/`completed`/`rating` | init Files 11–12 | `review/SKILL.md:178` enumerates all three, order fixed | PASS |
| Monthly section spine (`## Facts`→`## Top 3 priorities`) | init File 11 | `review/SKILL.md:178` lists five in order | PASS |
| Quarterly spine + `## Decisions` sixth | init File 12 | `review/SKILL.md:178` ("same five plus a sixth ... appended after `## Top 3 priorities`") | PASS |
| Period grammars `{YYYY-MM}` / `{YYYY-Qn}` | init Files 11–12 / orchestrator Element 3 | `review/SKILL.md:178` both grammars named per tier | PASS |
| Decisions line grammar byte-compare | init File 12 line 738 | `rg -F 'double-down | adjust | stop — {one-line rationale}'` — File 12 and `review/SKILL.md:158,190` identical | PASS |
| `cycle.yaml` schema + cadences/grace | init File 7 | `review/SKILL.md:35` pins `start-date`/`end-date`/`status: active`/`cadences` (`monthly-review` grace 7, `quarterly-review` grace 14) to File 7 + orchestrator Element 3 | PASS |
| Calendar-piece frontmatter keys | init File 9 | `review/SKILL.md:148,182` reads `status`, `publish`, `channel`, `race-stage`, `pillar` — matches File 9 | PASS |
| Pin sentences present per surface | — | every mirrored surface carries "mirrors init File N ...; any drift is a finding" | PASS |

**Anti-greps (all expected 0 hits, all confirmed 0):**
- Underscored variants (`framework_id`, `race_stage`, `grace_days`, `start_date`, `end_date`, `one_line`) across both SKILLs → 0.
- Brand donor residue (`logic-treatment`, `.context/brand`, the check route's `Aligned`/`Adjustable`/`Misaligned` verdict vocabulary, retrospective synthesis section names) across both SKILLs → 0.

Appendix A verdict: **all surfaces PASS**; all anti-greps clean.

### Appendix B — Contract-Reconciliation Audit

Acceptance Criterion 5 walked clause by clause against the landed prose.

| Clause | SKILL location | Verdict |
|--------|----------------|---------|
| A log entry completes in a single short exchange | `log/SKILL.md:122` (no gates), Element 2 (`:142–144`) | PASS |
| A one-bullet entry is valid | `log/SKILL.md:126`, Element 2, NOT-Do (`:180`) | PASS |
| Monthly review pre-fills facts from log and calendar | `review/SKILL.md:148`, Element 2 (`:182`) | PASS |
| Asks at most five judgment questions plus one rating | `review/SKILL.md:156`, Element 3 (`:186`) | PASS |
| Closes the month's log file | review `completed:` write (`:164–166`) **and** log closed-month guard (`log/SKILL.md:34,130,148`) — same mechanism, described identically both sides | PASS |
| Quarterly records explicit double-down/adjust/stop decisions | `review/SKILL.md:158`, Element 4 (`:190`), quarterly note (`:210`) | PASS |

**Refusal-branch inventory** — each verified for the reason / recovery-command / no-write closing-sentence contract:

- Log route: **4 branches** (foundation absent; marketing tree absent; subject not bootstrapped; no active cycle), each closing "No log entry was written." — verified at `log/SKILL.md:44–118`. PASS.
- Review route: **5 branches** (the four resource branches plus Branch 5 tier-argument-missing-or-invalid, resolved last), each closing "No review file was written." — verified at `review/SKILL.md:44–136`. PASS. Branch ordering (foundation → tree → subject → cycle → tier) matches the runner's argument-contract ordering as stated.

**Commit disciplines:**
- Log: one narrow commit per exchange, `git add` scoped to the single month file only, never `git add .`/`-A` — `log/SKILL.md:154,162`, Element 4. PASS.
- Review: one commit per invocation, `git add` scoped to the single review file only — `review/SKILL.md:168`, Element 7 (`:202`). PASS.

Appendix B verdict: **all clauses met; both refusal inventories and both commit disciplines conform.**

### Appendix C — Producer-Consumer Seam Walk

**Seam 1 — log → orchestrator (headings seam).** Producer: log writes `## YYYY-MM-DD` headings (`log/SKILL.md:128,140`). Consumer: orchestrator reads the current month log's latest `## YYYY-MM-DD` heading (`marketing/SKILL.md:178,194`). Grammar matches exactly. Seam tests: (a) multiple entries under one day's heading — log appends beneath the existing heading, never duplicating it (`:128`); (b) a month file with no headings yet — first entry adds the heading; (c) month-turn file creation — log creates the file routinely ("This is the first entry for {YYYY-MM}"). The orchestrator resolves the *latest* heading by date, not by file position, so the log route's mildly-imprecise "at the appropriate point" placement phrasing does not break the read. **Seam 1: clean.**

**Seam 2 — review → log (closed-month seam).** Producer: review's monthly close sets `completed:` (`review/SKILL.md:164–166`). Consumer: log's closed-month guard reads that same `reviews/monthly/{YYYY-MM}.md` frontmatter (`log/SKILL.md:34,130,148`). One mechanism, described identically on both sides. Seam tests: (a) a stub review (file exists, `completed:` empty) does NOT close the month — log `:34` ("present-but-stub file (no `completed:` value) ... mean the month is open") and review `:146` (stub carries empty `completed:`) agree; (b) an early-close (review completed mid-month) fires the log guard purely on the presence of a `completed:` value, independent of date — log `:130`. The review route achieves immutability by writing its own frontmatter alone and never edits the log file (`review/SKILL.md:166,218,240`). **Seam 2: clean.**

**Seam 3 — review → new-cycle (Decisions seam, forward).** Producer: quarterly `## Decisions` grammar `- {channel or pillar}: double-down | adjust | stop — {one-line rationale}` (`review/SKILL.md:158,190`). Consumer (does not exist yet — Phase 6 mf-6-1). Reasoned against the canonical schema both will pin, init File 12 line 738: byte-for-byte identical. Every channel and every pillar the plan names gets exactly one line (`:158,210`); the section is quarterly-only. A mechanical pre-seed reader can parse the line unambiguously. The review route names `new-cycle` as consumer without asserting its file exists (forward-reference guard satisfied). **Seam 3: clean.**

**Additional seam observation (not one of the three byte-level seams): log ↔ orchestrator suggestion surface — DRIFT.** The log route asserts the orchestrator surfaces `/marketing log` as its top suggestion and pairs it with Element 3's catch-up framing; the orchestrator's lazy-walk carries no log step and no log dispatch shape, and Element 3's catch-up offer is review-specific. This is raised as M1 in Section 1 (disposition of the mf-5-1 coordination note).

**Seam-by-seam verdict:** Seam 1: clean | Seam 2: clean | Seam 3: clean. Suggestion-surface (informal, log↔orchestrator): drift — routed as M1.

**A4 observations (evidence-only, non-binding).** Both routes now realise the commit-per-living-document-interaction pattern structurally: the log route commits one narrow single-file commit per exchange (Element 4), the review route one per invocation (Element 7), each staging only its own artefact. This is authoring-side evidence that the pattern is expressible with tight stage scope; it is NOT evidence the resulting commit *noise* is acceptable — that evidence arrives at Phase 8's scenarios and SEK's first real cycle. No AVL disposition recommended.

**A5 observations (evidence-only, non-binding).** Phase 5 completes the pull-based loop's third layer: the orchestrator detects and suggests (Phase 4), the log route appends (mf-5-1), the review route closes (mf-5-2). The gap-recovery design demonstrates the loop's post-silence behaviour (three-line gap summary inside `## Facts`, no enumeration, no debt ledger), byte-aligned with the orchestrator's overdue-tier catch-up shape. Accumulating evidence; closure is Phase 8's instrument (scenario (b) exercises the review recovery path under a simulated two-month gap). No AVL disposition recommended.

No AVL row is expected to move at this review, and none is recommended to move. A4, A5, and A6 remain Pending with their evidence recorded above for Phase 8's closure.

### Coordination-Note Disposition (base step 9 sweep)

One open note found: `progress/session-017.md:46` — `[mf-5-1] .frameworks/marketing/routes/marketing/SKILL.md Dispatch-on-acceptance table — missing /marketing log dispatch shape`. Disposition: **(b) routed as a finding** — raised as **M1** and sent to review-fix. It is unresolved (Phase 5 did not touch the orchestrator), it is fixable, and the surface that must change is a *shipped* SKILL (either the log route's overclaim or the orchestrator's walk), not a not-yet-run phase — so re-carry (option c) is not appropriate. The note's token flips to `(closed: phase-5-review)` when the reconciling review-fix lands. All other sweep hits were template/prompt/mechanism-description prose (the register's own read/write instructions), not live open notes.

---

## Recommendation: REQUEST_CHANGES

The phase is substantively sound: both SKILLs pass every schema-parity surface, both refusal inventories and commit disciplines conform, the gate-contract split is exact in both directions, all three byte-level producer-consumer seams reconcile, portability is clean, and the shame-free framing is engineered rather than garnished. There are no Critical or High findings.

REQUEST_CHANGES is driven by the single Medium finding (M1), which is the mandatory disposition of the open coordination note carried forward from mf-5-1 — an open note may not be silently carried past this review. M1 is a genuine cross-SKILL contract drift (the log route asserts an orchestrator suggestion/dispatch relationship the orchestrator does not implement) and is exactly the seam-drift class this phase review exists to catch. The fix is a small prose reconciliation; the recommended low-risk direction softens the log route's claim to match the orchestrator's actual cadence-status behaviour, with the alternative (extending the orchestrator's lazy-walk) reserved for an explicit human decision. Run review-fix to land M1 and flip the coordination note to closed; the two low-priority template recommendations (Section 3) can be applied in the same pass.
