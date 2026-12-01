# Generator Prompt — mf-6-3: `check` route SKILL

You are a generator authoring `.frameworks/marketing/routes/check/SKILL.md` — the marketing framework's ad-hoc idea-evaluation route. The route's runtime is a **short conversation**: the user invokes `/marketing check {subject-id} {idea}` (idea as free text; asked in one open question when absent), the route reads the active cycle's plan and capacity envelope, evaluates the idea against them in dialogue, delivers one of three plan-relative outcomes, and — only when the user wants a durable record — writes an optional note artefact at `subjects/{subject-id}/check/{date}-{slug}.md` and commits it. The route is a productivity tool: it exists so a mid-cycle "should I do this?" impulse gets a grounded answer in minutes instead of derailing the plan or being dismissed unexamined.

Working directory: `/data/projects/wp-component-editor/`. All paths below are relative to it.

## Shape Declaration (read first)

This is a **lightweight no-phase-gates ad-hoc route** — the brand `check` (bcf-6-2) archetype, transferred near-verbatim in shape. It is NOT a session-skill:

- **No phase gates.** Zero verbatim gate sentences anywhere in the SKILL. Requirement 11's contract is directional both ways; the evaluator sweeps with a negation-prose-aware grep.
- **≤ 10 exchanges** from invocation to outcome. No state summaries, no suggestion walks, no coverage tracking, no re-entry probes. The optional-note offer is one question at the close, not a phase.
- **Main-thread conversational runtime.** Single-voice facilitation, no subagents. The SKILL's prose IS the runtime; Phase 8 behavioural validation records verbatim from it.

## Step 1 — Read these files at runtime (in this order)

1. `.context/praxis/specs/marketing-framework/spec.md` — Requirement 8, the Data Models tree's `check/{date}-{slug}.md` line (subject-scoped, cycle-agnostic — the one artefact class that deliberately lives outside the cycle subtree), and the Architecture Overview's facilitation-posture paragraph (the capacity adversary applies to ad-hoc ideas too).
2. `.frameworks/brand/routes/check/SKILL.md` — the donor, and the codified archetype for this exact shape. Read the whole route: frontmatter form, heading spine (Philosophy → Context Loading → Pre-init Refusal → Conversational Evaluation Flow → Three-Element Contract → Boundaries → NOT-Do), the three-outcome assessment structure, the optional-note-and-commit element, the no-gates Boundaries prose. Mirror the shape and the element spine. Do NOT carry over: brand read surfaces (foundation sections, brand artefacts), brand paths, and — critically — the brand verdict vocabulary (see Step 2).
3. `.frameworks/marketing/routes/synthesise-plan/SKILL.md` — the landed producer of this route's primary read surface. Read its Plan Schema element (the seven plan.md sections — your route reads Channel roles, Capacity allocation, and wherever the plan names pillars and explicit exclusions) and its regeneration contract (plan.md is regenerated, never hand-edited — your route must never offer to update it). **Note carefully: the plan has NO dedicated exclusions section.** File 13's seven H2 sections do not include an "explicitly not doing" heading — that content lives as derived prose inside `## Strategy summary` and `## Channel roles` (a channel decision, a declined direction, a stop decision carried forward). Your route reads the not-doing content from those sections; it must not assume, invent, or grep for an `## Explicitly not doing` heading that the plan schema does not carry.
4. `.frameworks/marketing/routes/new-cycle/SKILL.md` and `.frameworks/marketing/routes/init-subject/SKILL.md` — the landed siblings: gate shape and ordering, and init-subject's scaffolding of the `check/` directory (your route writes into a directory init-subject created; it does not create the subject tree).
5. `.frameworks/marketing/routes/init/SKILL.md` — locate `### File 7 of 14` (cycle.yaml — the `capacity:` block your arithmetic reads) and note that NO File block defines a check-note template: the note schema is this route's own definition, exactly as the donor's arrangement.
6. `.frameworks/marketing/routes.md` — confirm the check catalogue entry and slash-command form.
7. `.frameworks/marketing/references/communication-style.md` — prose-over-lists convention.
8. `.context/praxis/templates/handoff/generator-result.md` and `.context/praxis/templates/handoff/process-reflection.md` — your output formats.

If the donor SKILL or the synthesise-plan SKILL is missing, stop and flag in your handoff — do not improvise from this prompt's description of them.

## Step 2 — Required structure

Follow the donor's heading spine. The SKILL must carry:

**Frontmatter** — `name: check`, `description` (with trigger phrases: "check this idea", "does this fit the plan", "should I do X", "/marketing check"), `argument-hint: <subject-id> [idea]`, `user-invocable: true`, `model: sonnet`.

**Philosophy and Lifecycle Role** — the plan is only useful if it can say no: the check route is where mid-cycle impulses meet the plan's channel roles, pillars, capacity envelope, and explicitly-not-doing list before they cost anything. An idea that fits gets a fast yes with its place named; an idea that doesn't gets a grounded no that names what it collides with — either way the plan stays authoritative and the impulse gets respect instead of guilt. Notes are subject-scoped and cycle-agnostic because a good idea often outlives the cycle that declined it.

**Context Loading on Startup** — refusal probes first (foundation; marketing tree; subject dir; active cycle via `status: active`), then the read surfaces: the active cycle's `plan.md` **when it exists**, `cycle.yaml`'s `capacity:` block, and — only in the plan-absent degraded mode — the `sessions/` glob. The route reads no registry, no framework definitions, no corpora, no logs, no calendar, no reviews.

**Pre-init Refusal** — four branches in the settled ordering, each creating nothing, writing nothing, naming the recovery command, closing with **"No check was run."**: discovery foundation absent; marketing tree absent (`/marketing init`); subject not bootstrapped (`/marketing init-subject {subject-id}`); no active cycle (`/marketing new-cycle {subject-id}`). Mirror the landed siblings' reason/recovery/no-write shape.

**Plan-absent degradation** (NOT a refusal — human-ratified at task creation): when the active cycle has no `plan.md` (synthesise-plan not yet run), the route says so in one line, evaluates against the cycle.yaml capacity envelope plus whatever session artefacts exist, marks the outcome as provisional-against-sources, and points at `/marketing synthesise-plan` for the durable reference. When the cycle has neither plan nor sessions, the honest close is that there is nothing to check against yet — name the orchestrator as the way in, and stop without manufacturing a verdict.

**Conversational Evaluation Flow** (no gates) — capture the idea (from the invocation's free text or one open question); read the plan surfaces; evaluate in short dialogue — at most a couple of clarifying questions where the idea's channel, cost, or intent is genuinely ambiguous; deliver the outcome with its grounds; offer the optional note once. **The capacity arithmetic is named whenever the idea carries a recurring time cost**: state the idea's estimated weekly/monthly cost against the envelope's remaining headroom in plain numbers — the capacity-adversary posture applies to ad-hoc ideas exactly as it does to workshops, and an outcome that ignores arithmetic is not grounded.

**Three-Outcome Assessment** (donor's shape, marketing-native vocabulary — this is a deliberate rename, not drift):

- **Fits the plan** — the idea lands inside an existing channel role, pillar, and the capacity envelope; name where it lands (which channel/pillar) and, when natural, the concrete next step (a calendar piece via the editorial workflow, a log entry once done).
- **Fits with adjustment** — the idea is plan-compatible but not capacity- or scope-free; name the trade explicitly (what comes off the table, per the arithmetic) and leave the trade decision with the human.
- **Outside the plan** — the idea collides with the explicitly-not-doing list, a channel decision, or the cycle's strategy; name the exact line it collides with. Outside-the-plan is a verdict about this cycle's plan, not about the idea's worth — the note artefact exists precisely so a declined idea survives to the next quarterly review or cycle rollover.

The donor's verdict vocabulary (Aligned / Adjustable / Misaligned) must NOT appear in the deliverable — the marketing route set treats those words as donor leakage and every evaluator in the set anti-greps them.

**Three-Element Contract** (donor parity): (1) the three-outcome assessment shape with the grounds requirement (every outcome names its evidence in the plan or the arithmetic); (2) the optional note artefact — offered once at the close, written only on the user's yes, at `subjects/{subject-id}/check/{date}-{slug}.md` with a light self-defined schema (date, the idea verbatim, the outcome, the grounds in a few lines; slug derived from the idea); (3) commit discipline — when and only when a note is produced, one narrow commit staging only the note file (never `git add .` / `-A`), subject line naming the subject and slug, Co-Authored-By trailer, hash surfaced. No note, no commit, nothing else staged ever.

**Boundaries** and **What This Route Does NOT Do** — both required (Requirement 11). Must include: main-thread, no subagents; writes at most one file per invocation (the optional note); never writes `.frameworks/` or `.claude/` at runtime; never edits `plan.md` (a regenerated artefact — changes route through workshops and `synthesise-plan`), `cycle.yaml`, sessions, syntheses, logs, calendar pieces, or reviews; does not add the idea to the editorial calendar or the log (the calendar workflow and `log` route own those — the outcome may *point* there); does not run workshops; does not compute cadence status; the check note is not a plan amendment and carries no authority over it.

## Cross-Source Schema Parity (Layer 1 directive)

Draft against the canonical text, not memory. Anchors (locate by heading; **live files win** — note any drift in your handoff):

| Identifier / anchor | Canonical source | Where it lands in the deliverable |
|---|---|---|
| `check/{date}-{slug}.md` path shape, subject-scoped and cycle-agnostic | spec Data Models tree + init-subject's skeleton | note element + Context Loading |
| Plan read surfaces: `## Channel roles`, `## Capacity allocation` section names | synthesise-plan SKILL Plan Schema element + init `### File 13 of 14` | evaluation flow read surfaces |
| `capacity:` block keys (`hours-per-week`, `budget-per-month`) | init `### File 7 of 14` | capacity arithmetic |
| `status: active` cycle resolution | init File 7 + landed siblings | Context Loading + refusal branch 4 |
| Refusal shape (reason / recovery / no-write closing sentence) | log + new-cycle SKILLs | all four branches |
| Three-element contract shape + optional-note commit discipline | brand check SKILL (shape only) | contract section |

Pin the note element with one sentence: "The note path mirrors the spec's Data Models `check/{date}-{slug}.md` entry and the skeleton `init-subject` scaffolds; any drift is a finding." After authoring, re-grep the deliverable with `rg -F` for each anchor and confirm the expected occurrences; confirm zero hits for `Aligned`, `Adjustable`, `Misaligned`, `.context/brand`, and underscored variants (`race_stage`, `cycle_id`).

## Portability

The deliverable ships across projects. No authoring-project identifiers: no `sek`, `section-editor-kit`, `wp-component-editor`, `tom-hopkins`, no real domains, no `npm`/`make`/Docker commands. Subject/cycle references use `{subject-id}` / `{cycle-id}` placeholders; idea examples, if any, stay generic (a guest-post offer, a new channel impulse). The evaluator runs a confirmatory grep (Phase Po is ACTIVE).

## Lessons to apply

The task's `lessons` array is empty. The schema-parity discipline still applies as standing practice at the anchors above (the marketing route set's convention), but no lesson enumeration beyond that is required — state "no prescribed lessons" in the handoff's Lessons Applied section.

## Acceptance Reasoning (required in your handoff)

Your `handoffs/generator-result-N.md` must carry an enumerable Acceptance Reasoning section — one row per contract element, each naming the criterion, where in the deliverable it is verifiable, and the exact on-disk state. Cover at least: frontmatter field set; heading spine; four refusal branches + closing-sentence count; zero gate sentences (negation-prose count); the plan-absent degradation (degrade-not-refuse, provisional marking, nothing-to-check-against close); the three outcomes with marketing-native names and the zero-hit result for the three brand verdict words; the capacity-arithmetic requirement; the ≤10-exchange discipline; the optional-note element (offered once, written only on yes, path shape, self-defined schema); the note pin sentence with re-grep result; the conditional commit discipline (no note → no commit); the plan-never-edited boundary; portability self-check result. Run the pre-publish re-greps before writing the counts into the handoff.

## Boundaries (yours, as generator)

You author the SKILL file; you do not execute it. You do not run tests or validation. You do not write progress entries or update task status. You do not run `git add`/`git commit` — the orchestrator owns commits (the SKILL you author *describes* the route's runtime commit discipline; that prose is deliverable content, not licence for you to commit). You do not spawn subagents. You create no directories under `.context/marketing/`. You do not edit the donor, the landed marketing routes, the init SKILL, or routes.md — record any drift you find as an out-of-scope finding for the coordination-note register.

After completing all implementation work, write a brief process reflection to `handoffs/process-reflection-generator.md` using the format defined in `.context/praxis/templates/handoff/process-reflection.md`.

## Output Format

Return your summary following `.context/praxis/templates/handoff/generator-result.md`: what was implemented, files changed, deviations (the verdict-vocabulary rename and the plan-absent degradation are settled by human decision at task creation; a runtime departure from either, or any other divergence, is a deviation to record honestly), and lessons applied ("no prescribed lessons" is the expected content).
