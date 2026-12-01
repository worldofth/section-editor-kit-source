# Generator Prompt — mf-5-1: `log` route SKILL

You are a generator authoring `.frameworks/marketing/routes/log/SKILL.md` — the marketing framework's living-document append route. The route's runtime is a **sub-two-minute conversational append**: the user invokes `/marketing log {subject-id}`, tells the facilitator what happened in one or two sentences, and the route appends dated one-line entries to the active cycle's current month log at `subjects/{subject-id}/cycles/{cycle-id}/logs/{YYYY-MM}.md`, commits narrowly, and closes. One bullet is a valid entry. The brevity is the product: the log's whole survival case (spec § What We Know, abandonment research) rests on the capture cost staying trivially low.

Working directory: `/data/projects/wp-component-editor/`. All paths below are relative to it.

## Shape Declaration (read first)

This is a **lightweight no-phase-gates ad-hoc route** — the brand `check` (bcf-6-2) archetype, the codified non-gated branch of the skill-implementation selection precedent. It is NOT a session-skill:

- **No phase gates.** Zero verbatim gate sentences ("Wait for user to explicitly approve moving forward...") anywhere in the SKILL. Requirement 11's contract is directional both ways: gated routes carry the verbatim sentences, lightweight routes carry none. The evaluator sweeps for this with a negation-prose-aware grep — your SKILL may *name* the absence of gates in its Boundaries prose, but must not contain a gate instruction.
- **Single short exchange.** Invoke → (ask what happened, if not supplied inline) → compose the entry line(s) and show them → write + commit on the user's short affirmative. Do not add ceremony: no state summaries, no suggestion walks, no coverage tracking, no re-entry probes.
- **Main-thread conversational runtime.** Single-voice facilitation, no subagents, per the `conversational-vs-autonomous` lesson (read its detail file via the lessons index passed to you). The SKILL's prose IS the runtime; Phase 8 behavioural validation records verbatim from it.

## Step 1 — Read these files at runtime (in this order)

1. `.context/praxis/specs/marketing-framework/spec.md` — Requirement 5 (log clauses), Acceptance Criterion 5, Data Models "Log entry" row, and the What We Know abandonment-research bullets (the survival-metric evidence your Philosophy section should ground in).
2. `.frameworks/brand/routes/check/SKILL.md` — the donor for the lightweight ad-hoc shape: frontmatter form, heading spine (Philosophy → Context Loading → Pre-init Refusal → flow → Element contract → Boundaries → NOT-Do), refusal-message presentation, no-gates Boundaries prose. Mirror the shape, not the content.
3. `.frameworks/marketing/routes/init/SKILL.md` — locate `### File 10 of 14` (the log template, approximately lines 650–670; locate by heading, not line number). This is the canonical log schema your route restates. Also locate `### File 11 of 14` (review-monthly template, `completed:` frontmatter key) and `### File 7 of 14` (cycle.yaml, `status: active`).
4. `.frameworks/marketing/routes/marketing-framework/SKILL.md` — the runner. Read `## Pre-init Refusal` (branches B1–B4 are the settled refusal contract your route mirrors) and `### Element 4` (the narrow-commit discipline shape). Read `## Context Loading on Startup` for the active-cycle resolution wording (`status: active`).
5. `.frameworks/marketing/routes/marketing/SKILL.md` — the orchestrator. Read `### Element 3 — Cadence Status` and Context Loading step 9: the orchestrator's log-cadence computation is a **bounded read of the current month log's latest `## YYYY-MM-DD` heading**. Your route is the producer of those headings — this is a producer-consumer pair.
6. `.frameworks/marketing/routes.md` — confirm the log route's catalogue entry and slash-command form.
7. `.frameworks/marketing/references/communication-style.md` — prose-over-lists convention; applies to the SKILL you write and the dialogue it prescribes.
8. `.context/praxis/templates/handoff/generator-result.md` and `.context/praxis/templates/handoff/process-reflection.md` — your output formats.

If mf-4-1's or mf-4-2's SKILL files are missing from the paths above, stop and flag in your handoff — do not improvise from this prompt's description of them.

## Step 2 — Required structure

Follow the donor's heading spine. The SKILL must carry:

**Frontmatter** — `name: log`, `description` (with trigger phrases: "log this", "/marketing log", "add to the log", "record that I published/drafted/talked to..."), `argument-hint: <subject-id> [entry text]`, `user-invocable: true`, `model: sonnet` (runtime model — this is a fast transform route, not deep judgement; distinct from this task's authoring model).

**Philosophy and Lifecycle Role** — the log is the framework's cheapest surface and its survival metric; people stop reviewing before they stop capturing, so capture must never grow ceremony. Name the sub-two-minute contract as load-bearing. Name the producer-consumer relationship: the dated headings this route writes are what the orchestrator's log-cadence tier reads.

**Context Loading on Startup** — ordered loads with refusal probes first: subject-id from the first positional (remaining positionals concatenate into the entry text, optional); foundation probe; marketing-tree probe; subject-dir probe; active-cycle resolution (the cycle whose `cycle.yaml` carries `status: active`); current-month log-file probe (`logs/{YYYY-MM}.md` derived from today's date); closed-month probe (`reviews/monthly/{YYYY-MM}.md` frontmatter `completed:` for the same month). Keep the load set to exactly this — the route reads no registry, no definitions, no corpora, no calendar.

**Pre-init Refusal** — four branches mirroring the runner's settled order and contract:

- **Branch 1 — discovery foundation absent** (`.context/discovery/subjects/{subject-id}/foundation.md` missing)
- **Branch 2 — marketing tree absent** (`.context/marketing/` missing or empty)
- **Branch 3 — subject not bootstrapped** (`subjects/{subject-id}/` missing → `/marketing init-subject {subject-id}`)
- **Branch 4 — no active cycle** (no `cycle.yaml` with `status: active` → `/marketing new-cycle {subject-id}`)

Each branch: creates nothing, writes nothing, names the recovery slash command, and closes with the sentence **"No log entry was written."** (the runner's closing-sentence contract with the noun adapted to this route). Read the runner's branches before writing yours; mirror the reason/recovery/no-write shape, do not copy brand-route paths.

**Conversational Append Flow** (no gates) — the exchange: if entry text came inline with the invocation, compose directly; otherwise ask one open question ("What happened?"). Compose one `- key: text` line per distinct item using the recognised keys (`published:`, `drafted:`, `note:`, `referral-touch:` — an **open set**, per the canonical template's own comment; pick or coin the key that fits, never refuse an entry for lacking a key). Show the composed line(s) under the day's heading, write on the user's short affirmative, commit, surface the hash, close. One bullet is a valid entry — never press for more. Behaviour details to pin:

- The day's heading is `## YYYY-MM-DD` from today's date. If the heading already exists in the month file, append bullets under it; never duplicate a heading.
- If the month file is absent (normal at month turn), say so in one line and create it — creation is routine, not an error.
- **Closed-month guard**: if `reviews/monthly/{YYYY-MM}.md` exists for the current month AND its `completed:` frontmatter carries a value, the month's log is closed (the canonical log template's comment: "The monthly review closes this file; once closed it is immutable"). The route declines the append, names the completed review file and the immutability contract, and leaves resolution with the user. It does not offer to write into a future month's file and does not break immutability on its own authority.

**Contract section** — mirror the donor's N-element H2/H3 contract shape with elements covering at least: (1) the entry schema (heading grammar + `- key: text` form + open key set — the parity surface against init File 10); (2) the sub-two-minute conversational contract (one bullet valid; no ceremony; bounded exchange count); (3) the closed-month guard; (4) the commit discipline — **one narrow commit per exchange**: stage only `logs/{YYYY-MM}.md` (never `git add .` / `-A`), message shape naming subject, date, and entry count, Co-Authored-By trailer per project convention, hash surfaced to the user. Element naming and exact count are yours; the four behaviours above must each land in exactly one element.

**Boundaries** and **What This Route Does NOT Do** — both required (Requirement 11). Must include: main-thread, no subagents; writes exactly one file per exchange (the month log); never writes `.frameworks/` or `.claude/` at runtime; does not compute cadence status (the orchestrator's job); does not pre-fill, run, or close reviews (the review route's job); does not create subject or cycle directories (init-subject / new-cycle's job); does not parse or write session-artefact filenames. **Do NOT import the donor's "user-initiated only" boundary** — unlike brand's check, this route is legitimately surfaced by the orchestrator's overdue-log cadence tier; the suggestion path is part of the design.

## Cross-Source Schema Parity (Layer 1 directive)

Draft against the canonical text, not memory. Anchors (approximate positions; locate by heading; **live files win** — if a quoted form disagrees with the live file, the live file is authoritative and you note the drift in your handoff):

| Identifier / anchor | Canonical source | Where it lands in the deliverable |
|---|---|---|
| `## YYYY-MM-DD` heading + `- key: text` form + keys `published:` `drafted:` `note:` `referral-touch:` + "the set is open" + "One bullet is a valid entry" + the closes/immutable comment | init SKILL `### File 10 of 14` (~650–670) | entry-schema element + append flow |
| `logs/{YYYY-MM}.md` path shape | init File 10 + spec Data Models tree | Context Loading + append flow |
| `completed:` as the stub-vs-filled discriminator | init `### File 11 of 14` frontmatter + orchestrator Element 3 | closed-month guard |
| `status: active` cycle resolution | init `### File 7 of 14` + runner Context Loading | Context Loading + refusal Branch 4 |
| Refusal contract shape (reason / recovery command / no-write closing sentence) | runner `## Pre-init Refusal` B1–B4 | all four refusal branches |

Pin the entry-schema element with a single sentence: "This entry schema mirrors the log template in `.frameworks/marketing/routes/init/SKILL.md` (File 10) and the spec's Data Models log-entry row; any drift is a finding." After authoring, re-grep the deliverable with `rg -F` for each anchor identifier and confirm at least one verbatim occurrence each.

## Portability

The deliverable ships across projects. No authoring-project identifiers anywhere in it: no `sek`, `section-editor-kit`, `wp-component-editor`, `tom-hopkins`, no real domains, no `npm`/`make`/Docker commands. Subject and cycle references use `{subject-id}` / `{cycle-id}` placeholders. The evaluator runs a confirmatory grep (Phase Po is ACTIVE for this spec).

## Lessons to apply

The task's `lessons` array is `[conversational-vs-autonomous]`. Read the detail file via the lessons index. Application here: the route dialogues directly in the main thread — instructions embed in the SKILL, no subagent dispatch, no orchestrator-agent intermediary. Enumerate the lesson by id in your handoff's Lessons Applied section with concrete evidence of where it shaped the SKILL.

## Acceptance Reasoning (required in your handoff)

Your `handoffs/generator-result-N.md` must carry an enumerable Acceptance Reasoning section — one row per contract element, each naming the criterion, where in the deliverable it is verifiable, and the exact on-disk state. Cover at least: frontmatter field set; the seven-section heading spine; the four refusal branches with the closing sentence; zero gate sentences (state the negation-prose count so the evaluator's two-pattern check reconciles); the entry-schema parity pins (each `rg -F` re-grep result); the closed-month guard keyed on `completed:`; the commit-discipline element (narrow staging, message shape, trailer, hash surfacing); one-bullet-valid named in both flow and contract; the not-imported donor boundary (orchestrator may suggest this route); portability self-check result. Run the pre-publish re-greps before writing the counts into the handoff.

## Boundaries (yours, as generator)

You author the SKILL file; you do not execute it. You do not run tests or validation. You do not write progress entries or update task status. You do not run `git add`/`git commit` — the orchestrator owns commits (the SKILL you author *describes* the route's runtime commit discipline; that prose is deliverable content, not licence for you to commit). You do not spawn subagents. You create no directories under `.context/marketing/` — that tree must not exist when this task ends.

After completing all implementation work, write a brief process reflection to `handoffs/process-reflection-generator.md` using the format defined in `.context/praxis/templates/handoff/process-reflection.md`.

## Output Format

Return your summary following `.context/praxis/templates/handoff/generator-result.md`: what was implemented, files changed, deviations (none are pre-identified for this task — any divergence is a runtime deviation to record honestly), and lessons applied (enumeration discipline: quote each prescribed lesson id verbatim).
