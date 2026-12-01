# Generator result — fr-4-1 (`sitemap` route SKILL + behavioural validation)

## What was implemented

Two deliverables, authored main-thread (no subagent dispatch — the load-bearing
`conversational-skill-validation-discipline` departure):

1. **`.frameworks/frontend/routes/sitemap/SKILL.md`** — the first conversational route SKILL in the
   `frontend` tree. It walks a human through authoring the whole-site information architecture for one
   build target: a phase-gated main-thread workshop that reads the sibling brand/marketing/discovery
   context as a pushable starting position and writes exactly one artefact,
   `.context/frontend/subjects/{subject}/targets/{target}/sitemap.md`. It mirrors the proven
   conversational archetype at `.frameworks/brand/routes/brand-framework/SKILL.md` — full
   user-invocable frontmatter, `## Philosophy and Lifecycle Role`, `## Context Loading on Startup`
   (pre-init probe ordered early), `## Pre-init Refusal`, `## Phase-Gated Session Flow` with four
   H3 phases each closing on the verbatim canonical gate sentence, a named four-element contract,
   `## Boundaries`, and `## What This Route Does NOT Do` — while dropping the brand runner's
   framework-specific machinery (no question corpus, no coverage lenses, no per-framework versioning),
   because the sitemap route is dispatched directly and writes one non-versioned artefact per target.

2. **`generator/validation-evidence.md`** — the behavioural-validation record. Acting as the SKILL's
   own runtime, I exercised two scenarios and recorded the responses verbatim with source citations:
   Scenario 1 (a fresh target scaffolded by `init` but with no `sitemap.md`, reaching the first
   Phase 1 → Phase 2 gate, with the three live sibling excerpts surfaced verbatim and the simulated
   user turn `yes`), and the paired-negative Scenario 2 (a target whose state tree is absent, routing
   to Pre-init Refusal with its three required elements and writing nothing). A throwaway target tree
   (`fr4-fixture`) was built to mirror `init`'s scaffold, exercised, and removed at close; the repo
   returned to its pre-validation state.

Delegated-latitude decisions I resolved and recorded (see Deviations): the four-phase decomposition
(target-load/re-entry → sibling-context convergence → per-page IA loop → artefact close), the shape
of the four-element contract (Re-entry Detection / Sibling-Context Ingestion and Runtime Re-read /
Whole-Site Map Ownership / Sitemap-Artefact Format — the session-skill template's generic
skip-log/coverage-map elements have nothing to track here, so I authored task-appropriate elements),
and the self-commit decision (the route does **not** self-commit — it writes and leaves the commit to
the human present in the main-thread session).

## Files changed

- `/data/projects/wp-component-editor/.frameworks/frontend/routes/sitemap/SKILL.md` — created. The
  conversational `sitemap` route SKILL (new `routes/sitemap/` directory).
- `/data/projects/wp-component-editor/.context/praxis/specs/frontend-framework/tasks/fr-4-1/generator/validation-evidence.md`
  — created. The two-scenario behavioural-validation record with observation checklists, per-scenario
  PASS verdicts, cross-scenario observations, the A1 proposed AVL transition, and the cleanup evidence.

No other files were modified. The throwaway fixture under `.context/frontend/` was created and removed
within the validation; `git status .context/` is clean at close.

## Acceptance Reasoning

Per `session-skill.md`'s Acceptance Reasoning Enumeration. All citations are to
`.frameworks/frontend/routes/sitemap/SKILL.md`.

**Phase gates** (each phase ends with the canonical gate sentence; a `wait for user` grep returns one
hit per phase, four total):

- Phase 1 (`### Phase 1 — Target Load and Re-entry Check`, line 74) — gate at **line 80**: *"Ready to
  move into the sibling-context convergence, or do you want to adjust the target or the re-entry
  choice first? Wait for user to explicitly approve moving forward, then proceed to Phase 2."*
- Phase 2 (line 82) — gate at **line 86**: *"Ready to work through the pages one at a time, or do you
  want to keep shaping the page set first? Wait for user to explicitly approve moving forward, then
  proceed to Phase 3."*
- Phase 3 (line 88) — gate at **line 92**: *"Ready to synthesise the map and write sitemap.md, or do
  you want to revisit any page first? Wait for user to explicitly approve moving forward, then proceed
  to Phase 4."*
- Phase 4 (line 94, the closing phase) — gate at **line 100**: *"Sitemap written to
  .context/frontend/subjects/{subject}/targets/{target}/sitemap.md. Close the session, or keep
  refining the map? Wait for user to explicitly approve moving forward."* — no forward pointer, per
  the closing-phase convention. The `## Phase-Gated Session Flow` preamble (line 72) forbids gate
  collapse: *"Do not collapse any gate into an autonomous transition, even when the conversation feels
  like it is flowing in one direction."*

**Four-element contract** (`## The Four-Element Contract`, line 102):

- **Element 1 — Re-entry Detection** (line 106). Documents the single-file probe
  (`targets/{target}/sitemap.md`, a plain existence check — no version glob, because one sitemap per
  target refined in place), the prose summary presented when a prior artefact exists, and the two
  routing outcomes ("refine the existing map" / "start fresh") each with an explicit wait and no
  auto-dispatch. Uses "refine"/"start fresh" vocabulary, avoiding "switch"-framing.
- **Element 2 — Sibling-Context Ingestion and Runtime Re-read** (line 117). Documents how context
  resolves per `context-consumption.md` (brand `system/`, discovery `foundation.md`, marketing
  active-cycle `sessions/`), the pushable-starting-position discipline (free to push against sibling
  context, mixing in-box and out-of-box pages), and the runtime re-read / "the live file wins"
  instruction.
- **Element 3 — Whole-Site Map Ownership** (line 125). Documents that frontend owns sitemap
  authorship (marketing exposes no structured sitemap — an expected absence, not a gap), that the page
  set derives from the marketing inventory grounded in the discovery foundation, that the primary
  conversion door is surfaced, and that each page carries purpose / intent / primary-CTA / user-flow
  plus placement.
- **Element 4 — Sitemap-Artefact Format** (line 129). Documents the `sitemap.md` schema (path, one per
  target, H1 `# Sitemap — {target}`, intro paragraph, per-page `## {Page name}` + prose + fenced
  `yaml` block) and the block keys `page` / `purpose` / `intent` / `primary-cta` / `user-flow`
  (nested `entry`/`exit`), calling out `page` as the load-bearing downstream cross-reference key.

**Boundaries** (`## Boundaries`, line 144) — enumerated statements: runs main-thread as a single-voice
facilitator; does not spawn sub-agents; the four phase gates are required for re-entry; scope is
whole-site IA for one target; does not run `init` (routes to Pre-init Refusal when the tree is
absent); writes only `targets/{target}/sitemap.md`; reads-never-writes the sibling `.context/`
trees; does not commit its own artefact (leaves the commit to the human).

**What This Route Does NOT Do** (`## What This Route Does NOT Do`, line 156) — enumerated negatives:
no Blade / SEK YAML / interactivity (design-only boundary); does not author wireframes, designs, or
library pins (Phases 5–7); does not touch `playground/`; does not modify `.claude/` or `.frameworks/`;
does not invoke other skills or auto-dispatch; does not run project tooling, tests, or linters; does
not write into or propose changes back to the sibling `.context/` trees.

**Pre-init Refusal** (`## Pre-init Refusal`, line 44) — three required elements present in the refusal
code block: (1) explains the tree does not exist on disk ("…does not exist on disk, which means
/frontend init has not yet run for this target"); (2) concrete recovery path naming `/frontend init
{target}` and the `/frontend sitemap {target}` re-invocation; (3) explicit "No sitemap was written."
The section prose states it runs before Phase 1's gate.

**Cross-source schema parity (Element 4).** Element 4 mirrors the canonical fr-1-3 template
`.frameworks/frontend/templates/sitemap.md`. Verified at authoring time: the template carries H1
`# Sitemap — {target}`, an intro paragraph, per-page `## {Page name}` + prose + a fenced `yaml` block
with keys `page`, `purpose`, `intent`, `primary-cta`, and `user-flow` (nested `entry`/`exit`) — read
directly from the template. Element 4 reproduces this key set and ordering exactly. The spec's Data
Models section agrees on the framing ("`sitemap.md` (whole-site IA; light Markdown + small YAML
blocks)") and the per-target path `targets/{target}/sitemap.md`. No divergence across the three
sources; Element 4 explicitly instructs its runtime to read the template live and not re-open the
artefact-weight question fr-1-3 already settled.

**Portability.** `rg -i "wp-component-editor|wce-config|sek\.dev|tom-hopkins"` over the SKILL returns
**zero hits**. Subject and target are always `{subject}`/`{target}` parameters; the sample target is
framed illustratively ("e.g. `website`"). No `npm run`/`make` tooling invocations appear (the one
`rg "make "` hit is the English verb "make", not the build tool).

## Deviations

Three delegated-latitude decisions, each `pre_approved: true`, `budget_counted: false` — the task
prompt explicitly directed the generator to resolve and record them.

- **Phase decomposition** (`pre_approved: true`, `budget_counted: false`). Resolved the whole-site IA
  session into four phases: Phase 1 Target load and re-entry check; Phase 2 Sibling-context
  convergence (surface the marketing inventory + primary conversion door, present a pushable candidate
  page set); Phase 3 Per-page IA loop (settle purpose/intent/primary-cta/user-flow + placement per
  page); Phase 4 Artefact close (synthesise + write `sitemap.md`). Rationale: this is the sensible
  decomposition the prompt sketched, and it maps cleanly onto the artefact's structure (the per-page
  loop produces exactly the per-page YAML blocks Element 4 mirrors). Recorded because the prompt
  flagged the exact shape as delegated latitude.

- **Four-element contract shape** (`pre_approved: true`, `budget_counted: false`). The session-skill
  template's generic four elements (re-entry / skip-with-reason logging / coverage-map tracking /
  session-artefact format) do not map: the sitemap route has no question corpus or coverage lenses, so
  skip-logging and coverage-map tracking have nothing to track. Authored a task-appropriate contract
  instead: Re-entry Detection / Sibling-Context Ingestion and Runtime Re-read / Whole-Site Map
  Ownership / Sitemap-Artefact Format. Rationale: preserves the archetype's four-independently-
  spot-checkable-elements discipline while carrying the sitemap route's real load-bearing concerns
  (sibling ingestion and the runtime re-read; frontend's ownership of the whole-site map).

- **Self-commit vs defer-to-human** (`pre_approved: true`, `budget_counted: false`). The route does
  **not** self-commit its artefact (contrast the brand archetype, whose Element 4 is a commit
  discipline). Rationale: the frontend spec is silent on route self-commit; deferring the commit to
  the human present in the main-thread session keeps `agent-git-discipline` simple and matches the
  human-in-the-loop framing. Recorded in the SKILL's Boundaries ("Does not commit its own artefact")
  and Phase 4 ("Do not commit the file — leave the commit to the user").

## Coordination notes

None. The SKILL is a new file that reads the Phase 1–3 deliverables (`context-consumption.md`, the
`sitemap.md` template, `routes/init/SKILL.md`'s subject-resolution section) and the live sibling
`.context/` trees without modifying any of them. It assumes the fr-1-3 `sitemap.md` template schema
(Element 4 parity, verified above) and `init`'s subject-resolution rules (Context Loading step 2
mirrors them) — both dependencies are on already-passed predecessor tasks, read live at authoring time.

## Lessons applied

- **`conversational-skill-validation-discipline`** (weight 4). Applied at the behavioural-validation
  level. The generator ran main-thread as the SKILL's own runtime (no subagent dispatch), producing
  each scenario response from the authored SKILL prose and recording it verbatim in
  `validation-evidence.md`. All three of the discipline's sub-disciplines are exercised: (1)
  main-thread execution; (2) verbatim-recording-from-SKILL-prose — every quoted sibling excerpt
  (discovery intent line, marketing primary-conversion-door, brand voice cue) was `rg -F`-verified
  byte-for-byte against its live source before recording, cited by file + structural marker; (3) the
  three-layer cross-check is set up for the evaluator's independent Phase Behavioural-S re-read (Layer
  2) and the reviewer's Appendix A (Layer 3). The simulated-user-input vocabulary anchor is honoured:
  the acceptance turn is recorded as the canonical `yes`, and Scenario 2 records the stop-at-refusal
  behaviour without a fabricated gate answer.

- **`spec-assumption-verification`** (weight 3, template-author-embeds-runtime-reverification
  sub-pattern, two-level). Applied at both levels. Authoring-time: I verified the sibling seams
  against the live sources (confirmed the active marketing cycle is `2026-h2`, the conversion-hub
  session is `conversion-hub-v1.md`, and each quoted excerpt exists verbatim). Runtime: the SKILL
  itself carries a runtime re-verification instruction ("re-read the live sibling artefacts… the live
  file wins") in both `## Context Loading on Startup` and Element 2, so the future runtime re-checks
  the live sources rather than trusting a frozen snapshot. This is exactly the two-level discipline the
  task prompt called load-bearing.

- **`agent-git-discipline`** (universal, visibly present). No `git add`/`git commit` was run — only
  `git status`/`git diff` for state inspection. The orchestrator owns the commit. The authored SKILL
  extends the same discipline to its own runtime (the route does not self-commit; Deviation 3).
