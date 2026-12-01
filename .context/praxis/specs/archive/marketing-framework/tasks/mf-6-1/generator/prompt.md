# Generator Prompt — mf-6-1: `new-cycle` route SKILL

You are a generator authoring `.frameworks/marketing/routes/new-cycle/SKILL.md` — the marketing framework's cycle-rollover route. The route's runtime is a **short conversational bootstrap**: the user invokes `/marketing new-cycle {subject-id}`, answers one horizon question (6 or 12 months), and the route derives the cycle-id, creates the cycle skeleton under `subjects/{subject-id}/cycles/{cycle-id}/`, and — when a prior cycle exists — reads the closing cycle's quarterly-review `## Decisions` sections, surfaces them as the new cycle's situation starting-point, records the seed provenance, and closes the prior cycle. Rollover is a deliberate route action, not an implicit mutation: this route is the only place a cycle is ever created or closed.

Working directory: `/data/projects/wp-component-editor/`. All paths below are relative to it.

## Shape Declaration (read first)

This is a **conversational bootstrap route with no phase gates** — the `init-subject` shape (one decision, then deterministic scaffold), NOT a session-skill:

- **No phase gates.** Zero verbatim gate sentences ("Wait for user to explicitly approve moving forward...") anywhere in the SKILL. Requirement 11's contract is directional both ways: gated routes carry the verbatim sentences, lightweight routes carry none. The evaluator sweeps for this with a negation-prose-aware grep — your SKILL may *name* the absence of gates in its Boundaries prose, but must not contain a gate instruction.
- **One question, then mechanics.** Invoke → gates → ask the horizon (start date defaults to today, confirmed in the same exchange) → derive → present what will be created (and, on rollover, the carried-forward decisions and what will be closed) → write + commit on the user's short affirmative → success report. Confirmations inside this single exchange are fine; ceremony between steps is not.
- **Main-thread conversational runtime.** Single-voice facilitation, no subagents. The SKILL's prose IS the runtime; Phase 8 behavioural validation (scenario e — cycle rollover pre-seeding) records verbatim from it.

## Step 1 — Read these files at runtime (in this order)

1. `.context/praxis/specs/marketing-framework/spec.md` — Requirement 6, Acceptance Criterion 7, the Data Models tree (the cycle subtree this route creates) and cycle.yaml schema row, and the Architecture Overview's "The cycle is the data model's new axis" paragraph (rollover-as-deliberate-action, two evolution loops).
2. `.frameworks/marketing/routes/init-subject/SKILL.md` — the nearest landed sibling: heading spine (Lifecycle Role → Argument Contract → Context Loading → Pre-Flight Gates → creation step → Verification and Success Report → Boundaries → NOT-Do), gate presentation, skeleton-creation and verification-table shape. Mirror the shape; the content is this route's own.
3. `.frameworks/marketing/routes/init/SKILL.md` — locate `### File 7 of 14` (cycle.yaml — the canonical schema for the file this route writes; every key, the cadence defaults, and the `seeded-from` comment) and `### File 8 of 14` (kpis.yaml — the register whose stub this route writes). Also locate `### File 12 of 14` (review-quarterly — the init-template canonical for the Decisions grammar).
4. `.frameworks/marketing/routes/review/SKILL.md` — the **producer** of what this route consumes. Read the Element that owns the quarterly `## Decisions` section (search for "Decisions"; it is near line 190) and the Phase 2 quarterly-tier prose (near line 158). Quote the line grammar from here — this is the runtime canonical. Also note the stub-vs-filled discriminator (non-empty `completed:` frontmatter) and the review file paths (`reviews/quarterly/{YYYY-Qn}.md`).
5. `.frameworks/marketing/routes/log/SKILL.md` — `## Pre-init Refusal`: the settled refusal-branch ordering and reason/recovery/no-write shape your gates mirror (foundation absent → marketing tree absent → subject not bootstrapped).
6. `.frameworks/marketing/routes.md` — the new-cycle catalogue entry: slash-command form, the cycle-id derivation summary (`{YYYY}-{h1|h2}` / `{YYYY}`), and the trigger phrases. Your SKILL must agree with this entry byte-for-byte on the derivation grammar.
7. `.frameworks/marketing/references/communication-style.md` — prose-over-lists convention; applies to the SKILL you write and the dialogue it prescribes.
8. `.context/praxis/templates/handoff/generator-result.md` and `.context/praxis/templates/handoff/process-reflection.md` — your output formats.

If the review SKILL or init-subject SKILL is missing from the paths above, stop and flag in your handoff — do not improvise from this prompt's description of them.

## Step 2 — Required structure

Follow init-subject's heading spine. The SKILL must carry:

**Frontmatter** — `name: new-cycle`, `description` (with trigger phrases: "start a new cycle", "roll over the cycle", "begin next cycle", "new marketing cycle", "close this cycle and start the next" — keep parity with the routes.md entry), `argument-hint: <subject-id>`, `user-invocable: true`, `model: sonnet` (runtime model — mechanical derivation and scaffold, not deep judgement; distinct from this task's authoring model).

**Lifecycle Role** — cycles are the data model's axis: all plan artefacts, calendar, logs, and reviews live under the cycle; at most one cycle per subject is `status: active`; rollover is deliberate; the quarterly review's decisions become the next cycle's pre-seeded situation input, closing the plan-evolution loop (which shares no machinery with corpus evolution).

**Argument Contract** — one positional, `{subject-id}`. No horizon argument: the horizon is asked conversationally (it is a decision worth one direct question, not a flag to remember).

**Context Loading** — ordered loads with gate probes first: foundation probe; marketing-tree probe; subject-dir probe; cycle-state read (glob `subjects/{subject-id}/cycles/*/cycle.yaml`, read each `status:` — this yields the active cycle if any, the most recent prior cycle, and the corrupted-state signal); for the pre-seed source, the filled quarterly reviews of the seed cycle (glob `reviews/quarterly/*.md`, keep files whose `completed:` frontmatter carries a value). The route reads no registry, no framework definitions, no corpora, no calendar, no logs.

**Pre-Flight Gates** — five gates, each creating nothing, writing nothing, naming the recovery action, and closing with the sentence **"No cycle was created."**:

- **Gate 1 — discovery foundation absent** (`.context/discovery/subjects/{subject-id}/foundation.md` missing)
- **Gate 2 — marketing tree absent** (`.context/marketing/` missing or empty → `/marketing init`)
- **Gate 3 — subject not bootstrapped** (`subjects/{subject-id}/` missing → `/marketing init-subject {subject-id}`)
- **Gate 4 — corrupted cycle state** (two or more cycles carry `status: active` — the invariant is broken; name the offending cycle.yaml files and leave resolution with the user; the route never picks a winner on its own authority)
- **Gate 5 — cycle-id collision** (the derived cycle-id already exists as a directory — this gate necessarily fires *after* the horizon exchange; name the existing cycle and its status, and leave the choice with the user)

There is **no** "no active cycle" gate: the absence of any prior cycle is this route's normal cycle-one path, and the absence of an *active* cycle with closed priors is the normal post-close rollover path. Mirror the log route's reason/recovery/no-write gate shape; do not copy brand-route paths.

**The Horizon Exchange** — one question: 6 or 12 months. The start date defaults to today and is confirmed in the same exchange (the user may name a different start date; accept it without ceremony). Then derive:

| Horizon | Start month | Cycle-id |
|---|---|---|
| 12 months | any | `{YYYY}` |
| 6 months | January–June | `{YYYY}-h1` |
| 6 months | July–December | `{YYYY}-h2` |

`{YYYY}` is the start date's year; `end-date` is start-date plus the horizon. The two canonical statements of this grammar differ in surface form but not meaning: init File 7's cycle-id comment states it expanded (`{YYYY}-h1 | {YYYY}-h2` for a 6-month horizon; `{YYYY}` for 12-month) while the routes.md entry states it collapsed (`{YYYY}-{h1|h2}` / `{YYYY}`). Use File 7's expanded form in your table and prose — that is the byte-target; agreement with routes.md is semantic, not byte-level.

**Rollover and Pre-Seed** (runs only when a prior cycle exists) — the seed cycle is the active cycle if one exists, otherwise the most recent prior cycle by cycle-id ordering (lexicographic order is chronological by construction — a year cycle and its own half-cycles never coexist). The mechanism, human-ratified at task creation:

1. Read the seed cycle's **filled** quarterly reviews only (non-empty `completed:` frontmatter — an unfilled stub contributed no decisions). From each, parse the `## Decisions` section's lines, which carry the verbatim grammar `- {channel or pillar}: double-down | adjust | stop — {one-line rationale}`.
2. **Surface, never synthesise**: present the decisions in-conversation as the new cycle's situation starting-point, grouped by quarterly period with each period named as provenance. The route carries the decisions forward verbatim; it does not editorialise, merge, rank, or resolve contradictions between quarters — judgment belongs to the Category 1 workshops that will read these same files.
3. **No seed file is written.** The durable machine trail is the `seeded-from: {prior-cycle-id}` key in the new cycle.yaml plus the prior cycle's immutable review files themselves — Category 1 workshops follow the pointer and read the decisions at source (the corpus's own questions, e.g. `stale-landscape-check`, already work this way). Writing a `situation-input.md` or any other seed artefact would create an artefact class init never scaffolded; if you conclude the pointer-plus-surface mechanism cannot satisfy Requirement 6, stop and flag in your handoff rather than inventing a file.
4. **seeded-from semantics**: the prior cycle-id when at least one filled quarterly review contributed decisions; `none` when no prior cycle exists **or** the prior cycle closed without a single filled quarterly review (in that case say so plainly — no pre-seed occurred, and the new cycle starts from the discovery foundation alone, which is the same shame-free posture the review route's gap recovery takes).
5. **Early-close confirmation**: when the active cycle's `end-date` is in the future, name the remaining span and get one explicit confirmation before closing it early (a confirmation inside the exchange, not a phase gate). A cycle past its end-date closes without ceremony.
6. **Prior-cycle close**: flip the seed cycle's `cycle.yaml` from `status: active` to `status: closed`. This status flip is the **only** edit this route ever makes to a prior cycle — no review, log, session, or calendar file in the closing cycle is touched. Skip when the seed cycle is already closed.

**Create the Cycle Skeleton** — after the user's short affirmative on the presented plan:

- `cycle.yaml` — every key from init File 7, byte-parity on key names: `cycle-id`, `horizon-months`, `start-date`, `end-date`, `status: active`, the `capacity:` block (`hours-per-week`, `budget-per-month`, `notes` — keys present, values empty, with File 7's own framing that the capacity workshop records the envelope), the `cadences:` block with the canonical defaults verbatim (`log: {due: weekly, grace-days: 3}`, `monthly-review: {due: monthly, grace-days: 7}`, `quarterly-review: {due: quarterly, grace-days: 14}`), and `seeded-from` per the semantics above.
- `kpis.yaml` — an **empty register**: File 8's header comment plus `kpis: []`. File 8's placeholder entry is illustrative, not stub content; the kpi-definition workshop writes the entries.
- Directories: `sessions/`, `syntheses/`, `calendar/pieces/`, `logs/`, `reviews/monthly/`, `reviews/quarterly/` — the Data Models cycle subtree, nothing more (no plan.md: `synthesise-plan` regenerates it; no stub reviews: the review route creates its own period files).

**Commit discipline** — **one narrow commit per rollover**: stage the new cycle's skeleton files and (when a close occurred) the prior cycle's `cycle.yaml`, and nothing else (never `git add .` / `-A`). The skeleton and the close are one atomic rollover action — the at-most-one-active-cycle invariant holds at the commit boundary. Message shape names the subject, the new cycle-id, and the seed disposition; Co-Authored-By trailer per project convention; hash surfaced to the user.

**Verification and Success Report** — mirror init-subject's verification-table shape: the created files and directories, the seeded-from disposition, a one-line recap of the carried-forward decisions (or the honest no-pre-seed note), and the natural next step (`/marketing marketing {subject-id}` — the orchestrator will suggest the situation-objectives workshops). On a subject's first cycle, note that cycle-one decisions made without evidence carry assumption tags in session artefacts (the session template's mechanism, not this route's — one sentence, no machinery).

**Boundaries** and **What This Route Does NOT Do** — both required (Requirement 11). Must include: main-thread, no subagents; writes only under the new cycle's directory plus the single status flip in the prior cycle.yaml; never writes `.frameworks/` or `.claude/` at runtime; does not run workshops or write session artefacts (the runner's job); does not write KPI entries (the kpi-definition workshop's job) or the capacity envelope (the capacity workshop's job); does not create, pre-fill, or close reviews (the review route's job); does not write logs or calendar pieces; does not generate plan.md (`synthesise-plan`'s job); does not compute cadence status (the orchestrator's job); does not create the subject directory (init-subject's job); does not synthesise, merge, or editorialise the carried-forward decisions.

## Cross-Source Schema Parity (Layer 1 directive)

Draft against the canonical text, not memory. Anchors (locate by heading; **live files win** — if a quoted form disagrees with the live file, the live file is authoritative and you note the drift in your handoff):

| Identifier / anchor | Canonical source | Where it lands in the deliverable |
|---|---|---|
| Full cycle.yaml key set incl. `capacity:` sub-keys, `cadences:` defaults (`grace-days: 3` / `7` / `14`), `seeded-from` and its comment | init SKILL `### File 7 of 14` | skeleton step |
| Cycle-id grammar `{YYYY}-h1` / `{YYYY}-h2` / `{YYYY}` (File 7's expanded form is the byte-target; routes.md's collapsed `{YYYY}-{h1|h2}` is semantically equivalent, not a byte-match) | init File 7 comment + `routes.md` new-cycle entry + spec Req 6 | derivation table |
| kpis.yaml register shape (`kpis:` list, entry keys) | init SKILL `### File 8 of 14` | stub write |
| `- {channel or pillar}: double-down \| adjust \| stop — {one-line rationale}` (em-dash included) | review SKILL Element on Decisions (runtime canonical) + init `### File 12 of 14` | rollover parse — quote verbatim |
| `completed:` as the stub-vs-filled discriminator | init Files 11/12 frontmatter + review SKILL | filled-review filter |
| `status: active` / `status: closed` | init File 7 + orchestrator/runner Context Loading | cycle-state read + close flip |
| Cycle subtree directory set | spec Data Models tree | skeleton step |
| Gate shape (reason / recovery / no-write closing sentence) | log SKILL `## Pre-init Refusal` | all five gates |

Pin the two load-bearing surfaces each with a single sentence: the cycle.yaml restatement pins "This schema mirrors the cycle.yaml template in `.frameworks/marketing/routes/init/SKILL.md` (File 7) and the spec's Data Models cycle.yaml row; any drift is a finding." — and the Decisions grammar pins "This grammar mirrors `.frameworks/marketing/routes/review/SKILL.md`'s Decisions element (the producer) and init File 12; any drift is a finding." After authoring, re-grep the deliverable with `rg -F` for each anchor identifier (including the full Decisions line with its em-dash) and confirm at least one verbatim occurrence each; confirm zero hits for underscored variants (`seeded_from`, `double_down`, `grace_days`) and zero hits for `situation-input`. For any anchor that begins with a dash — the full Decisions line starts `- {channel…` — use the end-of-options guard: `rg -F -- '<pattern>'`. Without the `--`, rg parses the leading `- ` as a flag and aborts with `unrecognized flag`.

## Portability

The deliverable ships across projects. No authoring-project identifiers anywhere in it: no `sek`, `section-editor-kit`, `wp-component-editor`, `tom-hopkins`, no real domains, no `npm`/`make`/Docker commands. Subject and cycle references use `{subject-id}` / `{cycle-id}` placeholders; date examples use placeholder forms (`{YYYY}`, `{YYYY-MM-DD}`) or clearly-generic examples. The evaluator runs a confirmatory grep (Phase Po is ACTIVE for this spec).

## Lessons to apply

The task's `lessons` array is `[cross-source-schema-parity]` (weight 5). Read the detail file via the lessons index, with attention to the **producer-consumer contract** sub-shape (bcf-6-3 codification): the review route is the producer of the Decisions lines, this route is the first real consumer, and mf-5-review's seam walk explicitly left this contract "reasoned, not exercised" — your authoring is the exercise. Quote the producer verbatim; the evaluator runs the underscored-variant anti-finding. Enumerate the lesson by id in your handoff's Lessons Applied section with concrete evidence of where it shaped the SKILL.

## Acceptance Reasoning (required in your handoff)

Your `handoffs/generator-result-N.md` must carry an enumerable Acceptance Reasoning section — one row per contract element, each naming the criterion, where in the deliverable it is verifiable, and the exact on-disk state. Cover at least: frontmatter field set; the heading spine; the five gates with the closing sentence (state the count so the evaluator reconciles); zero gate sentences (negation-prose count); the derivation table (both horizons, half-selection rule, routes.md byte-agreement); the seed-cycle selection rule; the filled-review filter keyed on `completed:`; the surface-never-synthesise discipline; the no-seed-file decision honoured (zero `situation-input` hits); seeded-from semantics including the `none` edge; the early-close confirmation; the single prior-cycle edit (status flip only); the skeleton inventory (2 files + 6 directories, kpis.yaml empty-register form); the cadence defaults verbatim; the commit-discipline element (atomic rollover staging, message shape, trailer, hash surfacing); both parity pin sentences with re-grep results; portability self-check result. Run the pre-publish re-greps before writing the counts into the handoff.

## Boundaries (yours, as generator)

You author the SKILL file; you do not execute it. You do not run tests or validation. You do not write progress entries or update task status. You do not run `git add`/`git commit` — the orchestrator owns commits (the SKILL you author *describes* the route's runtime commit discipline; that prose is deliverable content, not licence for you to commit). You do not spawn subagents. You create no directories under `.context/marketing/` — that tree must not exist when this task ends. You do not edit the review SKILL, the init SKILL, or routes.md — if you find drift in any of them, record it in your handoff as an out-of-scope finding for the coordination-note register.

After completing all implementation work, write a brief process reflection to `handoffs/process-reflection-generator.md` using the format defined in `.context/praxis/templates/handoff/process-reflection.md`.

## Output Format

Return your summary following `.context/praxis/templates/handoff/generator-result.md`: what was implemented, files changed, deviations (the pre-seed mechanism is settled by human decision at task creation — pointer-plus-surface, no seed file; a runtime departure from it, or any other divergence, is a deviation to record honestly), and lessons applied (enumeration discipline: quote each prescribed lesson id verbatim).
