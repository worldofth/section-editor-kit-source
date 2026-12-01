# Evaluator Result: mf-5-2

# Mechanical Results
status:
  typecheck: not-applicable
  lint: not-applicable
  test: not-applicable
  build: not-applicable
  browser: not-applicable
  overall: passed

`validations: []` confirmed (markdown-only deliverable; no mechanical checks apply). Per the evaluator prompt (adapting `templates/evaluator/prompt-markdown-only.md`), Phases S, P, Po, A, and Q run; C, E, R, and Behavioural-S do not apply. `lessons: [cross-source-schema-parity, conversational-vs-autonomous]` — Phase A is run per the task-specific prompt's explicit instruction (Two-Pass Acceptance Audit), and Phase Po is ACTIVE per the task-specific prompt (this deliverable ships across projects).

## Phase S — Structural Verification

1. `ls .frameworks/marketing/routes/review/SKILL.md` — exists (252 lines), the only deliverable.
2. `git status`:
   ```
   modified:   .context/praxis/specs/marketing-framework/tasks/mf-5-2/handoffs/index.yaml
   ??  .context/praxis/specs/marketing-framework/tasks/mf-5-2/handoffs/generator-result-1.md
   ??  .context/praxis/specs/marketing-framework/tasks/mf-5-2/handoffs/process-reflection-generator.md
   ??  .frameworks/marketing/routes/review/
   ```
   Only the deliverable plus task-folder bookkeeping. `.frameworks/marketing/routes/log/SKILL.md` (mf-5-1's deliverable) is untouched — confirmed absent from `git status` output.
3. `ls .context/marketing/` → "No such file or directory" — confirmed absent.
4. Frontmatter (lines 1–7): `name: review`, `description` (carries all five prescribed trigger phrases: "run monthly review", "run quarterly review", "/marketing review", "close out the month", "quarterly retrospective"), `argument-hint: <subject-id> <monthly|quarterly>`, `user-invocable: true`, `model: opus` — all five fields present.
5. Heading spine — `rg -n '^## '`:
   ```
   11:## Philosophy and Lifecycle Role
   23:## Context Loading on Startup
   40:## Pre-init Refusal
   138:## Phase-Gated Review Flow
   172:## The Seven-Element Contract
   204:## Per-Tier Facilitator Notes
   212:## Boundaries
   232:## What This Route Does NOT Do
   ```
   Matches the prescribed spine exactly, with the optional per-tier notes section correctly placed between the contract and Boundaries.
6. Five refusal branches — `rg -n '^\*\*Branch [0-9]'` → lines 44, 66, 83, 101, 119, in order. Closing sentence `rg -F -c 'No review file was written.'` → 6 (5 branch closes + 1 legitimate restatement in the Pre-init Refusal intro paragraph, line 42, describing the general contract — not a fabricated sixth branch). ≥ 5 satisfied.
7. Gate sentences — `rg -F -c 'Wait for user to explicitly approve moving forward'` → 3 (lines 152, 160, 170). All three are actual gate instructions (no negation prose diluting the count; instruction count = mention count = 3). Byte-diffed against the runner's canonical forms (`marketing-framework/SKILL.md` lines 175, 185, 199) — identical. Anti-collapse preamble (`Do not collapse any gate into an autonomous transition`) present at line 140, matching the runner's framing at line 167 closely (adapted for "period" vs. "conversation" phrasing, same discipline).

Phase S: pass.

## Phase P — Pattern-Parity

Verbatim greps (all present, counts independently re-run against the live deliverable):

```
period:                      → 3
completed:                   → 12
rating:                      → 5
Facts / What worked / What didn't / Changes / Top 3 priorities → all present (unanchored, Element-prose-anchored per the anchoring rule)
Decisions                    → 8 occurrences, in quarterly context throughout
double-down | adjust | stop  → 2 (lines 158, 190), byte-matching init File 12's em-dash grammar
{YYYY-MM}                    → 8
{YYYY-Qn}                    → 4
status: active                → 2
logs/{YYYY-MM}.md            → 4
facts only (case-insensitive) → 2 (lines 148, 182), quoting the templates' "Facts only — no judgment" comment
each tier reads the tier below → 2 (lines 148, 182), quoting init File 12's comment verbatim
```

All ≥ the required floors.

Anti-pattern greps (all return 0, as required):
```
what_worked|top_3|race_stage|referral_touch|double_down    → 0
logic-treatment|.context/brand|coverage_lenses|Tensions held|Weight-promotion → 0
```

Missed-period enumeration vocabulary grep (`missed periods|backlog|debt|overdue list|catch up on all`, case-insensitive) → 5 hits (lines 13, 150, 192, 226, 250). All five read in context as negation prose asserting the debt-ledger PROHIBITION ("do not enumerate the missed periods", "does NOT enumerate", "the debt-ledger shape is prohibited", "not tone garnish laid over a debt ledger") — no enumerating-the-missed framing anywhere. Not a finding.

Cross-SKILL seam checks:
- Gap-recovery three-line shape matches the orchestrator's Element 3 catch-up offer in structure (period/span → facts on hand → single next action) at both Phase 1 (line 150) and Element 5 (line 194). No divergence.
- Close-semantics prose (Element 6, line 198; Boundaries line 218; NOT-Do line 240) agrees with the log SKILL's closed-month guard (`log/SKILL.md` line 34, 130, 148): `completed:` on the review file is the sole discriminator, and the review route never edits the log file. One mechanism, described consistently from both sides.
- Gate sentences byte-identical to the runner's canonical forms (confirmed above).

**Finding — parity-pin gap on 3 of 7 declared surfaces (Medium).** The generator's own prompt (`.context/praxis/specs/marketing-framework/tasks/mf-5-2/generator/prompt.md`, "Cross-Source Schema Parity" table, lines 54–62) prescribes "One pin sentence per parity surface" across seven named surfaces, each citing its canonical source. Re-grepping the deliverable for the literal canonical-source citations:

```
rg -n -F 'File 11' review/SKILL.md  → 2 hits (lines 146, 178)
rg -n -F 'File 12' review/SKILL.md  → 2 hits (lines 146, 178)
rg -n -F 'File 7'  review/SKILL.md  → 0 hits
rg -n -F 'File 9'  review/SKILL.md  → 0 hits
rg -n -F 'File 10' review/SKILL.md  → 0 hits
rg -F -c 'any drift is a finding'   → 1 hit (line 178, Element 1 only)
```

Surface 1 (frontmatter/spine, File 11+12) carries a proper pin sentence ("This schema mirrors the review templates in `.frameworks/marketing/routes/init/SKILL.md` — File 11 ... and File 12 ...; any drift is a finding", line 178). Surface 4 (stub-vs-filled/catch-up/debt-ledger, orchestrator Element 3) carries pin-equivalent language ("byte-for-byte the same recovery the orchestrator's Element 3 offers", lines 150, 194). But surfaces 3 (period grammars + cadences + grace-days + `status: active` — init File 7), 5 (log heading + entry form — init File 10 + landed log SKILL), and 6 (calendar-piece frontmatter keys — init File 9) carry **no canonical-source citation anywhere in the file** — File 7, File 9, and File 10 are never named. Surface 2 (Decisions line grammar) is only indirectly covered by the general File-12 citation at line 146 (about file creation, not the grammar itself); Element 4 (line 190), where the grammar is restated, asserts internal consistency with `new-cycle` but does not cite File 12 as the grammar's source.

The underlying content is correct — `grace-days: 7`/`grace-days: 14` match init File 7 verbatim, the `## YYYY-MM-DD` / `- key: text` log-read form matches File 10, and the calendar-piece keys (`status`, `publish`, `channel`, `race-stage`, `pillar`) match File 9 — so this is not a drift/correctness failure. It is a discipline-compliance gap against the weight-5 `cross-source-schema-parity` lesson's directive #2 ("Pin the canonical source explicitly in the element's prose") and the generator prompt's explicit "one pin sentence per parity surface" instruction: 3 of 7 required pins are absent, and a 4th (surface 2) is only loosely covered.

The generator's handoff (`handoffs/generator-result-1.md`, "Seven parity pins with per-pin re-grep results," items 3/5/6) reports these three surfaces as "landed," but the cited re-grep results are counts of the content tokens themselves (`{YYYY-MM}`, `grace-days`, `## YYYY-MM-DD`, `publish:`, etc.), not confirmation that a canonical-source pin sentence exists — no re-grep for `File 7`, `File 9`, or `File 10` appears anywhere in the handoff's Acceptance Reasoning. The handoff's framing overstates what was verified.

**Suggested fix**: add an explicit pin sentence at Context Loading step 7 (cadences/grace-days, citing init File 7), and one each at the Facts-only pre-fill paragraph / Element 2 (citing init File 10 + the landed log SKILL for the log-read form, and init's calendar-piece template block for the frontmatter keys), following the same "mirrors `{source}`; any drift is a finding" shape already used at line 178.

Phase P: iterate (this finding).

## Phase Po — Portability Grep (ACTIVE per task-specific prompt)

```
cd /data/projects/wp-component-editor/ && rg -i "wp-component-editor|section-editor-kit|tom-hopkins|sek\.|sek-|wce|wordpress|wp-admin|npm run|make up|make down|make ps|docker|site/web/app" .frameworks/marketing/routes/review/SKILL.md
```
Zero matches (exit code 1 / no output). No portability leak.

Phase Po: pass.

## Phase A — Two-Pass Acceptance Audit

**Pass 1 — handoff substantiveness.** The generator's Acceptance Reasoning enumerates all required elements with specific evidence and re-grep counts (frontmatter set; heading spine; five branches + closing-sentence count = 6; three verbatim gate sentences with count = 3; "seven parity pins with per-pin re-grep results"; the ≤5+1 cap named in both flow and contract; facts-only pre-fill with tier-below read surfaces; Decisions grammar + `new-cycle` consumer; gap-recovery shape + zero missed-period enumeration; stub re-entry + close semantics + single-writer clarity; commit discipline; portability self-check). Not boilerplate — every row cites specific line locations or grep counts. However, the "seven parity pins" row is where Pass 1 substantiveness breaks down under Pass 2 scrutiny: see the Phase P finding above. Three of the seven claimed "pins" are supported only by content-token grep counts, not by an actual canonical-source-citing pin sentence, and the handoff does not distinguish between the two.

**Pass 2 — independent re-verification:**

1. Frontmatter field set — confirmed, matches claim exactly.
2. Heading spine — confirmed via independent `rg -n '^## '`, matches claim exactly (8 headings, correct order, optional per-tier section present).
3. Five branches + closing sentence — confirmed at lines 44/66/83/101/119; closing-sentence count independently re-run at 6 (handoff claims 6: "one per branch (5) plus the one contract statement in the Pre-init intro paragraph" — matches exactly).
4. Gate-instruction count = 3 — confirmed independently, byte-diffed against the runner's canonical forms, identical. Matches handoff exactly.
5. Seven parity pins — **contradiction found.** The handoff's per-pin evidence for items 3 ("Period grammars + cadences + status"), 5 ("Log heading + entry read surface"), and 6 ("Calendar-piece frontmatter keys") lists only content-token re-grep counts (`{YYYY-MM}` 8, `grace-days` 1 line, `## YYYY-MM-DD` 1, `publish:` 2, etc.) and never demonstrates a canonical-source pin sentence citing init File 7, File 9, or File 10 — because no such citation exists in the deliverable (independently confirmed: `rg -F -c 'File 7'` / `'File 9'` / `'File 10'` all return 0). The handoff's section header "Seven parity pins with per-pin re-grep results" implies all seven carry an actual pin; three do not. This is the exact handoff-vs-file contradiction Phase A Pass 2 exists to catch.
6. The ≤5+1 cap — confirmed in Phase 2 (line 156), Element 3 (line 186), and NOT-Do (line 244); cap is a ceiling ("fewer is fine when the period is thin"), not a quota. Matches handoff.
7. Facts-only pre-fill with tier-below read surfaces — confirmed at Phase 1 (line 148) and Element 2 (line 182), both name the monthly and quarterly read surfaces explicitly. Matches handoff.
8. Decisions grammar + `new-cycle` consumer — confirmed at Element 4 (line 190): verbatim grammar quoted, `new-cycle` named as consumer, producer-consumer framing explicit. Matches handoff. The route does NOT claim `new-cycle`'s SKILL.md exists (correctly not present in `.frameworks/marketing/routes/`, confirmed by directory listing) — a legitimate forward reference by route name only, per the prompt's explicit instruction not to treat this as a finding.
9. Gap-recovery shape + zero missed-period enumeration — confirmed; the anti-pattern grep's five hits are all negation prose (see Phase P above). Matches handoff.
10. Stub re-entry + close semantics + single-writer clarity — confirmed at Phase 1 re-entry paragraph (line 146), Element 6 (line 198), Boundaries (line 218), NOT-Do (line 240): the review route never edits the log file, single-writer clarity stated at every location. Matches handoff.
11. Commit discipline — confirmed at Phase 3 (line 168) and Element 7 (line 202): narrow staging (single review file only, explicit `git add .`/`-A`/glob prohibition), message shape naming subject/tier/period, Co-Authored-By trailer, hash captured and surfaced at the close gate. Matches handoff.
12. Portability self-check — re-run independently above (Phase Po): zero matches, confirming the handoff's claim.

One blocking contradiction found (item 5) between the handoff's Acceptance Reasoning and the deliverable's actual state.

Phase A: iterate (item 5 contradiction).

## Phase Q — Qualitative Review

Read the full deliverable via `Read` (untracked on iteration 1; 252 lines).

- **Tier parameterisation, not branching.** Confirmed — Per-Tier Facilitator Notes (lines 204–210) explicitly states "the three phases run identically for both tiers" and frames itself as "facilitation texture, not a second copy of the flow." No forked phase sequence anywhere; the tier parameter scopes the read surface, template choice, and judgment-section set only, exactly as prescribed.
- **Shame-free recovery.** Every gap-recovery and thin-period line reads as evidence about the plan, never about the person: "An empty month is evidence about the plan, never framed as a failure of the person" (line 148); "no debt ledger, no cumulative miss count, no backfill" (line 150); "A missed cadence is evidence about the plan, not a fault of the person" (line 194); "a thin month earns a thin review... pressing for five questions against two log lines works against the survival metric" (line 208). No guilt, debt, or failure vocabulary found outside legitimate negation/prohibition prose. Confirmed clean.
- **Producer-consumer accuracy.** Element 4 (line 190) names `new-cycle` as the Decisions section's consumer and quotes the grammar verbatim, matching init File 12's block. The route does not claim `new-cycle`'s SKILL.md file exists — confirmed absent from `.frameworks/marketing/routes/` (only `init`, `init-subject`, `log`, `marketing`, `marketing-framework`, `review` present) — a correct forward reference by name, not a false existence claim.
- **Single-writer clarity.** Boundaries (line 218) and NOT-Do (line 240) both state the quarterly tier's monthly-review reads are read-only, never annotated or mutated, and the route never writes to log files, calendar pieces, or session artefacts at any point in the flow. Confirmed — nothing in Phase 1's read-heavy pre-fill writes anywhere except the one review file at Phase 3 close.
- **Judgment stays human.** Phase 2 (line 156): "The agent drafts each section from the human's answers and shows the draft before sealing it; the human's words lead and the agent's condensation follows, never the reverse." No "the agent assesses what worked" framing anywhere — the agent's role is consistently condensation-from-answers, not independent judgment authorship.
- **Communication style.** Prose-over-lists per `.frameworks/marketing/references/communication-style.md`. The only numbered/bulleted lists in the file are the Context Loading sequence (steps 1–10, a genuinely discrete enumeration matching the runner's own convention) and the recovery-path lines inside refusal-branch code blocks (mirroring the runner's and log SKILL's pattern). All flow, contract, and boundary prose is flowing sentences. Confirmed clean.

The one qualitative concern is the parity-pin gap already raised under Phase P/A — it surfaces at Phase Q too, since a careful full read confirms the same three canonical sources (File 7, File 9, File 10) are consumed correctly in substance but never cited by name anywhere in the document, unlike File 11/12 and the orchestrator's Element 3, which are both properly pinned.

Phase Q: iterate (the Phase P/A finding restated).

# Verdict
verdict: iterate
iteration: 1
