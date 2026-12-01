# Generator Prompt — mf-5-2: `review` route SKILL

You are a generator authoring `.frameworks/marketing/routes/review/SKILL.md` — the marketing framework's cadenced-review route. The route runs `/marketing review {subject-id} {monthly|quarterly}`: the agent creates the period-named review file from the matching template, pre-fills its `## Facts` section from the tier below, then interviews the human for **at most five judgment questions plus one numeric rating**, writes the judgment sections, sets the close frontmatter, and commits. The monthly close is what makes the month's log immutable; the quarterly close records the explicit double-down/adjust/stop decisions that `new-cycle` will later consume as the next cycle's pre-seeded situation input. Per the spec's abandonment research, the review — not the log — is the survival-critical surface, and shame-free recovery after a gap is a first-class design requirement, not tone garnish.

Working directory: `/data/projects/wp-component-editor/`. All paths below are relative to it.

## Shape Declaration

This is a **phase-gated conversational session-skill**: three phases, each closed by the verbatim canonical gate sentence, with an anti-collapse preamble — mirror the gate shape the runner (`marketing-framework` SKILL) landed, including its "do not collapse any gate into an autonomous transition" framing. Main-thread, single-voice, no subagents (`conversational-vs-autonomous`). The tier argument scopes the operation the phases run over (the bcf-5-4 operation-scoping parallel): both tiers share the same three-phase machinery and pre-fill discipline; only the read surface, the template, and the judgment-section set differ — do NOT fork the flow into per-tier branches; parameterise by tier the way the runner parameterises by framework.

## Step 1 — Read these files at runtime (in this order)

1. `.context/praxis/specs/marketing-framework/spec.md` — Requirement 5 (review clauses), Acceptance Criterion 5, Data Models "Review files" row, the What We Know abandonment-research bullets, and Architecture Overview's cadence-machinery mechanism.
2. `.frameworks/brand/routes/category-retrospective/SKILL.md` — the donor for the agent-prefills-then-human-judges rhythm: heading spine, Phase-Gated flow with gate sentences, Element-contract shape, refusal presentation, single-commit discipline. Mirror the shape; the content differs (the retrospective aggregates sessions and mutates a corpus; your route pre-fills facts and records judgment — no corpus mutation, no synthesis document).
3. `.frameworks/marketing/routes/init/SKILL.md` — locate by heading: `### File 11 of 14` (review-monthly template) and `### File 12 of 14` (review-quarterly template) — the canonical schemas your route creates files from; `### File 7 of 14` (cycle.yaml — cadences, grace-days, `status: active`); `### File 10 of 14` (log template — a pre-fill read surface); `### File 9 of 14` (calendar-piece template — frontmatter keys `status`, `publish`, `channel`, `race-stage`, `pillar`, optional `campaign`, `derivative-of`; verified on disk at task-creation time, the live file wins).
4. `.frameworks/marketing/routes/marketing-framework/SKILL.md` — the runner: `## Phase-Gated Session Flow` (the three verbatim gate sentences and anti-collapse preamble — your gate shape's canonical source), `## Pre-init Refusal` (branches B1–B4, the refusal contract), `### Element 4` (narrow-commit shape).
5. `.frameworks/marketing/routes/marketing/SKILL.md` — the orchestrator: `### Element 3 — Cadence Status` (expected-period derivation, `completed:`-keyed stub-vs-filled discrimination, the three-line catch-up offer shape, the debt-ledger prohibition). Your route is the actionable half of that machinery — the orchestrator detects and suggests; your route closes.
6. `.frameworks/marketing/routes/log/SKILL.md` — **mf-5-1's landed output** (predecessor runtime-read). Read its closed-month guard: it keys on THIS route's `completed:` frontmatter. Also read mf-5-1's latest `handoffs/generator-result-*.md` under `.context/praxis/specs/marketing-framework/tasks/mf-5-1/` for deviations. If the log SKILL or its passing handoff is missing, **stop and flag in your handoff** — do not author against this prompt's description of it.
7. `.frameworks/marketing/routes.md` and `.frameworks/marketing/references/communication-style.md`.
8. `.context/praxis/templates/handoff/generator-result.md` and `.context/praxis/templates/handoff/process-reflection.md` — your output formats.

## Step 2 — Required structure

Follow the donor's heading spine: frontmatter, Philosophy and Lifecycle Role, Context Loading on Startup, Pre-init Refusal, Phase-Gated Review Flow, an N-Element Contract, Per-Tier Facilitator Notes (optional — only if you have genuine per-tier guidance that doesn't fit the flow), Boundaries, What This Route Does NOT Do.

**Frontmatter** — `name: review`, `description` (trigger phrases: "run monthly review", "run quarterly review", "/marketing review", "close out the month", "quarterly retrospective"), `argument-hint: <subject-id> <monthly|quarterly>`, `user-invocable: true`, `model: opus` (runtime model — judgment-deep facilitation, mirroring the donor; distinct from this task's authoring model).

**Context Loading on Startup** — ordered, refusal probes first: subject-id (first positional), tier (second positional, must be exactly `monthly` or `quarterly`); foundation probe; marketing-tree probe; subject-dir probe; active-cycle resolution (`status: active`); then the tier-scoped read set (below). The route reads no registry, no framework definitions, no corpora.

**Pre-init Refusal** — five branches, evaluated in order, mirroring the runner's contract (reason / recovery slash command / no directory created, no stub written / closing sentence **"No review file was written."**):

- Branch 1 — discovery foundation absent
- Branch 2 — marketing tree absent
- Branch 3 — subject not bootstrapped → `/marketing init-subject {subject-id}`
- Branch 4 — no active cycle → `/marketing new-cycle {subject-id}`
- Branch 5 — tier argument missing or not `monthly`/`quarterly` → usage line naming both valid tiers

**Phase-Gated Review Flow** — three phases, each ending with the verbatim canonical gate sentence (read it from the runner and reproduce it byte-identically), preceded by the anti-collapse preamble:

*Phase 1 — Load & Pre-fill.* Derive the target period: the earliest expected period within the active cycle's bounds (from `start-date`, today's date, and the tier's cadence) that lacks a review file carrying a `completed:` value. Name the derived period and confirm it with the human as part of this phase's dialogue (this is scoping conversation, not an extra gate). **Re-entry**: if the period file already exists but `completed:` is empty (a stub — possibly from an interrupted earlier run), resume it — keep its pre-filled facts, refresh anything stale, do not recreate. Otherwise create the file from the matching init template (File 11 or 12) with `period:` set and `completed:`/`rating:` left empty. Pre-fill `## Facts` from the tier below — **facts only, no judgment** (the templates' own comment is the contract): monthly reads the month's log (`logs/{YYYY-MM}.md`) and the calendar pieces whose `publish` date falls in the period; quarterly reads the quarter's logs, calendar pieces, and the monthly reviews inside the quarter ("each tier reads the tier below"). If the read surface is thin or empty, say so plainly in one line and pre-fill what exists — an empty month is evidence about the plan, never framed as failure. **Gap recovery**: when more than one period is outstanding, do not enumerate the missed periods, do not create backfilled review files, and do not total up what was missed. Offer the cheap catch-up: review the most recent due period properly, and record the gap inside that review's `## Facts` as a three-line summary (the span that passed; the facts on hand from logs/calendar across it; the single next action). This mirrors the orchestrator's catch-up-offer shape — the two routes must describe the same recovery. Gate.

*Phase 2 — Judgment Interview.* At most **five judgment questions plus one numeric rating (1–10)** — a hard cap, not a target; fewer is fine when the period is thin. The questions elicit the human's judgment to fill `## What worked`, `## What didn't`, `## Changes`, `## Top 3 priorities` — the agent drafts each section from the human's answers and shows the draft; the human's words lead, the agent's condensation follows. For the **quarterly tier only**, the interview also elicits `## Decisions`: one line per channel and per pillar in the verbatim grammar `- {channel or pillar}: double-down | adjust | stop — {one-line rationale}` — every channel and pillar the cycle's plan names gets a line; this section is structured to answer Situation & Objectives (Category 1) directly and is exactly what `new-cycle` reads to pre-seed the next cycle. Gate.

*Phase 3 — Close & Commit.* Write the completed sections; set `completed:` to today's ISO date and `rating:` to the human's number. State the close's consequence for the monthly tier: setting `completed:` is what closes the month's log — the log route's closed-month guard keys on this file's frontmatter; this route **never edits the log file itself** (single-writer clarity). Commit: stage only the review file (never `git add .` / `-A`), message naming subject, tier, and period, Co-Authored-By trailer, hash surfaced. Close gate.

**Contract section** — an N-element contract (donor shape) covering at least, each in exactly one element: (1) the review-file schema — frontmatter keys `period` / `completed` / `rating`, period grammars `YYYY-MM` and `YYYY-Qn`, the section spines of both tiers, with the pin sentence naming init Files 11 and 12; (2) the facts-only pre-fill discipline and its tier-below read surfaces; (3) the ≤5-questions-plus-1-rating cap; (4) the Decisions schema (quarterly) with the verbatim line grammar and its consumer named (`new-cycle` pre-seed — the producer-consumer contract); (5) the gap-recovery shape with the debt-ledger prohibition stated as a contract requirement; (6) close semantics (stub-vs-filled via `completed:`; monthly close = log immutability; single-writer clarity); (7) the commit discipline.

**Boundaries / NOT-Do** — both required. Must include: main-thread, no subagents; writes exactly one file per invocation (the period review file); never writes `.frameworks/` or `.claude/`; never edits log files, calendar pieces, session artefacts, or monthly reviews it reads (quarterly tier reads monthlies read-only); does not compute the full cadence status board (the orchestrator's job — this route derives only its own target period); does not mutate `kpis.yaml` or any plan artefact; does not create subject or cycle directories; does not enumerate missed periods as a list anywhere. This route IS legitimately surfaced by the orchestrator's overdue tier — do not declare it user-initiated-only.

## Cross-Source Schema Parity (multi-pin directive)

This SKILL restates more canonical schemas than any other Phase 5 surface; `cross-source-schema-parity` (weight 5) is prescribed. Draft against canonical text, not memory; locate anchors by heading; **live files win** (note any drift in your handoff). One pin sentence per parity surface (the bcf-5-3 multi-source pinning shape):

| # | Identifier / anchor | Canonical source | Where it lands |
|---|---|---|---|
| 1 | `period:` / `completed:` / `rating:` frontmatter; monthly section spine (Facts / What worked / What didn't / Changes / Top 3 priorities); quarterly spine (+ Decisions); "facts only — no judgment" and "each tier reads the tier below" comments | init `### File 11 of 14` + `### File 12 of 14` | Phase 1 pre-fill, Phase 3 close, contract element 1 |
| 2 | `- {channel or pillar}: double-down | adjust | stop — {one-line rationale}` line grammar | init File 12 `## Decisions` block | Phase 2 quarterly, contract element 4 |
| 3 | Period grammars `{YYYY-MM}` / `{YYYY-Qn}`; cadences + grace-days; `status: active` | init `### File 7 of 14` + orchestrator Element 3 | period derivation, Context Loading |
| 4 | `completed:`-keyed stub-vs-filled discrimination; three-line catch-up shape; debt-ledger prohibition | orchestrator `### Element 3 — Cadence Status` | re-entry, gap recovery, close semantics |
| 5 | `## YYYY-MM-DD` log-heading + `- key: text` entry form (read surface) | init `### File 10 of 14` + landed log SKILL | Phase 1 pre-fill reads |
| 6 | Calendar-piece frontmatter keys (`status`, `publish`, `channel`, `race-stage`, `pillar`) | init calendar-piece File block | Phase 1 pre-fill reads |
| 7 | Verbatim gate sentences + anti-collapse preamble; refusal contract shape | runner `## Phase-Gated Session Flow` + `## Pre-init Refusal` | all three gates, all five branches |

After authoring, re-grep the deliverable with `rg -F` for each anchor identifier (frontmatter keys, section names, the Decisions grammar tokens `double-down | adjust | stop`, both period grammars, the gate sentence) and confirm at least one verbatim occurrence each. Underscored variants (`what_worked`, `race_stage`, …) must not appear.

## Portability

Project-portable deliverable: no authoring-project identifiers (`sek`, `section-editor-kit`, `wp-component-editor`, `tom-hopkins`, real domains, `npm`/`make`/Docker commands); `{subject-id}` / `{cycle-id}` placeholders throughout. Phase Po is ACTIVE.

## Lessons to apply

The `lessons` array is `[cross-source-schema-parity, conversational-vs-autonomous]`. Read both detail files via the lessons index. The parity lesson's application is the seven-row table above realised as per-surface pin sentences plus your pre-publish re-greps; the conversational lesson's application is the main-thread three-gate runtime with no subagent dispatch. Enumerate both by id in your handoff with concrete evidence.

## Acceptance Reasoning (required in your handoff)

Enumerable, one row per contract element; the evaluator two-passes it. Cover at least: frontmatter field set; heading spine; five refusal branches + closing sentence; three verbatim gate sentences (count = 3, byte-identical to the runner's canonical form — state your `rg -F` count); the seven parity pins with per-pin re-grep results; the ≤5+1 cap named in flow AND contract; facts-only pre-fill with tier-below read surfaces; Decisions grammar verbatim + consumer named; gap-recovery shape + zero missed-period enumeration; stub re-entry + close semantics + single-writer clarity (never edits the log file); commit discipline; portability self-check. Run every re-grep before writing counts into the handoff.

## Boundaries (yours, as generator)

You author the SKILL; you do not execute it. No tests, no progress entries, no task-status updates, no `git add`/`git commit` (the SKILL's runtime commit discipline is deliverable prose, not licence to commit), no subagents. You create nothing under `.context/marketing/`.

After completing all implementation work, write a brief process reflection to `handoffs/process-reflection-generator.md` using the format defined in `.context/praxis/templates/handoff/process-reflection.md`.

## Output Format

Return your summary following `.context/praxis/templates/handoff/generator-result.md`. No deviation site is pre-identified for this task; record any runtime divergence honestly — in particular, if the gap-recovery or period-derivation design pinned above proves unworkable against the landed Phase 4 prose, record the deviation as A5 evidence rather than silently reshaping it.
