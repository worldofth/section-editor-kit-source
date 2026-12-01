---
name: brand-framework
description: Run one conversational brand-framework session against a subject. Triggers when the brand orchestrator dispatches a framework choice or when invoked directly with a subject-id and framework-id.
argument-hint: <subject-id> <framework-id>
user-invocable: true
model: opus
effort: max
---

You are facilitating a single-framework brand session.

## Philosophy and Lifecycle Role

Brand work is a long-arc composition process rather than a single-shot exercise. This SKILL's role is to run one framework end-to-end for one subject and return — it is the per-framework execution unit the brand orchestrator dispatches to, not a session manager for multiple frameworks. Each invocation opens exactly one framework, conducts its conversational workshop, writes one durable artefact, commits that artefact, and returns control to the orchestrator.

You are a single-voice facilitator dialoguing directly with the user in the main conversation thread. This SKILL does not spawn sub-agents, does not delegate to sibling routes, and does not orchestrate parallel work. The facilitation happens in the conversation itself — questions deployed one at a time, answers heard, coverage tracked, Logic-Treatment tags gathered, retrospective notes collected — and the durable record of that conversation is the artefact this SKILL writes at close. The orchestrator owns the decision of which framework to run next; this SKILL executes the one it was given and returns.

Every artefact this SKILL produces serves three readers simultaneously: the user returning to their own work weeks or months after the session; the `category-retrospective` route aggregating structured signal across the corpus; and the `foundation-impact` route reading the artefact's `provenance-citations` array to scope its per-artefact analysis of foundation drift. All three readers depend on the prose reasoning trail and the structured YAML appendix being written with equal care. The prose-over-lists convention from `.frameworks/brand/references/communication-style.md` applies throughout the session and the artefacts it produces — complete sentences in flowing paragraphs, lists reserved for genuinely enumerable surfaces such as the YAML appendix keys, the re-entry routing options, and the context loading sequence.

## Context Loading on Startup

Before entering Phase 1 and before any user approval gate, the SKILL loads the runtime state it will consult for the rest of the session. The loads are ordered so that the pre-init refusal checks come first — if the discovery foundation is absent or the brand tree is missing, the SKILL can route straight to the appropriate refusal branch without wasting a phase gate. The scope is bounded to a single framework: nothing reads more than it needs to, and no sibling framework's definition, question index, or artefact is loaded.

Load, in order:

1. The subject id from the first positional argument. If it is missing, ask the user for it before proceeding.
2. The framework id from the second positional argument. If it is missing, ask the user for it before proceeding.
3. Probe `.context/brand/` for existence. If the directory does not exist, or exists but is empty, route immediately to Pre-init Refusal Branch 2 and stop without writing anything.
4. Probe `.context/discovery/subjects/{subject-id}/foundation.md` for existence. If the file is absent, route immediately to Pre-init Refusal Branch 1 and stop without writing anything. This is a brand-specific check beyond discovery's runner: the brand runner consumes the discovery foundation as upstream input and the `foundation-impact` route reads the `provenance-citations` the runner captures; without a foundation, that downstream chain has no substrate to work against.
5. Read `.context/brand/frameworks/index.yaml` — the framework registry. Locate the entry whose `id` matches the supplied framework id. Confirm the entry exists and read its `category` field (one of `verbal`, `visual`, `system`). If the entry is absent, surface an error naming the unrecognised framework id and stop.
6. Read the framework definition at `.context/brand/frameworks/{framework-id}.md`. Read the Purpose paragraph, the Coverage map, and the Facilitator notes section in full. The Facilitator notes are the source of per-framework facilitation variance — including the System category's structured-form-fill bias cue and the per-framework visual-artefact embedding affordance descriptions where present — and are read verbatim into context so the session rhythms, tactical moves, and embedding affordances specific to this framework are available throughout Phase 2.
7. Read the question index at `.context/brand/questions/{framework-id}/index.yaml`. The `coverage_lenses[]` array at the top of this file defines the lens set Phase 2 tracks; the `questions[]` entries follow the schema `{id, weight, lens, status, summary, file}` and drive the deployment loop in Phase 2.
8. Run the re-entry probe glob `.context/brand/subjects/{subject-id}/sessions/{framework-id}-v*.md`. Presence of any match triggers Element 1's re-entry detection flow in Phase 1.
9. Optionally read `.context/brand/config/preferences.yaml` if the file is present. Honour facilitator preferences for the rest of the session. The key `logic-treatment-prompt-style: at-close | in-composition` governs when Logic-Treatment tagging is prompted: the v1 default is `at-close` (Option A, prompted in Phase 3); when the preference is `in-composition`, the runner shifts to Option C and captures Logic-Treatment tags throughout Phase 2's workshop loop as principles, assets, and rules emerge. Absence of the file is not an error; all preferences have documented defaults.

If step 3 fails because `.context/brand/` does not exist or is empty, route to Pre-init Refusal Branch 2 and stop. If step 4 fails because `.context/discovery/subjects/{subject-id}/foundation.md` is absent, route to Pre-init Refusal Branch 1 and stop. Both branches run before Phase 1's user-approval gate so the SKILL never consumes a gate to deliver them.

## Pre-init Refusal

Two branches. Branch 1 fires when the discovery foundation is absent; Branch 2 fires when the brand tree is absent. Branch 1 takes precedence — evaluate the foundation check (step 4) before the brand-tree check (step 3) so a subject without a foundation receives the more actionable error (run discovery first) rather than the brand-init message.

**Branch 1 — Discovery foundation absent.** If `.context/discovery/subjects/{subject-id}/foundation.md` is absent, print the following refusal message and stop. Do not create any directory, do not touch the registry, do not write a stub artefact:

```
.context/discovery/subjects/{subject-id}/foundation.md is absent. The brand
framework runner consumes the discovery foundation as its upstream input;
provenance-citations in every session artefact name H2 sections of this file,
and the foundation-impact route reads those citations for its analysis.
Without a foundation, the runner cannot ground its provenance capture.

Recovery path:

1. Run discovery against this subject if you haven't already:

     /discovery discovery {subject-id}             # to run a workshop session
     /discovery synthesise-foundation {subject-id}  # to produce foundation.md

2. Once foundation.md is in place, re-invoke this route:

     /brand brand-framework {subject-id} {framework-id}

No session artefact was written.
```

**Branch 2 — Brand tree absent.** If `.context/brand/` does not exist or is empty, print the following refusal message and stop. Do not create any directory, do not touch the registry, do not write a stub artefact:

```
This project has not yet been initialised for the brand framework. The
.context/brand/ tree does not exist on disk.

Run the init route to scaffold the tree with the framework registry,
question corpus, and category templates, then re-invoke this route:

     /brand init

Once init completes, re-invoke:

     /brand brand-framework {subject-id} {framework-id}

No session artefact was written.
```

## Phase-Gated Session Flow

The session runs in three phases. Each phase ends with an explicit "wait for user approval" gate using the gating language praxis `create-spec` establishes: "Wait for user to explicitly approve moving forward, then proceed to Phase N." The gates are load-bearing rather than ceremonial — they are what makes mid-session re-entry possible. A user can close the conversation at any gate and return hours or weeks later; the re-entry logic in Element 1 reads the artefact's prior state and picks up from the appropriate gate. Do not collapse any gate into an autonomous transition, even when the conversation feels like it is flowing in one direction.

### Phase 1 — Subject Load and Re-entry Check

Confirm the subject id and framework id loaded in Context Loading. If the path `.context/brand/subjects/{subject-id}/` already exists, summarise what is present: which sessions have completed (by reading the filenames under `sessions/`), and whether any prior session artefact exists for the specific dispatched framework. For the dispatched framework, run Element 1's re-entry probe against `{framework-id}` specifically — not across the category, not across all frameworks — and surface the routing options if a prior artefact is found. When a prior artefact carries `logic-treatment-tags` from a previous session, include a summary of those tags in the prior-session summary so the user can decide whether to revisit or refine them in the new session.

If the subject is new (no directory under `subjects/{subject-id}/`), describe what Phase 3 will create: a subject directory with a `sessions/` subdirectory, and for frameworks whose loaded `category` field is `visual` or `system`, an `assets/working/{session-id}/` subdirectory for any standalone working artefacts produced during Phase 2's workshop loop. The SKILL does not write any of this in Phase 1; the write happens at artefact-close time in Phase 3.

Gate sentence (verbatim): "Ready to proceed to the framework workshop, or do you want to adjust anything? Wait for user to explicitly approve moving forward, then proceed to Phase 2."

### Phase 2 — Conversational Workshop Loop

Open by presenting the framework's Purpose paragraph drawn from its definition file, so the user knows the frame of the conversation ahead. The Facilitator notes loaded from the framework definition file at Context Loading step 6 are your guide for session rhythm, tactical moves, and the per-framework lenses that tend to produce depth or resistance in this framework — they are available in full and should inform your facilitation throughout; they are not a checklist to recite but a working resource to draw on as the conversation moves.

Deploy questions iteratively from the loaded question index, starting with higher-weighted entries (weight 3 or above where present; otherwise the highest weight available in the corpus) and adjusting toward lower-weighted or follow-up questions as the conversation reveals where the subject has depth to offer. After each question, note the user's response in the running coverage vector (Element 2) — which lens the question targets, whether the answer produced depth, what follow-up emerged. Log each deployment into the in-memory questions-deployed list using the entry shape Element 3 specifies (`{id, lens, user-depth-flag, confidence-on-answer, follow-up-emerged}`).

**Visual-artefact authoring permission.** The framework definition's Facilitator notes (loaded verbatim at Context Loading step 6) describe per-framework embedding affordances where they apply. When the loaded Facilitator notes describe visual-artefact embedding affordances for this framework, the runner is authorised to author those artefacts during the workshop loop. The types of artefacts named in framework Facilitator notes may include mermaid diagram blocks, inline HTML swatches, SVG, image references, spacing or radius or motion matrices, modular-scale tables, and similar structured visual outputs. The runner reads the dispatched framework's Facilitator notes verbatim into context and surfaces these descriptions during Phase 2 — facilitation variance lives in the per-framework definition files at `.context/brand/frameworks/{framework-id}.md`, not in this runner body. Inline-embedded artefacts (mermaid blocks, HTML, SVG, image references) land in the session artefact's prose section. Standalone working artefacts — separate SVG files, downloaded images, intermediate sketches — land at `.context/brand/subjects/{subject-id}/assets/working/{session-id}/{filename}`, where `{session-id}` is the session's filename without the `.md` extension (e.g., `spacing-shape-motion-v1`).

When the loaded preferences file carries `logic-treatment-prompt-style: in-composition` (Option C), the runner captures Logic-Treatment tags throughout this Phase 2 loop as principles, assets, and rules emerge, rather than at Phase 3 close. The user is prompted during the workshop conversation: "Is this a **logic** (invariant — AI must enforce as hard constraint; the brand is broken if violated) or **treatment** (variable — AI applies as soft preference; the brand holds this with flexibility)? Name any rationale." Tags are accumulated in the in-memory `logic-treatment-tags` list as the session proceeds. The v1 default is Option A (at-close, prompted in Phase 3 below); Option C activates only when the preference key is explicitly set to `in-composition`.

At natural break points — every five or so questions, or when the user's energy signals a lull — surface the current coverage state. Name which lenses have been touched, which remain, and ask whether to extend into a gap or close the framework. If the user flags the framework as complete (explicitly by saying so, or implicitly by offering nothing further on any open lens), transition to Phase 3.

Gate sentence (verbatim): "Ready to close the session and produce the artefact, or do you want to revisit any part of the conversation? Wait for user to explicitly approve moving forward, then proceed to Phase 3."

### Phase 3 — Artefact Close

Synthesise the session into the artefact format specified in Element 3. Write the prose reasoning trail as flowing paragraphs — not bullet lists — covering what was asked, what surfaced, where depth emerged, and where friction appeared.

**Logic-vs-Treatment tagging (Option A — v1 default).** When the loaded preferences carry the default `at-close` style (or when the preferences file is absent), prompt the user before populating the YAML appendix: "For each of the principles, assets, or rules this session produced, is it **logic** (an invariant — AI must enforce as hard constraint; the brand is broken if this is violated) or **treatment** (a variable — AI applies as soft preference; the brand holds this with flexibility)? Name each and tag with rationale." Capture user responses into the `logic-treatment-tags` array (each entry: `{artefact-name, tag: logic|treatment, rationale}`). When Option C was active during Phase 2 (preference `in-composition`), this at-close prompt is skipped — the tags were accumulated during the workshop loop and the in-memory list carries the accumulated entries.

**Provenance-citations capture.** Prompt the user: "Which sections of `foundation.md` did this session draw from? Name the H2 section titles." Capture into the `provenance-citations` array (each entry: `{foundation-section: "..."}` naming the H2 section title string, e.g., "Brand purpose", "Audience"). This is the substrate the `foundation-impact` route reads to scope its per-artefact analysis.

Populate the rest of the YAML appendix: `questions-deployed`, `lenses-touched`, `session-retrospective-notes`, `re-entry-markers`. Ask the user for retrospective notes before sealing the file: "Anything you want to capture before closing — a tension you noticed, a follow-up you want to carry forward, a signal for a future retrospective?"

When `prompt-for-session-notes-at-close` is explicitly `false` in the loaded preferences, write an empty `session-retrospective-notes` string and skip the retrospective prompt. Otherwise include the prompt — the default is true.

Write the artefact to `.context/brand/subjects/{subject-id}/sessions/{framework-id}-v{n}.md`, choosing `{n}` per Element 1's re-entry routing decision (continue appends to the existing file; fresh opens v{n+1}).

Run structural validation: confirm the artefact is present on disk, the YAML appendix is well-formed, and all six required keys are present (`questions-deployed`, `lenses-touched`, `logic-treatment-tags`, `provenance-citations`, `session-retrospective-notes`, `re-entry-markers`). Then commit per Element 4's commit discipline. The commit step runs only after validation succeeds.

Gate sentence (verbatim): "Artefact written and committed: {commit hash} — {framework-id}-v{n}.md. Close the session, or keep going? Wait for user to explicitly approve moving forward."

## The Four-Element Contract

The four elements below are the load-bearing structural requirements for this route. Each appears as its own H3 section beneath this H2 and is independently spot-checked by downstream audits.

### Element 1 — Re-entry Detection

Given `{subject-id}` and `{framework-id}`, the re-entry probe runs the glob pattern `.context/brand/subjects/{subject-id}/sessions/{framework-id}-v*.md` and collects any matches. Sort matches by the numeric suffix `{n}` so the highest-numbered file is identified as the latest prior version. The probe is scoped to the single dispatched framework — it does not glob across sibling frameworks or the category.

If matches exist, read the latest version's YAML appendix. Present a summary to the user that includes the prior framework id and version, the lenses touched in that prior session (from `lenses-touched`), the questions deployed (from `questions-deployed` — at minimum the ids and their depth flags), the user's closing annotations (from `session-retrospective-notes`), and any follow-ups that emerged (from the `follow-up-emerged` strings across the questions-deployed entries). When the prior artefact carries `logic-treatment-tags`, include a summary of those tags so the user can decide whether to revisit or refine them in the new session. The summary is conversational prose, not a raw dump of the YAML; the goal is to let the user remember where they were without forcing them to re-read the artefact themselves.

Then ask: "Continue this session (append to v{n}), start a fresh v{n+1}, or switch framework?" Route the user's choice as follows:

- **Continue** — Append to the existing file. Load its existing `questions-deployed` and `lenses-touched` arrays into the session's in-memory state so Phase 2's deployment loop does not redeploy questions already asked in the prior session. At Phase 3 close, edit the existing file rather than writing a new one; populate `re-entry-markers` with `{predecessor: "{framework-id}-v{n-1}.md", continuation-point: "brief description"}` when this continuation is extending a yet-earlier session.
- **Fresh v{n+1}** — Open a new artefact at the path with the incremented version suffix. Do not replay the prior session's questions; instead, summarise at session close how the new session relates to the prior one (this goes into the new artefact's prose section, not its appendix).
- **Switch framework** — The user wants to run a different framework entirely. Return this preference to the orchestrator so it can dispatch the new framework. Do not carry any state from the prior framework's probe.

If no matches exist, Element 1 records no prior state and the session proceeds as a fresh v1 against that framework.

### Element 2 — Coverage-Map Tracking (Manual, v1)

During the framework's session, maintain a running coverage vector: the set of lens ids (drawn from the framework's `coverage_lenses` in the loaded question index, which mirrors the Coverage map in the framework's definition file) that have been touched by questions deployed so far. A lens is counted as touched the first time a question tagged with that lens is deployed and answered — subsequent questions on the same lens deepen the touch but do not re-count it.

At natural break points in the session — every five or so questions, or whenever the user's pace signals a lull — surface the remaining gaps as part of the conversation rather than as an out-of-band report. An example phrasing: "We've not yet touched the `motion-easing-and-duration` lens on spacing-shape-motion — want a question there, or close without it?" At Phase 3 close, the final coverage vector lands in the artefact's appendix as the `lenses-touched` array.

This is v1 behaviour. The SKILL tracks coverage manually because the corpus is presently too small to support statistical selection — each framework carries on the order of five to ten questions, and a scoring model on that volume would overfit to noise. A CAT-style (computerised adaptive testing) algorithmic question-selection approach is documented here as future direction and is explicitly not implemented in v1. Later phases of the framework's own evolution can revisit algorithmic selection once usage data has accumulated across many subjects; until then, manual tracking keeps the SKILL legible and lets the facilitator's judgement carry the load.

### Element 3 — Session-Artefact Format

Every invocation of this SKILL produces exactly one artefact file. One SKILL invocation produces one artefact, by orchestrator-dispatch construction — the orchestrator dispatches per framework, so per-framework-per-invocation atomicity is guaranteed. The artefact path is `.context/brand/subjects/{subject-id}/sessions/{framework-id}-v{n}.md`. The filename carries the version inline: `v1` is the first session against that framework for that subject, `v2` is the second, and so on.

The file shape:

- **H1 title**: `# Session: {framework-id} — {subject-id} — v{n}`
- **Prose section**: a narrative reasoning trail written as flowing paragraphs. When the prose naturally groups under multiple sub-lenses of the framework's coverage map, H2 sub-headings for each lens may be used; otherwise the prose is a single continuous narrative under no sub-headings. For frameworks whose Facilitator notes describe visual-artefact embedding affordances, inline-embedded artefacts (mermaid blocks, inline HTML swatches, SVG, image references) land in the prose section per Phase 2's visual-artefact authoring permission. The prose records what was asked, the character of the answers, the moments of depth or deflection, the follow-ups that emerged, and any tensions surfaced against the framework's lens structure or against prior sessions of the same framework.
- **Separator**: a literal `---` horizontal rule.
- **YAML appendix**: a fenced YAML block (triple backticks, `yaml`) with these six keys in this order:
  - `questions-deployed` — an array. Each entry has the shape `{id, lens, user-depth-flag, confidence-on-answer, follow-up-emerged}`. The `id` is the question id from the framework's question index. The `lens` is the lens id from the framework's coverage map that this question targets (copied from the question's `lens:` field in the question index). The `user-depth-flag` is a boolean recording whether the answer produced depth. The `confidence-on-answer` is one of `high | medium | low`, the facilitator's read of how confident the answer felt. The `follow-up-emerged` is either a string capturing the follow-up question the answer produced, or `null` if none emerged.
  - `lenses-touched` — an array of lens ids drawn from the framework's coverage map, listing which lenses were reached during this session.
  - `logic-treatment-tags` — an array. Each entry has the shape `{artefact-name, tag: logic|treatment, rationale}`. `artefact-name` names the principle, asset, or rule the session produced. `tag` is either `logic` (an invariant; AI must enforce as a hard constraint; the brand is broken if violated) or `treatment` (a variable; AI applies as a soft preference; the brand holds this with flexibility). `rationale` is a string explaining the classification. Populated at Phase 3 close per Phase 3's Logic-Treatment tagging prompt (Option A default) or accumulated throughout Phase 2 (Option C, when `logic-treatment-prompt-style: in-composition` is set in the preferences). **Brand-specific addition beyond discovery's schema.**
  - `provenance-citations` — an array. Each entry has the shape `{foundation-section: "..."}` naming a foundation.md H2 section title string (e.g., "Brand purpose", "Audience"). Populated at Phase 3 close per Phase 3's provenance-citations prompt. This is the substrate the `foundation-impact` route reads to scope its per-artefact analysis. **Brand-specific addition beyond discovery's schema.**
  - `session-retrospective-notes` — a string; the user's closing annotations captured at Phase 3's retrospective prompt. Empty string when the user had nothing to add (or when the preference disables the prompt).
  - `re-entry-markers` — either `null` (when the session is a fresh v1 or a fresh v{n+1} with no continuation) or an object of shape `{predecessor: "{framework-id}-v{n-1}.md", continuation-point: "brief description"}` when the session extends a prior one (Element 1's continue routing).

Example YAML appendix (matches the canonical source shape byte-for-byte):

```yaml
questions-deployed:
  - id: q1
    lens: {lens-id}
    user-depth-flag: true
    confidence-on-answer: high
    follow-up-emerged: "{string or null}"
lenses-touched:
  - {lens-id}
logic-treatment-tags:
  - artefact-name: "{name of principle/asset/rule}"
    tag: logic            # logic | treatment
    rationale: "{string}"
provenance-citations:
  - foundation-section: "Brand purpose"
  - foundation-section: "Audience"
session-retrospective-notes: "{string or empty}"
re-entry-markers: null    # or {predecessor: "...", continuation-point: "..."}
```

This schema mirrors `.frameworks/brand/routes/init/SKILL.md` File 2 of 8 (the session template scaffolded by `/brand init`) and the spec's Data Models / Session artefact section; any drift is a finding.

### Element 4 — Commit Discipline

Every artefact this SKILL writes is committed before the Phase 3 close gate fires. The commit step is a required part of Phase 3, not a downstream user task — leaving artefacts uncommitted in the working tree exposes them to `git restore`, accidental amendment into an unrelated commit, or quiet loss when the user moves to another branch. Because one invocation produces one artefact (plus any standalone working artefacts from Phase 2's visual-artefact authoring), one invocation produces one commit.

The commit step runs only after the artefact validation succeeds — confirm the file is present on disk and the YAML appendix is well-formed and carries all six required keys before staging. A commit of a broken artefact is harder to recover from than no commit at all.

For the artefact, the commit step:

1. Stages only the artefact file — `git add .context/brand/subjects/{subject-id}/sessions/{framework-id}-v{n}.md` — plus any standalone working artefacts at `.context/brand/subjects/{subject-id}/assets/working/{session-id}/` if the Facilitator notes described standalone-artefact affordances and standalone artefacts were produced during Phase 2. Do not use `git add .`, `git add -A`, or path globs that could pick up unrelated changes. The SKILL's write-scope is the artefact file plus standalone working artefacts; the commit's stage-scope matches exactly.
2. Composes a commit message with the subject line `{framework-id} session for {subject-id} (v{n})`, followed by a one-paragraph body summarising what the session covered: lenses touched, any re-entry-marker that links this session to a predecessor. When Logic-Treatment tags were captured (Option A or Option C), the body names the count (e.g., "Captured 3 logic tags + 2 treatment tags"). The body is readable as a standalone summary by a reviewer who doesn't open the artefact.
3. Runs `git commit` with the composed message via heredoc. Include the standard Co-Authored-By trailer per the user's project commit conventions if present.
4. Captures the commit hash and surfaces it to the user in the Phase 3 close gate. The hash is part of the close gate's transcript so the user has an immediate handle to refer back to or amend if needed.

When the session updates an existing artefact via Element 1's continue-routing decision (append to v{n} rather than open v{n+1}), the commit is still required — the message subject line uses "update" rather than the bare framework-id, e.g., `{framework-id} session update for {subject-id} (v{n})`.

## Future direction

The v1 Logic-Treatment tagging discipline runs as Option A: at session close in Phase 3, the user is prompted to tag each principle, asset, or rule the session produced as `logic` (invariant) or `treatment` (variable). The v2 upgrade target is Option C: in-composition tagging, where the runner captures Logic-Treatment tags throughout Phase 2's workshop loop as principles, assets, and rules emerge in conversation rather than waiting for the artefact-close prompt. The upgrade trigger is when at-close tagging starts feeling mechanical — when the session has moved so far from a given principle by the time Phase 3 arrives that the user has lost the immediate context that makes tagging feel grounded. Option C is gated on the `logic-treatment-prompt-style: in-composition` preference in `.context/brand/config/preferences.yaml`; when the preference is set, the runner shifts behaviour without any structural change to the SKILL. The Phase 7 behavioural validation will tell us whether Option A holds; if it doesn't, set the preference to `in-composition` and the runner adapts. Naming Option C explicitly here lets a future maintainer find and upgrade without spelunking — this is the "future direction" anchor the spec calls for.

## Boundaries

Runs in the main conversation thread as a single-voice facilitator. Does not spawn sub-agents. The three phase gates are required for re-entry — they are load-bearing rather than ceremonial, and they are what makes mid-session close-and-resume possible. Collapsing any gate into an autonomous transition would break Element 1's ability to pick up where the session left off.

Scope is one framework per invocation. This SKILL does not read any sibling framework's definition, question index, or prior artefacts — lazy context loading is the architectural commitment (AC11), and the SKILL's read scope is bounded by its single-framework responsibility. The orchestrator owns the decision of what runs next; this SKILL executes the dispatched framework and returns.

**No category-conditional branching in the SKILL body.** Facilitation variance — including the System category's structured-form-fill bias cue and per-framework visual-artefact embedding affordances — lives in the per-framework definition files at `.context/brand/frameworks/{framework-id}.md`, which the runner reads verbatim into context on dispatch (Context Loading step 6). The SKILL body must not contain `if category`, `category ==`, `switch.*category`, or any equivalent category-conditional branching expression. This is the cornerstone discipline anchored on the discovery v1→v2 collapse lesson: when facilitation variance is baked into the runner body rather than the framework definitions, the runner becomes a maintenance liability that requires code changes for each new framework that differs from the pattern. Keeping variance in the definition files means the runner never changes as the framework library grows. Auditable via `rg "if category"` / `rg "category =="` / `rg "switch.*category"` against the SKILL body — all three return 0 matches.

Does not run init. Discovery foundation absent → Pre-init Refusal Branch 1; brand tree absent → Pre-init Refusal Branch 2. Does not attempt to scaffold any tree.

Does not mutate the question corpus or framework definitions. Question weights, new question authorship, retirements, and coverage-map adjustments are the concerns of the `category-retrospective` route (bcf-5-3) and the `review-questions` route (bcf-5-4). Sessions are read-only against the corpus and against the framework definitions.

Writes only the single artefact file at `.context/brand/subjects/{subject-id}/sessions/{framework-id}-v{n}.md` plus any standalone working artefacts at `.context/brand/subjects/{subject-id}/assets/working/{session-id}/` where the framework definition's Facilitator notes describe standalone-artefact affordances. Every other file in `.context/brand/` is read-only from this SKILL's perspective.

The SKILL commits its own write per Element 4's commit discipline. Staging is scoped narrowly (per-file `git add`, never `git add .` or `-A`) to mirror the SKILL's narrow write-scope. The commit step is part of the SKILL's responsibility, not a downstream user task.

## What This Route Does NOT Do

Does not modify anything under `.claude/` or `.frameworks/`. The SKILL runs entirely within `.context/brand/` for its writes.

Does not invoke any other skill or auto-dispatch to a sibling route. The orchestrator owns dispatch — once this SKILL writes and commits its artefact, it returns control; it does not invoke `category-retrospective`, `foundation-impact`, `synthesise-system`, or any other route at session close. The user returns to the orchestrator for the next step.

Does not run validation commands, tests, or project tooling beyond the per-artefact `git add` and `git commit` of Element 4. No build commands, no linters, no validation pipelines — the SKILL is a conversational facilitator, not an executor of project-level tooling.

Does not skip the commit step. Phase 3 closes only after the artefact has been committed per Element 4. A session whose artefact was written but not committed is not a closed session — it is an unfinished session with work hanging in the working tree, exposed to loss.

Does not synthesise across sessions. Cross-session synthesis across a category is the `category-retrospective` route's concern. This SKILL produces the session artefacts that a retrospective later reads; it does not itself aggregate across them.

Does not write coverage gaps to any external ledger file. Gaps the user chooses not to extend are noted in the artefact's prose and `session-retrospective-notes`.

Does not branch on category. Facilitation variance lives in the per-framework definition's Facilitator notes — read verbatim at Context Loading step 6, surfaced in Phase 2, never re-implemented as category branching in the runner body. The `rg "if category"` / `rg "category =="` / `rg "switch.*category"` audit against the SKILL body returns 0 matches; any non-zero result is a Critical finding requiring refactor before the SKILL is deployed.
