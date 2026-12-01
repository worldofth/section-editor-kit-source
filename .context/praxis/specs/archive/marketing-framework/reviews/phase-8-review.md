# Code Review: marketing-framework - Phase 8: Behavioural validation

## Summary

Phase 8 is the marketing framework's behavioural-validation tier — a single task, mf-8-1, that exercised all eleven `.frameworks/marketing/routes/*/SKILL.md` files against the spec's five Testing-Strategy scenarios **in the main conversation thread** (the generator IS the SKILLs' runtime, per `conversational-skill-validation-discipline`, weight 4), recorded what each SKILL would produce verbatim in `generator/validation-evidence.md`, and — through its documentation step — landed the closing Assumption Validation Log verdicts into `spec.md`. The deliverable is not code; its value depends entirely on being verbatim, grounded, and complete against the SKILLs it records, so the load-bearing verification here is **recording-vs-source cross-checking**, not re-execution. This review performed the third recording layer: independently re-reading the named source files and reconciling generator records → evaluator Phase Behavioural-S → reviewer.

All five scenarios reached PASS. The evaluator returned PASS with zero Critical/High/Medium and one non-blocking Low (A6 citation granularity). No in-scope SKILL fixes were required — the SKILL prose held under exercise. Both throwaway fixture trees were torn down. The single commit `dec9590b` carries the deliverable, the handoffs, the index/session bookkeeping, and the spec.md AVL write, with no `.frameworks/` or source-code change. This review independently confirmed every high-value quoted anchor byte-for-byte against its source, verified gate polarity in both directions, replayed the re-entry glob and the period-string arithmetic from the recorded fixture state, audited all seven AVL rows as landed, and swept for fixture residue and open coordination notes. The recording reconciles across all three layers with no divergence.

This is the last phase review before full-spec closure (mf-review-full); the AVL verdicts confirmed here flow directly into that audit.

## Changes Overview

| File | Changes | Assessment |
|------|---------|------------|
| tasks/mf-8-1/generator/validation-evidence.md | +375 (new) | PASS — five-scenario recording; all quotes verbatim against source; internally consistent |
| spec.md | +8/-3 | PASS — AVL rows A1 (reinforced), A5/A6/A7 (Pending→Confirmed, A7 scope-noted); grounded, scenario+observation-cited |
| tasks/index.yaml | +12/-... | PASS — mf-8-1 → passed; one `budget_counted: false` deviation (AVL-write routing); next_task → mf-8-review |
| progress/index.yaml + session-030.md | +99 (new) | PASS — deviation session; AVL Step-3a audit walks all seven rows with explicit no-close dispositions for A2/A3/A4 |
| tasks/mf-8-1/handoffs/*.md (+ index.yaml) | +295 (new) | PASS — generator/evaluator/documentation results + three process reflections; correctly registered |

Single commit for the phase: `dec9590b [mf-8-1]: feat - Phase 8 behavioural validation, AVL rows confirmed`. Working tree clean at review time.

## Validation Results

mf-8-1 carries `validations: []` — a markdown/behavioural deliverable with no runtime source surface, so no mechanical gate applies (confirmed against `config/commands.json`; consistent with every mf-2…mf-7 task). The phase's verification surface is the evaluator's Phase Behavioural-S plus this review's appendices below (the third recording layer), per the established convention.

| Check | Status | Notes |
|-------|--------|-------|
| Type-check | N/A | No runtime code surface — behavioural/markdown deliverable |
| Lint | N/A | No runtime code surface |
| Tests | N/A | `validations: []`; verification is recording-vs-source cross-checking |
| Build | N/A | No build artefact |

## What's Good

- **The three-layer discipline held end-to-end.** Generator records, evaluator re-reads sources, reviewer reconciles — and all three agree scenario-by-scenario. Every observation-checklist row's cited line number (e.g. `marketing/SKILL.md` line 126, `capacity-envelope.md` line 19, `marketing-framework/SKILL.md` line 207) re-derives exactly from the live source, a strong signal the recording was produced by direct reads rather than reconstructed from memory.
- **Honest scoping under `out-of-scope-validation`.** A7 was landed as `Confirmed (hard-gate half behaviourally demonstrated; soft-gate half structural)` rather than overclaimed, because no scenario drove a soft-gate degrade-gracefully session to completion. A2/A3/A4 carry explicit "no row closes this phase" dispositions with honest "no evidence this phase" rationale rather than manufactured Confirmations. This is exactly the FAIL-not-caveat / don't-overclaim posture the lesson prescribes, applied in preventive mode.
- **The producer/consumer recovery mirror was validated behaviourally, not just structurally.** Scenario (a) (orchestrator detects/suggests) and scenario (b) (`review` closes) were shown to converge on 2026-04 as one recovery — "byte-for-byte the same recovery" — with neither surface printing a debt ledger, an enumerated miss list, or a cumulative count. The design intent survived from spec to runtime.
- **Gate polarity verified in both directions.** The two gated routes (`review`, `marketing-framework`) carried the verbatim `Wait for user to explicitly approve moving forward…` sentence where phases were crossed; the two non-gated routes (`marketing`, `new-cycle`) carried none — and no gate was fabricated on a non-gated route. Fabrication in either direction would be Critical; none occurred.
- **Fixture hygiene was clean and independently re-confirmed.** Both throwaway roots (`.context/marketing/`, `.context/discovery/subjects/mf8-fixture/`) are absent, git status is clean, and zero `mf8-fixture` residue survives anywhere in `.frameworks/` or `.context/marketing/`.

---

## Section 1: Code Findings

### Critical (C)

None. The three Critical failure modes this phase could exhibit were each checked and ruled out: (1) **subagent-produced static audit** — the generator ran in the main thread (generator handoff, session-030, and the process-reflection's shell-friction narrative all confirm live main-thread execution against on-disk fixtures; no `Task` dispatch); (2) **fabricated gate on a non-gated route** — none present in the `marketing` or `new-cycle` recordings (verified against source, Appendix A.1); (3) **lingering fixture scaffold** — both roots absent, git status clean (Appendix A cleanup cross-check).

### High (H)

None. The two High failure modes were ruled out: (1) **a caveated pass over an out-of-scope/architectural blocker** — no scenario was blocked; all five are genuine PASS, and thin-evidence rows were recorded as honest no-close dispositions rather than caveated Confirmations (Focus Area 4); (2) **an ungrounded or contradicted AVL row landed in spec.md** — all four advanced rows (A1, A5, A6, A7) cite specific scenarios and observations that re-derive correctly from the recording, and A7's soft-gate half is honestly scope-noted (Appendix B).

### Medium (M)

None. No boilerplate AVL citation, no missing-counterexample transition (no row was landed `Refined`/`Invalidated`, so the counterexample requirement does not bind), and no under-specified fixture that prevented the reviewer's replay of the period-string arithmetic or the re-entry glob.

### Low (L)

**L1 — AVL row A6's Scenario (a) grounding clause cites no explicit observation number.** As landed in `spec.md`, A6's Validation Method grounds its Scenario (a) half in concrete facts ("plan artefacts, logs, calendar, and reviews all resolved cleanly under `cycles/2026/` while the registry and corpora stayed cycle-agnostic") but, unlike its Scenario (e) half ("observation #3"), names no numbered checklist row. The evaluator surfaced this as its single Low (Behavioural-S4); the documentation step folded the underlying facts into the landed text rather than withholding the transition.
  - *Failure scenario:* a future reader auditing A6 cannot pivot from the Scenario (a) clause to a single checklist row for that half of the grounding.
  - *Disposition: no review-fix action required.* The claim is concrete and traceable (not boilerplate), and Scenario (a)'s observation checklist has no single row that maps to "cycle-subtree granularity" — that grounding is the whole fixture-resolution structure of scenario (a), not one assertion — so the absent number reflects the evidence shape rather than a citation gap. Per the evaluator's own severity scheme (only-Low → pass with findings documented), the landed row is adequately grounded. Recorded here for audit-trail completeness and carried into the human-decision gate for visibility.

### Phase 8 Focus-Area Analysis

The six phase-specific focus areas below are the analytical basis for the severity rulings above; they are subsections of Section 1, not spine peers.

**1 — Scenario coverage and per-scenario verdicts.** Each of the five scenarios exercises the behaviour the spec's Testing Strategy prescribes, and each recorded PASS is supported by its observation checklist:
- (a) Overdue detection — period-string arithmetic shown (2026-04-30 + `grace-days: 7` = 2026-05-07 < 2026-05-20 → 13 days overdue); overdue outranks the pending `objective-setting` workshop; three-line catch-up offer; no debt ledger; decline-all respected; zero-write. Checklist rows 1–8 all supported.
- (b) Two-month gap recovery — `2026-03`+`2026-04` both outstanding → gap-recovery path; only `2026-04` reviewed; span folded into a three-line `## Facts` summary; no backfill for `2026-03`; no enumerated list; no cumulative count; verbatim Phase 1→2 gate + `"yes"`. Checklist rows 1–7 supported.
- (c) Capacity push-back — proposed ≈16.25 h/week vs 5 h envelope ≈11 h over; arithmetic named; cost table + push-back move quoted verbatim; arithmetic confirmed to enter from the dispatched definition, not runner branching. Checklist rows 1–5 supported. (The arithmetic re-computes correctly: newsletter ~3h + 2 blog posts ~8h + daily LinkedIn ~5.25h = 16.25h.)
- (d) Instanced dispatch + re-entry — per-instance glob matched only `channel-plan--email-v1.md`, not `--linkedin`; numeric-suffix sort; three routing options; stop-at-routing (no auto-dispatch); Branch 5 and Branch 6 refusals verbatim. Checklist rows 1–7 supported.
- (e) Cycle rollover — horizon `"12 months"` → cycle-id `2027`; quarterly `## Decisions` carried forward verbatim grouped by period ("surface, never synthesise"); `seeded-from: 2026` with no seed file; prior cycle → `closed`; Gate-4 corrupted-state refusal exercised on a momentarily-added second active cycle. Checklist rows 1–6 supported.
No PARTIAL or FAIL was suppressed; every recorded verdict is checklist-supported.

**2 — The three load-bearing disciplines.** All three manifest. *Main-thread execution:* the generator ran as the SKILLs' runtime in the main thread (no subagent); corroborated by the process-reflection's `ls`/`eza` and zsh read-only-`status` shell-friction narrative, which is only produced by live command execution. *Verbatim-recording-from-SKILL-prose:* every quoted excerpt verified byte-for-byte against source (Appendix A.1). *Simulated-input vocabulary:* canonical `"yes"` (b, e), named decline-all `"none of those, thanks"` (a), stop-at-routing (d) — recorded verbatim in each scenario's "Simulated user input" subsection, not paraphrased.

**3 — Gate-polarity correctness.** Verified in both directions (Appendix A.1). Gated routes carried the verbatim gate sentence where a phase was crossed (`review` Phase 1→2 line 152; `marketing-framework` Phase 1 line 175); non-gated routes carried none (`marketing` asserts "This is a non-gated route; it carries no phase-gate sentence" line 196; `new-cycle` asserts it too). No fabrication either direction. A missing gate in a non-gated route was correctly NOT treated as a finding.

**4 — `out-of-scope-validation` adherence.** No scenario was recorded PASS-with-caveat over an out-of-scope blocker; none was blocked. Thin evidence was recorded honestly: A3 (scenario d stopped before the corpus loop) and A4 (no commits driven) remain Pending with explicit no-close dispositions; A7 was scope-noted rather than overclaimed. This is preventive-mode adherence, not a caveated pass.

**5 — In-scope SKILL-fix correctness.** N/A — no SKILL fix was applied (the prose held under exercise). The plan's pre-anticipated "small refusal-path SKILL edit" deviation budget was not drawn on. Appendix C carries the vacuous-satisfaction disposition. Correct: with no failure observation there is no fix and no re-run to record.

**6 — Cleanup and fixture hygiene.** Both throwaway trees removed and independently re-confirmed absent (`ls` → "No such file or directory", exit 2). `rg -F -l 'mf8-fixture' .frameworks/ .context/marketing/` returns zero hits. `git status` clean. No lingering scaffold.

### Process Observations

#### Common Friction Points

This is a single-task phase, so cross-task friction aggregation does not apply. The three process reflections each recorded low-cost, well-diagnosed friction: the generator hit the `ls`→`eza` alias (GNU `--time-style` rejected; recovered via a `stat -c '%y'` loop) and a zsh read-only `status` loop-variable collision (renamed to `st`); the documentation step hit the Edit-requires-prior-Read guard on `spec.md` after only an `rg` had touched it (one retry batch). None recurred across steps; none affected output correctness.

#### Effective Patterns

- **Naming the exact source-anchor per scenario paid off.** The generator prompt pre-located each quote's canonical home (cost table in `capacity-envelope.md` alone; gate polarity per route; the instance sort pinned identically in two Element 1s), which produced line-accurate citations the evaluator and reviewer both re-derived on the first pass with no re-reads.
- **Recording fixture-derived quotes in full survived teardown.** Because the fixtures are deliberately torn down, the content-surface excerpt, the `2026-Q1` Decisions, and the `2026-04` gap stub were recorded in full in the evidence file — so the evaluator and reviewer could verify them against the recording's own Fixture-setup sections even after cleanup.

#### Prompt Improvement Recommendations

- **`ls`→`eza` alias should be pre-empted in mtime-inspection guidance** (generator process reflection, count 2). Any prompt or skill step that has an agent inspect mtimes should prescribe `stat -c '%y'` (or `command ls`) rather than `ls --time-style`; CLAUDE.md already notes `grep`→`rp` — a parallel `ls`→`eza` note would remove the retry. Low priority (cosmetic; self-recovered).
- **Step 3a should note "Read spec.md before the first Edit"** (documentation process reflection). A one-line addition to the AVL-write instructions would avoid the single failed Edit batch. Low priority.

---

## Section 2: Lesson Recommendations

### Prescribed vs Applied Analysis

mf-8-1's prescribed lessons (`tasks/index.yaml`): `[conversational-skill-validation-discipline, out-of-scope-validation]`. session-030's `lessons_applied` additionally lists the three universals `test-failures-never-out-of-scope`, `agent-git-discipline`, `handoff-runtime-read`.

- **`conversational-skill-validation-discipline` (weight 4)** — Prescribed and genuinely applied. All three sub-disciplines (main-thread execution, verbatim recording, three-layer cross-check with canonical simulated-input vocabulary) are present in the deliverable and independently confirmed by both the evaluator's Phase Behavioural-S and this review's Appendix A. The recording-vs-source evidence (byte-exact quotes, line-accurate citations) is the strongest possible confirmation the lesson was followed in practice, not merely claimed.
- **`out-of-scope-validation` (weight 5 in index / weight 4 in detail — see note)** — Prescribed and applied in preventive mode. No caveated pass; honest no-evidence dispositions for A2/A3/A4; A7 scope-noted. The code evidence (the AVL as landed) confirms the self-report.
- **`test-failures-never-out-of-scope` (weight 5)** — Not exercised in its literal sense (`validations: []`, no gate to go red); correctly recorded as not-load-bearing this session rather than falsely claimed.
- **`agent-git-discipline` (weight 3)** — Honoured: documentation composed the commit message for the orchestrator and made no git write; the orchestrator executed the single commit. HEAD confirms one clean phase commit.
- **`handoff-runtime-read` (weight 5)** — Honoured: the documentation step read all three predecessor artefacts at runtime before writing spec.md (predecessor_reads recorded in its process reflection).

No lesson was claimed-but-contradicted, and no non-prescribed lesson was violated.

### Suggested Actions

- **No new lessons recommended.** The phase is a clean application of an already-codified discipline (`conversational-skill-validation-discipline`, whose weight-4 detail already documents the exact three-layer reviewer-reconciliation shape this review performed). The "recording-vs-source cross-check surface" distinction (permanent SKILL quotes re-readable by the evaluator vs fixture-derived quotes recorded in full because the fixture is torn down) that session-030 flags as an emergent pattern is already subsumed by the lesson's sub-discipline (3) and the phase-review template's behavioural-validation appendix guidance; it does not need a separate lesson.
- **No weight adjustments.** `conversational-skill-validation-discipline` is correctly weighted 4; this is its fourth demonstrated application (df2-6-1, bcf-5-2/6-1, bcf-7-1, now mf-8-1) and it scaled to an eleven-route surface without modification — consistent with the weight, no bump warranted from a single further clean application.
- **Lessons-governance note (informational, outside this phase's edit boundary).** The task-creation handoff flagged that `lessons/index.yaml` records `out-of-scope-validation` at **weight 5** while `lessons/out-of-scope-validation.md` records **weight 4** — an index-vs-detail drift. This review confirms the discrepancy persists (index read at review time shows weight 5). It was correctly not adjudicated inside mf-8-1 (out of its edit boundary) and is not a Phase 8 finding. Recommend it be reconciled in a lessons-governance pass (or at mf-review-full), not routed to this phase's review-fix.

---

## Section 3: Template Catalogue Recommendations

### Task Design Assessment

mf-8-1 has a `task-creation-result.md` handoff; assessing intent vs execution:

- **Prompt effectiveness** — High. The generator produced exactly what the task-creation reasoning intended: a faithful, independently-verifiable five-scenario recording with the exact source-anchors the prompt named. The prompt's decision to quote the cost table *through* the runner from `capacity-envelope.md` (scenario c), to reconcile (a) and (b) as a producer/consumer mirror, and to pin gate polarity per route all landed precisely in the deliverable.
- **Prompt issues** — None traceable to ambiguity. The only frictions were environmental (`ls`/`eza`, zsh `status`, Edit-before-Read) and self-recovered; none stemmed from conflicting or missing prompt instructions.
- **Template catalogue usage** — Well-matched. The generator adapted `generator/general.md` around its Conversational-vs-Autonomous Validation section (the df2-6-1 archetype the plan named, chosen over bcf-7-1's skill-implementation precedent per catalogue guidance recency); the empty `context` array with an annotated runtime-read list is correct because the SKILLs must be read live to keep the recording from drifting. The evaluator used `evaluator/prompt-markdown-only.md` with Phase Behavioural-S added and its five sub-checks bound to the five scenarios; the documentation step used `documentation/deviation.md` with the AVL write promoted to a first-class Step 3a.
- **Validations accuracy** — Correct. `validations: []` is right for a behavioural/markdown deliverable (confirmed against `config/commands.json`); the verification burden shifted entirely to Phase Behavioural-S and this review's Appendix A. The evaluator caught what it should (one Low, correctly severity-scored) and manufactured nothing.

### Manifest Summary

| Task | Base Pipeline | Customisations | Template Deviations |
|------|--------------|----------------|---------------------|
| mf-8-1 | `templates/base/generator-pipeline` (generator/general.md + evaluator/prompt-markdown-only.md + documentation/deviation.md) | AVL-write routing (generator proposes → documentation lands → evaluator audits → reviewer reconciles), replacing project-plan.md:232's literal "evaluator updates AVL"; main-thread-execution constraint carried in bold across index comment, manifest, and prompt | None structural — Behavioural-S phase added to the markdown-only evaluator per the plan's uniform selection; recording followed the prescribed five-subsection-per-scenario spine exactly |
| mf-8-review | `templates/base/review-pipeline` (phase-review.md + human-decision.md + review-fix.md + documentation/review.md) | Prompt verified against the canonical phase-review template (not the mf-7 predecessor); four appendices in the behavioural-validation shape; Validation Results N/A adaptation; gate-polarity BOTH-directions note; AVL-write-ownership note | This review: none — spine + four pre-spine headers + sub-headers + appendix-after-Section-3 honoured |

### Pattern Observations

Single-task phase; the 2+-task pattern thresholds (customisation candidates, context-removal candidates, optional-step candidates, handoff-format candidates) do not trigger. One durable observation worth carrying forward:

- **The AVL-write single-writer routing is now an established shape.** The generator-proposes / evaluator-audits-groundedness / documentation-lands split (departing from project-plan.md:232's literal "evaluator updates AVL") ran cleanly on its first live use — zero proposed transitions rejected, the one Low finding a citation-granularity refinement rather than a rework. This is the correct single-writer discipline for `spec.md` (documentation already owns single-writer state for task-index and spec state) and matches the df2-6-1 three-layer shape. It should be the default for any future Phase-8-shaped behavioural-validation task in this or sibling specs.

### Specific Recommendations

**Recommendation 1** (priority: low)
- **Template**: `templates/generator/general.md` (Conversational-vs-Autonomous Validation section) and/or `templates/documentation/deviation.md` (Step 3a)
- **Change**: (a) add a one-line note that mtime inspection should use `stat -c '%y'` / `command ls`, not `ls --time-style`, in repos aliasing `ls`→`eza`; (b) add to Step 3a a one-line "Read spec.md before the first Edit" note.
- **Evidence**: mf-8-1 generator process reflection (ls/eza friction, count 2) and documentation process reflection (Edit-before-Read on spec.md, count 1).
- **Rationale**: both are cosmetic, self-recovered frictions; the notes remove two predictable retries without altering any template structure.

**Recommendation 2** (priority: low)
- **Template**: lessons governance (`lessons/index.yaml` vs `lessons/out-of-scope-validation.md`)
- **Change**: reconcile the `out-of-scope-validation` weight (index says 5, detail says 4).
- **Evidence**: flagged at mf-8-1 task-creation; confirmed still divergent at this review.
- **Rationale**: an index-vs-detail weight drift can mislead any step that reads one but not the other; reconcile in a governance pass or at mf-review-full — not routed to this phase's review-fix (out of Phase 8's edit boundary).

---

## Phase 8-Specific Analyses

Four appendices in the canonical behavioural-validation shape (discovery-framework-v2 Phase 6 worked example), after Section 3 and before the Recommendation. They operationalise the recording-vs-source verification surface without competing with the spine.

### Appendix A — Behavioural-Evidence Reconciliation

The third recording layer, run independently of the generator's and evaluator's passes.

**A.1 — Quote-source verbatim.** Independently re-read the four scenario SKILLs and `capacity-envelope.md` and confirmed byte-for-byte presence of every high-value anchor:
- (a) `marketing/SKILL.md`: completeness "open for further instances… never as 'complete'" (line 153) ✓; shame-free subhead "a cheap catch-up offer — a three-line gap summary … and never a debt ledger" (line 180) ✓; Lazy-Walk priority step 1 "An overdue review outranks every pending workshop … not a tie-break" (line 126) ✓; decline path "A named decline path … staying in the suggestion state" (line 139) ✓; non-gated assertion "This is a non-gated route; it carries no phase-gate sentence" (line 196) ✓ and correctly absent as an actual gate; Branch 1 refusal block (lines 51–68) ✓.
- (b) `review/SKILL.md`: Phase 1 "Gap recovery" (line 150) ✓; Phase 1→2 gate "Wait for user to explicitly approve moving forward, then proceed to Phase 2." (line 152) ✓ and correctly present (gated route); Element 5 debt-ledger prohibition anchor (line 194) ✓, matched word-for-word including "byte-for-byte the same recovery".
- (c) `capacity-envelope.md`: cost table (line 19) ✓ verbatim; envelope-arithmetic push-back move (line 23) ✓ verbatim. `marketing-framework/SKILL.md`: "They enter from the dispatched definition, never from any branching in this runner body." (line 179) ✓; "where the dispatched definition's Facilitator notes name a capacity check, run the arithmetic named there against the envelope recorded in the active cycle's `cycle.yaml`" (line 181) ✓.
- (d) `marketing-framework/SKILL.md`: Element 1 per-instance glob (line 207) ✓; three routing outcomes (lines 211–213) ✓; "Never auto-dispatch a routing choice." (line 173, Phase 1) ✓; Branch 5 full block (lines 138–148) ✓; Branch 6 full block (lines 152–162) ✓.
- (e) `new-cycle/SKILL.md`: Horizon Exchange derivation table (lines 140–144) ✓; Gate 4 refusal block (lines 98–114) ✓; "Surface, never synthesise" / "Carry the decisions forward verbatim — do not editorialise, merge, rank, or resolve contradictions" (line 154) ✓; provenance "The durable machine trail is the `seeded-from:` key … plus the prior cycle's own immutable review files" (line 156) ✓; non-gated assertion ✓.
Gate polarity verified both directions: no gate fabricated on `marketing`/`new-cycle`; the gate sentence present on `review`/`marketing-framework` where phases are crossed. **A.1: PASS, zero findings.**

**A.2 — Content-surface source-artefact.** The fixtures were torn down at generator close (independently re-confirmed absent), so a live `stat --format='%y %n'` re-derivation is not possible — the expected post-cleanup state. Reconstructed the check from the recording's Fixture-setup: scenario (a) states `sessions/market-landscape-scan-v1.md` at mtime 2026-05-15 is the newest across `sessions/`/`syntheses/`/`reviews/monthly/`/`reviews/quarterly/` (the other named session at 2026-05-10), and Element 2 quotes exactly that file's top prose paragraph. The recorded artefact identity and excerpt are mutually consistent, and the mtime-comparison logic matches the orchestrator's own Element 2 / context-loading step 8 prose. The fixture-setup section specifies contents precisely enough to support the check — no under-specification finding. **A.2: PASS (internal-consistency; live stat not possible post-cleanup, by design).**

**A.3 — Re-entry sort.** Reconstructed scenario (d)'s per-instance glob `cycles/2026/sessions/channel-plan--email-v*.md` from the recording: it matches only `channel-plan--email-v1.md` (single version → correctly "latest") and excludes `channel-plan--linkedin-v1.md` (instance isolation via the double-hyphen `--` boundary, `marketing-framework/SKILL.md` line 207). The generator recorded live-verifying this glob on disk before teardown; the process reflection independently corroborates a first-pass clean for-loop confirmation. Three routing options present; recording stops at the routing surface with no option selected — no auto-dispatch. Branch 5/6 registry flags (`objective-setting` repeatable:false, `channel-plan` repeatable:true) are grounded in the canonical registry. **A.3: PASS, zero findings — no auto-dispatch, no version-set mismatch.**

**A.4 — Recording-vs-execution drift spot-check.** On the longest recorded response (scenario a, the four-element orchestrator response): no acknowledge-gate was invented between elements (the SKILL's no-acknowledge-gate discipline, line 122/196, is honoured); no auto-dispatch was inserted (the decline turn stays in the suggestion state per line 139); the response matches the four-element prose contract (State Summary / Content-Surface Excerpt / Cadence Status / Single Suggestion) with the completeness model reading `repeatable` from the registry, not a hardcoded list. No drift. **A.4: PASS.**

**A.5 — Cross-layer count parity.** Generator recorded verdicts, evaluator Phase Behavioural-S verdicts, and this reviewer's reconciliation agree scenario-by-scenario:

| Scenario | Generator | Evaluator (Behavioural-S) | Reviewer | Parity |
|---|---|---|---|---|
| (a) overdue detection | PASS | PASS | PASS | ✓ |
| (b) gap recovery | PASS | PASS | PASS | ✓ |
| (c) capacity push-back | PASS | PASS | PASS | ✓ |
| (d) instanced dispatch + re-entry | PASS | PASS | PASS | ✓ |
| (e) cycle rollover | PASS | PASS | PASS | ✓ |

No divergence. **A.5: PASS.**

**Appendix A per-sub-audit table:**

| Sub-audit | Verdict |
|---|---|
| A.1 Quote-source verbatim | PASS |
| A.2 Content-surface source-artefact | PASS (internal-consistency; live stat not possible post-cleanup) |
| A.3 Re-entry sort | PASS |
| A.4 Recording-vs-execution drift | PASS |
| A.5 Cross-layer count parity | PASS |

### Appendix B — Assumption Validation Log Closure Audit

Per-row audit of A1–A7 as landed in `spec.md`. This appendix audits groundedness independently; it does not write AVL rows.

| Row | Status (landed) | Validation Method cites | Audit verdict | Finding |
|---|---|---|---|---|
| A1 | Confirmed (reinforced Phase 8) | Scenario (d) obs #1 (live glob isolation) + Scenario (a) obs #6 (completeness display) — both re-derive correctly from the checklists | **OK** — specific scenario+observation, both verified verbatim by evaluator S1 and reviewer A.1/A.3 | None |
| A2 | Confirmed (Phase 3, unchanged) | No transition; documentation recorded explicit "no row closes for A2 this phase" (Phase 8 tests runtime, not workshop-count sizing) | **OK** — legitimate no-close with explicit disposition | None |
| A3 | Pending (unchanged) | No transition; explicit "no row closes for A3" (scenario d stopped before the corpus loop) | **OK** — honest no-evidence disposition, not a silent stale Pending | None |
| A4 | Pending (unchanged) | No transition; explicit "no row closes for A4" (no commits driven) | **OK** — honest no-evidence disposition | None |
| A5 | Pending→Confirmed | Scenario (a) obs #2 — live period-string arithmetic (2026-04-30 + grace 7 = 2026-05-07 < 2026-05-20), no daemon/cron/mtime | **OK** — cites specific scenario+observation; substantive rationale; verified | None |
| A6 | Pending→Confirmed | Scenario (a) (cycle-subtree resolution, registry/corpora cycle-agnostic) + Scenario (e) obs #3 (quarterly decisions feed pre-seed) | **OK** — grounded and concrete; Scenario (a) half names no numbered obs (evaluator Low, folded in) but the claim is traceable and scenario (a) has no single row mapping to subtree granularity | L1 (Low; no action — see Section 1) |
| A7 | Pending→Confirmed (scope-noted) | Scenario (a) Branch 1 hard-gate refusal + Scenario (c) Brand-purpose gate + Scenario (d) Audience gate; soft-gate half structural via Consumes only | **OK** — grounded; the soft-gate scope note (not driven to a full degrade-gracefully run) is carried in both Current Status and Outcome, honestly qualifying the Confirmed | None |

All four advanced rows (A1, A5, A6, A7) are grounded; the three non-closing rows (A2, A3, A4) carry explicit no-close dispositions rather than silent stale Pendings. No THIN (boilerplate/missing-counterexample → Medium) or WRONG (ungrounded/contradicted → High) row. No row was landed `Refined`/`Invalidated`, so the counterexample requirement does not apply. A7's honest scope note is exemplary. **Appendix B: PASS; one Low (A6, already dispositioned, no action).**

### Appendix C — SKILL-Fix Disposition

**N/A — no SKILL fixes were applied.** The SKILL prose held under exercise across all five scenarios; `out-of-scope-validation` was applied in preventive mode; the plan's pre-anticipated "small refusal-path SKILL edit" deviation budget line was not drawn on. Per the vacuous-satisfaction reasoning: **no failure observation → no fix → no re-run**. This is the audit-trail entry (present-and-N/A, not omitted). Corroborated independently: `git diff --stat -- .frameworks/` is empty for the phase commit; no `.frameworks/marketing/` file appears in `dec9590b`; the generator, evaluator (Phase Po vacuous-clean), and documentation handoffs all record zero SKILL edits. **Appendix C: N/A (vacuous), correct.**

### Appendix D — Spec-Level Acceptance Closure

**Criterion 10** (all five Phase 8 behavioural scenarios pass with verbatim recordings reconciled across the three layers) — **MET.** All five scenarios PASS; recordings verified verbatim against source (Appendix A.1); reconciled across generator → evaluator → reviewer with full count parity (A.5).

Behavioural corroboration of the criteria the scenarios exercise:
- **Criterion 3** (orchestrator: state summary + artefact excerpt + cadence status + one suggestion in a single response; zero-write; overdue outranks pending, paired with catch-up) — **corroborated** by scenario (a). Directly closed structurally at mf-4-review; scenario (a) confirms the runtime contract (four elements, no acknowledge-gate, zero-write, overdue-outranks, shame-free catch-up).
- **Criterion 4** (runner: two args singular / three repeatable; refuse instance-on-singular, require-on-repeatable; per-instance re-entry) — **corroborated** by scenario (d) (Branch 5/6 refusals + per-instance glob isolation + three routing options). Full artefact-close/commit path not driven (out of scenario scope) — closed structurally at mf-4-review.
- **Criterion 5** (review: pre-fill facts, ≤5 questions + rating, close month; quarterly decisions) — **partially corroborated** by scenario (b) (facts pre-fill + gate); the interview/close/rating path was intentionally stopped at the Phase 1→2 gate per scenario scope. Closed structurally at mf-5-review.
- **Criterion 6** (capacity push-back with named arithmetic; do-it-properly-or-not-at-all; input-based objectives) — **corroborated** by scenario (c) (named arithmetic ≈11h over, cost table + push-back verbatim). Sub-viability framing and input-based objectives were not separately driven — closed structurally at mf-2/mf-3 reviews.
- **Criterion 7** (new-cycle: derive cycle-id, at-most-one-active, pre-seed from prior quarterly reviews) — **corroborated** by scenario (e) (cycle-id `2027` derived; Gate-4 two-active refusal; quarterly `## Decisions` pre-seed via `seeded-from`). Closed structurally at mf-6-review.
Criteria 1, 2, 8, 9 are closed by earlier phases (mf-1 through mf-6 reviews) and are not this phase's surface.

**Cross-spec residue check.** `rg -F -l 'mf8-fixture' .frameworks/ .context/marketing/` → zero hits (exit 2). `.context/marketing/` and `.context/discovery/subjects/mf8-fixture/` absent. `git status` clean. No fixture leak, no concept the phase should have retired surviving anywhere. **Zero live hits — acceptance condition met.**

**Inheritance note (non-binding).** mf-review-full inherits this phase's closure. Criterion 10 is MET here; no criterion is left UNMET by Phase 8, so this phase leaves no blocker for the full-spec review. The A1/A5/A6/A7 verdicts confirmed grounded above are the AVL rows the closure audit will read.

---

## Recommendation: APPROVE

Phase 8 is sound. All five behavioural scenarios PASS with recordings that reconcile across all three layers; every load-bearing quote verifies byte-for-byte against source; gate polarity is correct in both directions; the throwaway fixtures are gone with zero residue; the four advanced AVL rows are grounded and the three non-closing rows carry honest dispositions; no out-of-scope blocker was caveated into a pass; and no SKILL fix was needed (correctly N/A). The single finding is a Low (A6's Scenario (a) clause names no numbered observation) that the evaluator already surfaced and the documentation step already dispositioned by folding the facts into the landed text — the row as landed is adequately grounded, so no review-fix action is required.

There are no Critical, High, or Medium findings. The two Low recommendations (mtime/`eza` prompt note; lessons-index weight reconciliation) are informational and belong to a governance pass or mf-review-full, not to a Phase 8 review-fix. This being the last phase review before full-spec closure, the clean behavioural-evidence reconciliation and grounded AVL closure are exactly what mf-review-full needs to inherit.

Recommend **APPROVE** with no required fixes; the two Low items may be carried as informational notes into the human-decision gate.
