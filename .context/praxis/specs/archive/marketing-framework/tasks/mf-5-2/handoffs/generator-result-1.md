# Generator Result — mf-5-2: `review` route SKILL

## What was implemented

Authored `.frameworks/marketing/routes/review/SKILL.md` — the marketing framework's cadenced-review route, invoked as `/marketing review {subject-id} {monthly|quarterly}`. The route is a phase-gated conversational session-skill: three phases each closed by the runner's verbatim canonical gate sentence, preceded by an anti-collapse preamble, run entirely on the main conversation thread with no subagent dispatch. It creates the period-named review file from the matching init template, pre-fills its `## Facts` from the tier below (facts only, no judgment), interviews the human for at most five judgment questions plus one numeric rating, writes the judgment sections, sets the close frontmatter, and commits.

The tier argument is a parameter that scopes the operation rather than a fork in the flow — mirroring how the runner parameterises by framework id and the orchestrator by the `repeatable` flag. Both tiers run the same three-phase machinery and the same facts-only pre-fill discipline; only the read surface (monthly reads the month's log + calendar; quarterly reads the quarter's logs, calendar, and monthly reviews), the template (init File 11 vs File 12), and the judgment-section set (quarterly adds `## Decisions`) differ. There is no per-tier branching of the flow; a compact Per-Tier Facilitator Notes section carries facilitation texture only, explicitly labelled as colour over the shared machinery, not a second copy of it.

The two survival-critical semantics are foregrounded per the spec's abandonment research: the monthly close makes the month's log immutable (achieved by writing this review's `completed:` frontmatter, never by editing the log file — single-writer clarity), and the shame-free gap-recovery path reviews the most recent due period properly and folds the gap into a three-line facts summary rather than enumerating, backfilling, or totalling missed periods.

### Period-derivation reconciliation (design note, not a deviation)

The prompt's Phase 1 baseline ("the earliest expected period ... that lacks a `completed:` value") and its gap-recovery directive ("review the most recent due period properly") govern two different cases and I reconciled them explicitly in the flow: when exactly one period is outstanding the earliest-outstanding derivation and the most-recent-due target coincide (there is only one), and when more than one period is outstanding the gap-recovery override redirects the target to the most recent due period with the gap folded into its `## Facts`. This is workable against the landed Phase 4 prose — the orchestrator's Element 3 catch-up-offer shape describes the same recovery — so no A5 deviation is recorded; the reconciliation is stated in Phase 1 and Element 5 so it is auditable rather than implicit.

## Files changed

- `/data/projects/wp-component-editor/.frameworks/marketing/routes/review/SKILL.md` — new file; the complete `review` route SKILL.

## Deviations

None. The task prompt pre-identified no deviation site, and none arose at runtime. The donor shape (`category-retrospective`), the init File 11/12 schemas, the runner's gate sentences and refusal contract, the orchestrator's Element 3 stub-discrimination and catch-up shape, the log SKILL's closed-month guard (which keys on this route's `completed:` frontmatter), and the calendar-piece / log / cycle.yaml read-surface schemas were all live-read and applied as specified. The mf-5-1 log SKILL and its passing `generator-result-1.md` handoff were both present and read; no missing-predecessor stop was triggered.

## Lessons Applied

**`cross-source-schema-parity` (weight 5).** Applied as the seven-row parity table realised as per-surface pin sentences plus pre-publish re-greps. This SKILL restates more canonical schemas than any other Phase 5 surface, so I drafted every schema restatement against the live canonical text (not memory), located anchors by heading, and let live files win. Pins landed: Element 1's pin sentence names init File 11 and File 12 plus the spec Data Models "Review files" row; Element 4 names the `## Decisions` line grammar's consumer (`new-cycle`) as a producer-consumer contract; the frontmatter keys, both period grammars, the two Facts-comment strings, and the Decisions grammar were all re-grepped verbatim post-authoring (counts in Acceptance Reasoning). Underscored-variant anti-finding grep returned zero for `what_worked`, `race_stage`, `top_3`, `provenance_citations`, `foundation_section`.

**`conversational-vs-autonomous` (weight 4).** Applied as the main-thread three-gate runtime with no subagent dispatch. The route embeds its entire facilitation (period-confirmation dialogue, facts pre-fill, five-question interview, close) as prose executed in the main conversation thread. Named explicitly in Philosophy ("You are a single-voice facilitator ... No sub-agents are spawned; this SKILL's prose is the route's runtime") and restated in Boundaries and the NOT-Do section. The lesson's counter-example (a workflow with autonomous sub-work to delegate) does not apply: a review has no autonomous sub-work — drawing out human judgment IS the task.

## Acceptance Reasoning

Every re-grep below was run against the live deliverable before these counts were written.

**Frontmatter field set.** Lines 1–8 carry `name: review`, `description` (with the five prescribed trigger phrases — "run monthly review", "run quarterly review", "/marketing review", "close out the month", "quarterly retrospective"), `argument-hint: <subject-id> <monthly|quarterly>`, `user-invocable: true`, `model: opus`.

**Heading spine (donor-mirrored).** `rg -n '^## '` returns, in order: Philosophy and Lifecycle Role; Context Loading on Startup; Pre-init Refusal; Phase-Gated Review Flow; The Seven-Element Contract; Per-Tier Facilitator Notes; Boundaries; What This Route Does NOT Do. Matches the donor spine (Per-Tier Facilitator Notes included as the optional per-tier section, carrying genuine facilitation texture that does not fit the flow).

**Five refusal branches + closing sentence.** Branch 1 (discovery foundation absent), Branch 2 (marketing tree absent), Branch 3 (subject not bootstrapped), Branch 4 (no active cycle), Branch 5 (tier argument missing or not `monthly`/`quarterly`, with a usage line naming both valid tiers). `rg -F -c "No review file was written."` returns 6 — one per branch (5) plus the one contract statement in the Pre-init intro paragraph. Each branch names its recovery slash command, creates no directory, and writes no stub. Branch ordering follows the runner: resource branches 1–4 first (most actionable error first), argument branch 5 last.

**Three verbatim gate sentences (count = 3).** `rg -F -c "Wait for user to explicitly approve moving forward"` returns 3. Phase 1 gate `"Wait for user to explicitly approve moving forward, then proceed to Phase 2."` (count 1), Phase 2 gate `"Wait for user to explicitly approve moving forward, then proceed to Phase 3."` (count 1), Phase 3 gate `"Wait for user to explicitly approve moving forward."` (bare, count 1). All byte-identical to the runner's canonical forms. The anti-collapse preamble phrase `"Do not collapse any gate into an autonomous transition"` is present (count 1), mirroring the runner's framing.

**Seven parity pins with per-pin re-grep results.**

1. Frontmatter keys + spines + comments (init Files 11/12 + spec Data Models): `period:` 3, `completed:` 12, `rating:` 5; monthly spine `## Facts` 6 / `## What worked` 4 / `## What didn't` 3 / `## Changes` 3 / `## Top 3 priorities` 3; quarterly `## Decisions` 7; comment strings `Facts only — no judgment` 1 and `each tier reads the tier below` 2 (both quoted verbatim from the templates). Pin sentence naming File 11 and File 12 present in Element 1 (`File 11` 2, `File 12` 2).
2. Decisions line grammar: `double-down | adjust | stop — {one-line rationale}` 2 (Phase 2 quarterly + Element 4), with the em dash matching File 12's byte form.
3. Period grammars + cadences + status: `{YYYY-MM}` 8, `{YYYY-Qn}` 4, `grace-days` 1 line (carrying both `grace-days: 7` and `grace-days: 14`), `monthly-review` 1, `quarterly-review` 1, `status:` 2 (`status: active` cycle-resolution).
4. Stub-vs-filled `completed:` discrimination + three-line catch-up + debt-ledger prohibition (orchestrator Element 3): stub discrimination stated in Phase 1 re-entry and Element 6; three-line catch-up in Phase 1 gap recovery and Element 5; debt-ledger prohibition ("does NOT enumerate ... does NOT create backfilled ... does NOT total up") in Element 5 and Boundaries.
5. Log heading + entry read surface (init File 10 + landed log SKILL): `## YYYY-MM-DD` 1, `- key: text` 1 (Phase 1 monthly pre-fill).
6. Calendar-piece frontmatter keys (init File 9): `publish:` 2, `race-stage` 1, `channel` 6, `pillar` 6, `status` covered — read in Phase 1 monthly pre-fill.
7. Verbatim gate sentences + anti-collapse + refusal contract (runner): counted above.

**≤5-questions-plus-1-rating cap named in flow AND contract.** Phase 2 ("at most **five judgment questions plus one numeric rating (1–10)** ... a hard cap, not a target") and Element 3 (its own section, "at most five judgment questions plus one numeric rating (1–10). The cap is hard, not a target"). Restated in NOT-Do ("Does not exceed five judgment questions plus one rating").

**Facts-only pre-fill with tier-below read surfaces.** Phase 1 and Element 2 both state facts-only, no judgment, and enumerate the tier-below surfaces: monthly → month's log + calendar pieces whose `publish` falls in period; quarterly → quarter's logs + calendar + monthly reviews inside the quarter. Thin-surface handling ("say so plainly in one line and pre-fill what exists — an empty month is evidence about the plan, never framed as failure") in both.

**Decisions grammar verbatim + consumer named.** Element 4 carries the verbatim grammar and names `new-cycle` as the consumer ("this route is the producer of the decision lines, `new-cycle` is the consumer"), framed explicitly as a producer-consumer contract. Quarterly-only enforcement stated in Phase 2, Element 4, Per-Tier Notes, and NOT-Do.

**Gap-recovery shape + zero missed-period enumeration.** Phase 1 gap-recovery paragraph and Element 5 both prescribe reviewing the most recent due period and folding the gap into a three-line `## Facts` summary, with the debt-ledger prohibition stated as a contract requirement. No enumeration of missed periods appears anywhere in the file.

**Stub re-entry + close semantics + single-writer clarity (never edits the log file).** Phase 1 re-entry resumes a `completed:`-empty stub (keep facts, refresh stale, do not recreate); Phase 3 and Element 6 state the monthly close = log immutability via the review's frontmatter write, achieved without ever editing the log file. "This route never edits the log file itself" and single-writer clarity appear in Phase 3, Element 6, Boundaries, and NOT-Do.

**Commit discipline.** Phase 3 and Element 7 specify staging only the single review file (`git add cycles/{cycle-id}/reviews/{monthly|quarterly}/{period}.md`), explicit prohibition of `git add .` / `-A` / globs, a message subject line naming subject + tier + period, a body summarising rating and (quarterly) decisions, the Co-Authored-By trailer, and hash capture surfaced in the close gate.

**Portability self-check.** `rg -F -ci` against `wp-component-editor`, `section-editor-kit`, `tom-hopkins`, and `\bsek\b` all return 0. All references use `{subject-id}` / `{cycle-id}` / `{period}` placeholders; no real domains or project-specific tooling commands appear. Phase Po satisfied.

## Process reflection

Written separately to `handoffs/process-reflection-generator.md`.
