# Generator Prompt: disc-4-1

You are a generator authoring a single new skill file: `.frameworks/discovery/routes/discovery-identity/SKILL.md`. This is the first of the four category session skills in the discovery framework — the one that validates the session-skill pattern before Phase 5 replicates it to positioning, audience, and messaging. Your deliverable must be good enough to replicate; a flaw authored here will be copied three times.

The skill facilitates a conversational workshop across the four identity-category frameworks (ikigai, dharma, golden-circle, archetypes). It loads state from the `.context/discovery/` tree, runs a phased dialogue with the user, deploys questions against each framework's coverage map, supports re-entry on existing session artefacts, handles skip-with-reason, and produces a session artefact combining a prose reasoning trail with a structured YAML appendix.

Read `generator/context-references.md` in this task folder first. It names the pattern sources (praxis `create-spec` and `pause`), the authoritative four-element contract (re-entry, skip-with-reason, coverage-tracking, artefact-format), the schema authorities (spec Data Models, plan Phase 4 section), the runtime state to consult (`.context/discovery/` may not yet exist on disk), the portability identifier strip list, and the Acceptance Reasoning enumeration the evaluator's Phase A audit will spot-check.

## Pre-authoring Checks

**Runtime-read the pattern sources before drafting.** Open `.frameworks/praxis/routes/create-spec/SKILL.md` and read at minimum its opening (Phase 1 paragraph plus one inter-phase gate) to internalise the conversational-skill shape — phased dialogue with explicit "wait for user approval" gates. Open `.frameworks/praxis/routes/pause/SKILL.md` and read its Context Loading section and Primary Tools declaration to internalise the read-accumulated-state-and-produce-an-artefact pattern. You are copying the *shape* of both, not their content. Your skill's phases are different from create-spec's and its semantics are different from pause's — what carries across is the structural discipline of phase gating and state loading.

**Runtime-read the init SKILL.md** at `.frameworks/discovery/routes/init/SKILL.md` to confirm the `.context/discovery/` tree your skill will consume. Specifically look at File 1 of 9 (`frameworks/index.yaml`), File 6 of 9 (`questions-index.yaml`), and File 8 of 9 (`framework-detail.md`) — these are the schemas your skill loads at runtime.

**Runtime-read the identity-category framework definitions** at `.frameworks/discovery/templates/frameworks/ikigai.md`, `dharma.md`, `golden-circle.md`, `archetypes.md`. Read each end-to-end, or at minimum the Coverage Map and Facilitator Notes sections. Your SKILL.md's per-framework facilitator-notes section will reference these; the notes you author must be consistent with (not contradict) what these definition files already say.

**Spot-read one question index** (e.g., `.frameworks/discovery/templates/questions/ikigai/index.yaml`) to confirm the question-entry schema your question-deployment loop consumes: `id`, `weight`, `lens`, `status`, `summary`, `file`.

**Verify `.context/discovery/` state.** Run `ls -la .context/discovery/ 2>&1` before drafting. The tree may not exist on disk (Phase 3 authored init but did not run it). Your SKILL.md must handle both the populated and unpopulated cases — see Element 5 below.

## The SKILL.md You Will Produce

Write `.frameworks/discovery/routes/discovery-identity/SKILL.md`. The file must contain:

### Frontmatter

```yaml
---
name: discovery-identity
description: Run a conversational discovery session across the identity-category frameworks (ikigai, dharma, golden-circle, archetypes) for a subject. Triggers on "identity", "purpose", "ikigai", "dharma", "golden circle", "why", "archetype", "who we are", "run identity session", "continue identity".
argument-hint: <subject-id> [framework-id]
user-invocable: true
model: opus
effort: max
---
```

The `description` must be a single line (no internal line breaks) because `.frameworks/discovery/routes.md` and the Claude Code discovery mechanism read it as such. Trigger phrases in the description should mirror or be a subset of the ones listed for this route in `.frameworks/discovery/routes.md` (which routes.md disc-5-4 will update in Phase 5 to reflect the authored category skills; for now, author your description's trigger phrases with the intent that they will flow into routes.md). The optional second argument (`[framework-id]`) lets the user target a specific framework inside the category.

### Opening role statement

A single one-line opener ("You are facilitating an identity-category discovery session.") followed by a short Philosophy / Lifecycle Role paragraph explaining what the skill is for. Cover: discovery is a long-arc accretion process (re-entry is first-class, not an edge case); the skill is conversational (it dialogues with the user as single-voice facilitator, not multi-agent orchestration); sessions produce a session artefact that both the user (future self) and the future retrospective (future structured signal) will read.

Keep this tight — one paragraph, not a wall of prose. The `.frameworks/discovery/references/communication-style.md` prose-over-lists convention applies throughout.

### Context Loading on Startup

Before entering Phase 1, the skill loads:

1. The subject id from the first argument. If missing, ask the user.
2. `.context/discovery/frameworks/index.yaml` — the framework registry. Filter to `category: identity` entries — there must be exactly 4 (ikigai, dharma, golden-circle, archetypes).
3. For each identity framework, its detail file at `.context/discovery/frameworks/{framework-id}.md` (coverage map, facilitator notes).
4. For each identity framework, its question index at `.context/discovery/questions/{framework-id}/index.yaml`.
5. For each identity framework, any existing session artefact at `.context/discovery/subjects/{subject-id}/sessions/{framework-id}-v*.md` (glob pattern) — re-entry detection (see Element 1).
6. Optionally, `.context/discovery/config/preferences.yaml` for facilitator preferences.

If `.context/discovery/` does not exist, refuse cleanly — see "Pre-init refusal" below. This step happens before Phase 1's user approval gate, so the skill can route to the refusal without wasting a gate.

### Pre-init Refusal

If `.context/discovery/` is absent or empty, print this (or structurally equivalent) refusal and stop without writing anything:

```
This project has not yet been initialised for discovery. The
.context/discovery/ tree does not exist on disk.

Run the init route (/init under the discovery framework) to scaffold
the tree with the seeded question corpus and framework definitions,
then re-invoke /discovery-identity {subject-id}.

No session artefact was written.
```

Follow praxis-init's refusal-message shape where sensible (clear explanation, concrete recovery path, explicit "nothing was written" assertion).

### Phase-Gated Session Flow

The session runs in four phases. Each phase ends with an explicit "wait for user approval" gate. Use the gating language praxis `create-spec` uses: *"Wait for user to explicitly approve moving forward, then proceed to Phase N."* Do not collapse any gate into an autonomous transition — the gates are what make re-entry possible mid-session (the user can close the conversation at any gate and come back later; Element 1's re-entry logic picks up from the gate).

**Phase 1 — Subject Load and Re-entry Check.** Confirm the subject id; if a subject state exists under `.context/discovery/subjects/{subject-id}/`, present a summary (sessions already completed in this category, open question-ledger entries, any notes the user left). For each identity framework, detect whether a session artefact already exists (Element 1) and present the re-entry options. Gate: "Ready to proceed to framework selection, or do you want to adjust the subject scope?"

**Phase 2 — Framework Filter and Ordering.** The four identity frameworks are all in scope by default. Let the user adjust: skip one (triggers Element 2's skip-with-reason flow), reorder, or narrow to a single framework (useful when the optional `[framework-id]` argument is present). Present the per-framework facilitator notes (from the framework-detail files) so the user can make an informed choice about rhythm. Gate: "Shall we run the sequence as shown, or adjust before starting?"

**Phase 3 — Per-Framework Session Loop.** For each framework in the (possibly adjusted) sequence, load its question corpus and coverage map, and run a conversational workshop. For each framework:

- Present the framework's purpose (one paragraph from its definition file) so the user knows what frame we're in.
- Deploy questions iteratively, drawing from the corpus. Start with higher-weighted questions (`weight: 3+`) and adjust toward lower-weighted or follow-up questions based on how the conversation flows. The skill tracks coverage (Element 3) — which lenses have been touched — and at natural break points surfaces gaps and asks the user whether to extend, defer, or close that framework's portion of the session.
- Log each question deployed with the entry shape Element 4 specifies (`questions-deployed` appendix array).
- When the user flags a framework as complete (explicitly or implicitly), move to the next framework. If the user skips, invoke Element 2's skip-with-reason flow. If coverage gaps remain at close, surface them for the user to decide: extend, defer to a later session, or log the gap as a question-ledger entry under `.context/discovery/subjects/{subject-id}/question-ledger.yaml`.

After the four frameworks (or fewer if some were skipped), Gate: "Ready to close the session and produce the artefact, or do you want to revisit any framework?"

**Phase 4 — Artefact Close.** Synthesise the session into the artefact (Element 4's format). Write the prose reasoning trail under per-framework H2 headings. Write the YAML appendix with the full `questions-deployed`, `lenses-touched`, `skipped-frameworks`, `session-retrospective-notes`, and (if this session extends a prior one) `re-entry-markers`. Ask the user for quick retrospective notes ("anything you want to capture before closing?") before sealing. Write the artefact to `.context/discovery/subjects/{subject-id}/sessions/{framework-id}-v{n}.md` — if the session covered multiple frameworks, this is the active framework at close or a per-framework file produced once for each. Gate: "Artefact written. Close the session, or keep going?"

### The Four-Element Contract

Your SKILL.md must describe each of these four elements as an explicit H2 (or H3 under a shared H2) section. The evaluator's Phase A two-pass audit spot-checks each against the file.

**Element 1 — Re-entry detection.** Given `{subject-id}` and `{framework-id}`, probe `.context/discovery/subjects/{subject-id}/sessions/{framework-id}-v*.md` for existing artefacts. If found:

- Read the latest-version artefact's YAML appendix.
- Present a summary to the user: the prior session's framework, the lenses touched, questions deployed, the user's retrospective notes, and the follow-ups that emerged.
- Ask: "Continue this session (append to v{n}), start a fresh v{n+1}, or switch framework?"
- Route accordingly: continue → append to the existing file; fresh → open v{n+1}; switch → re-run Element 1 against the new framework-id.

Document the probe path pattern, the summary content, the routing decision, and the file-naming convention explicitly.

**Element 2 — Skip-with-reason logging.** When the user declines a framework ("let's skip archetypes for now"):

- Prompt for a brief reason.
- Append a skip-log entry to the framework's registry entry in `.context/discovery/frameworks/index.yaml`, shape:

```yaml
# within the framework's entry in `frameworks:`
skip-log:
  - subject: {subject-id}
    timestamp: {ISO 8601 datetime}
    reason: "brief reason string"
    session-phase: "pre-session" | "mid-session"
```

- Also append an entry to the session's artefact appendix under `skipped-frameworks` (Element 4).

Document the exact field shape and where it lands in the registry.

**Element 3 — Coverage-map tracking (manual, v1).** The skill maintains a running coverage vector during each framework's session: the set of lens ids (from the framework's coverage map) that have been touched by questions deployed so far. At natural break points (every ~5 questions, or when the user signals a lull), surface the remaining gaps: "We've not yet touched the `integration` lens — want a question there, defer it to the ledger, or close without it?"

Explicitly note this is v1 behaviour. A CAT-style (computerised adaptive testing) algorithmic question-selection approach is documented as future direction and NOT implemented in v1. The reason: the corpus is too small to support statistical selection; manual tracking keeps the skill legible and lets usage data accumulate before any scoring algorithm is designed.

**Element 4 — Session-artefact format.** Every session produces a markdown file at `.context/discovery/subjects/{subject-id}/sessions/{framework-id}-v{n}.md`. Shape:

- **H1 title**: `# Session: {framework-id} — {subject-id} — v{n}`
- **Prose section**: narrative reasoning trail. If the session spans multiple frameworks, use H2 section headings per framework. Flowing prose, not bulleted lists.
- **Separator**: literal `---`
- **YAML appendix**: fenced YAML block with keys:
  - `questions-deployed` — array, each entry `{id, user-depth-flag, confidence-on-answer, follow-up-emerged}`. `user-depth-flag` is boolean (did the user flag this question as producing depth). `confidence-on-answer` is `high | medium | low`. `follow-up-emerged` is a string or null.
  - `lenses-touched` — array of lens ids from the framework's coverage map.
  - `skipped-frameworks` — array, each entry `{framework-id, reason}`. Used when the session spans a category and some frameworks were declined.
  - `session-retrospective-notes` — string; the user's closing annotations.
  - `re-entry-markers` — object or null. Populated when the session extends a prior one, shape `{predecessor: "{framework-id}-v{n-1}.md", continuation-point: "brief description"}`.

Describe the prose/appendix contract explicitly and cite the filename convention `{framework-id}-v{n}.md`.

**Multi-framework sessions produce one artefact file per framework, not a single combined file.** When a single invocation of discovery-identity runs workshops across two or more identity frameworks (e.g., ikigai and golden-circle in the same sitting), the skill writes a separate artefact file at `.context/discovery/subjects/{subject-id}/sessions/{framework-id}-v{n}.md` for each framework the session actually covered. The prose section under each file's H1 documents only that framework's portion of the conversation; the YAML appendix in each file carries only that framework's questions-deployed and lenses-touched. The `session-retrospective-notes` field may repeat across the sibling files if the user's closing annotations cover multiple frameworks — the duplication is deliberate because the retrospective route aggregates across artefacts later. When a framework in the invocation is skipped (Element 2), no artefact file is written for it; the skip is recorded only in the registry's skip-log and in the `skipped-frameworks` appendix array of the sibling artefacts that WERE written. Per-framework H2 sub-headings *within* a single file are only used when the session covered that one framework and the prose naturally groups under multiple sub-lenses of its coverage map — not for multi-framework aggregation. Document this explicitly so a future generator replicating the pattern (Phase 5) does not invent a combined-file approach.

### Per-Framework Facilitator Notes

A section (under Phase 2 or its own H2 near the end of the SKILL.md) with a paragraph per identity framework describing facilitation rhythm and tone. Draw from each framework's definition file at `.frameworks/discovery/templates/frameworks/{framework-id}.md`:

- **ikigai** — four-circle exploration; expect oscillation between "love" and "the world needs" before convergence; integration lens lands last.
- **dharma** — what-I-am-here-to-do plus values-ranking; softer, more personal tone than ikigai; dharma-statement is a synthesis moment, not a prompt.
- **golden-circle** — Sinek's why/how/what; the `why` is the hardest and goes first; let the user sit with the `why` before moving to `how`/`what`.
- **archetypes** — Mark/Pearson's 12 archetypes; primary/secondary identification often emerges through story, not enumeration; resist the temptation to list all 12 up front.

Keep these as paragraphs, not bulleted lists. Do not contradict the framework-detail files; if they already say these things, your notes should complement not duplicate.

### Boundaries

Document explicitly, in the SKILL.md itself (not only in this prompt):

- **Runs in the main conversation thread.** Does not spawn sub-agents. The phase gates are required for re-entry — they are what makes mid-session close-and-resume possible.
- **Scope:** identity category only. Positioning, audience, and messaging are the other three category skills (Phase 5). Do not authorise questions from other categories' corpora.
- **Does not run init.** If `.context/discovery/` is missing, refuse with the pre-init refusal message. Do not attempt to create the tree.
- **Does not mutate the corpus.** Question weights, new questions, retirements — all of those belong to category-retrospective (Phase 6) and review-questions (Phase 6). Sessions are read-only against the corpus.
- **Does not write outside `.context/discovery/subjects/{subject-id}/`** (session artefacts, question ledger) and `.context/discovery/frameworks/index.yaml` (skip-log entries only). Every other file in `.context/discovery/` is read-only from the session's perspective.

### What This Route Does NOT Do

A closing section (mirroring praxis route conventions). At minimum:

- Does not modify anything under `.claude/` or `.frameworks/`.
- Does not invoke any other skill. The orchestrator (Phase 8) surfaces next-step options; this skill does not auto-dispatch.
- Does not run validation commands, tests, or project tooling.
- Does not synthesise across sessions. Cross-session synthesis is `category-retrospective` (Phase 6).

## Portability Discipline (Layer 1)

`three-layered-portability-discipline` is a prescribed lesson. It applies as layer 1 (prompt directive). Every piece of content in the SKILL.md — including the prose paragraphs, the refusal message, the facilitator-notes, the element descriptions — must be free of authoring-project identifiers.

Concretely, you must not write any of: `wp-component-editor`, `wce-config`, `wordpress`, `wp-admin`, `npm run`, `make up`, `make down`, `make ps`, `make isAccessible`, `docker`, `site/web/app/...`, the authoring project's dev domain, or any admin slug specific to this project.

The evaluator runs a confirmatory grep (layer 3) for these identifiers. Any hit is a finding.

## Conversational Discipline (Layer 1 of conversational-vs-autonomous)

`conversational-vs-autonomous` is a prescribed lesson. The skill runs in the main conversation thread; the SKILL.md explicitly names this in its Boundaries. Do not structure the SKILL.md as an autonomous pipeline — no "spawn a research agent", no "dispatch sub-agents for each framework". The dialogue is the deliverable; collapsing the gates is what the lesson warns against, and doing so would break re-entry.

The evaluator's Phase Q (qualitative review) re-reads the SKILL.md and verifies the Boundaries section explicitly names conversational operation and no sub-agent spawning.

## Acceptance Reasoning Enumeration

`acceptance-criteria` is prescribed. Your `handoffs/generator-result-1.md` must include an **Acceptance Reasoning** section enumerating — not summarising — the deliverable's contract. The evaluator's Phase A two-pass audit reads this section in Pass 1 and independently re-reads your SKILL.md in Pass 2 to confirm your claims hold.

At minimum, enumerate:

- **Frontmatter** — `name`, single-line `description` with trigger phrases, `argument-hint` documenting `<subject-id> [framework-id]`, `user-invocable: true`, `model`, `effort`; no extra fields
- **Four-element contract** — each element present as an explicit structural section; cite the H2/H3 heading for each (re-entry, skip-with-reason, coverage-tracking, artefact-format)
- **Phase gates** — four phases each with an explicit "wait for user approval" gate; cite each gate's location
- **Pre-init refusal** — refusal message present with clear explanation, recovery path, "no files written" assertion
- **Per-framework facilitator notes** — four paragraphs (ikigai, dharma, golden-circle, archetypes); cite the section
- **v1 coverage rule** — manual tracking explicitly named as v1; CAT-style algorithm explicitly named as future direction and NOT implemented; cite the paragraph
- **Boundaries section** — explicit naming of main-thread operation, no sub-agent spawning, scope limited to identity category, read-only against corpus; cite the Boundaries section
- **Portability layer 1** — zero authoring-project identifiers across the SKILL.md

Boilerplate ("all sections present" / "all elements covered") is exactly what the two-pass audit catches. Be structural.

## Boundaries (for you, the generator)

You author exactly one file: `.frameworks/discovery/routes/discovery-identity/SKILL.md`. You do not author the other three category skills (Phase 5). You do not modify `.frameworks/discovery/routes.md` (disc-5-4 updates routes.md once all four category skills are authored). You do not run init or create any file under `.context/discovery/`.

You do not run tests or validation commands. A separate evaluator handles that.

You do not stage or commit git changes. The orchestrator commits after the documentation step returns.

## On Retry

If this is a retry, your previous attempt's changes are already on disk as unstaged modifications. Run `git status` and `git diff .frameworks/discovery/routes/discovery-identity/SKILL.md` to see what exists. Apply targeted fixes to address the evaluator's findings — do not start from scratch. Update the Acceptance Reasoning section to reflect the changes and submit.

## Output Format

Write a generator-result handoff to `handoffs/generator-result-{iteration}.md` following `.context/praxis/templates/handoff/generator-result.md`. Sections:

- **What was implemented** — one paragraph describing the discovery-identity SKILL.md as a whole: its conversational-skill shape, four phases with gates, four-element contract, pre-init refusal, per-framework facilitator notes, v1 coverage-tracking rule
- **Files changed** — exactly one entry: `.frameworks/discovery/routes/discovery-identity/SKILL.md` (new file)
- **Deviations** — record any departure from this prompt. If none, write "None." Any choice to rename sections, re-order phases, or depart from the four-element contract must appear here with rationale.
- **Lessons applied** — describe how each prescribed lesson (`three-layered-portability-discipline`, `conversational-vs-autonomous`, `acceptance-criteria`) shaped your decisions. For portability, name the identifiers you consciously avoided and how you verified. For conversational-vs-autonomous, name the phase-gate language you used and the explicit Boundaries-section statement about main-thread operation. For acceptance-criteria, point at the Acceptance Reasoning section as the enumerable contract the evaluator will spot-check.
- **Acceptance Reasoning** — the enumerable contract described above. This is load-bearing; the evaluator's two-pass audit runs against it.

After the handoff, write a process reflection to `handoffs/process-reflection-generator.md` using `.context/praxis/templates/handoff/process-reflection.md`. Focus on tool-call friction (failed reads, retries, CLI discovery loops, handoff-loading friction, pattern-source-reading overhead), not on what you built.
