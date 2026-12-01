# Generator — translate-to-angle template + angle-artefact schema + `./content` convention

You are a generator authoring praxis-framework markdown/YAML content. Your deliverable is the `translate-to-angle` generator template for the content-generation task shape: the template a future content pipeline reads when it runs its angle-assembly step. You are writing the prompt content that a later executing agent will follow — not running translate-to-angle yourself.

This is markdown/YAML authoring. You do not write application code, run tests, or touch anything outside the files named below.

## What you are building

Three things, which may live in one file or a file-plus-sibling as you judge best:

1. **`.context/praxis/templates/generator/translate-to-angle.md`** — the generator template for the angle-assembly step. This is the primary deliverable.
2. **The fixed angle-artefact schema** — the shape of the artefact translate-to-angle writes to `./content/{piece}/`. Document it inside `translate-to-angle.md`, or in a sibling reference under `.context/praxis/templates/` if the schema is substantial enough that a standalone reference reads better. State the choice in your handoff.
3. **The `./content/{piece}/` convention** — documented in the template: where content pieces live, why they live at the repository root rather than under `.context/` (this is generated content, not project context), and what the piece folder holds.

Do not create the `./content/` tree itself or any example piece. Your deliverable is the template and its documented conventions, not a content instance.

## Read before you write (runtime reads — the live files are authoritative)

Your `context` array is empty by design. Read these at session start; where a file's content disagrees with anything stated in this prompt, the live file wins and you note the drift in your handoff.

Corpus bundle the angle-assembly template must assemble from — verify each path resolves before you reference it, and read enough of each to describe accurately what translate-to-angle should pull from it:

- `.context/discovery/subjects/wp-component-editor/foundation.md` — the arbitrated reader/audience definition.
- `.context/discovery/subjects/wp-component-editor/syntheses/audience.md` — deeper audience tiers and held-open tensions.
- `.context/brand/subjects/wp-component-editor/system/voice.yaml` — tone spectra, terminology bank, the em-dash / AI-tell ban and banned-terms list.
- `.context/brand/subjects/wp-component-editor/system/prompts/blog-opener.md` — long-form opener discipline.
- `.context/marketing/subjects/wp-component-editor/cycles/2026-h2/sessions/production-workflow-v1.md` — the ratified altitude rule and the `translate-to-angle` stage definition.
- `.context/marketing/subjects/wp-component-editor/cycles/2026-h2/sessions/audience-positioning-inputs-v1.md` — the cycle-current reader map, the register-by-surface rule, and the three seam flags.
- `.context/marketing/subjects/wp-component-editor/cycles/2026-h2/sessions/repurposing-engine-v1.md` — the per-channel facet assignments (LinkedIn / Bluesky / Mastodon, differentiated by facet, with per-channel altitude and register). This is the canonical source for the angle artefact's per-channel facet map. The angle sets the facet map once (immutably); Phase 5 derivative generation later executes against it.
- `.context/praxis/research/content-generation/research-findings.md` — Section 1 assembles the bundle and names the seams.

Praxis-shape references so your template fits the framework:

- `.context/praxis/templates/generator/skill-implementation.md` — the template family yours belongs to (prompt-structure conventions, self-containment discipline, minimal-change discipline).
- `.context/praxis/templates/base/co-authoring-pipeline.yaml` — the downstream pipeline shape content pieces compose from. Read it so translate-to-angle's relationship to the co-authoring loop is stated correctly.
- `.context/praxis/templates/handoff/generator-result.md` and `.context/praxis/templates/handoff/process-reflection.md` — the schemas for your own output.

## Predecessor Output (what Phase 1 actually built — build against this, not the plan's sketch)

Phase 1 shipped the opt-in co-authoring/pause step primitive. Read the current state of these files before you write; do not assume original contents.

- The step-type field is live in `.frameworks/praxis/references/task-folder-schema.md`. The `type` field takes `human`, `orchestrator`, `co-authoring`, or is absent (the default: an ordinary autonomous subagent dispatch). The `co-authoring` value is canonically defined there; `.context/praxis/templates/base/co-authoring-pipeline.yaml` is its realisation.
- `co-authoring-pipeline.yaml` uses the **flat-array** `pipeline:` dialect (a list of step objects with `step:`/`type:`/`prompt:`/`context:`/`dynamic:`/`handoff:` keys, with `decisions:` layered onto the `type: co-authoring` step). Its steps are `generator` → `co-author` (`type: co-authoring`, with `decisions: {satisfied → documentation, continue → co-author}`) → `documentation`. Handoff turns reuse the standard `handoffs/{step}-result-{iteration}.md` numbering.
- work-next runs a `type: co-authoring` step main-thread (present → wait → act → loop-on-`continue` → resume-on-`satisfied`); the stopping condition is the human's judgement, with no auto-evaluator verdict.

Load-bearing consequences for translate-to-angle:

- **No `translate-to-angle` step id, angle-artefact filename, or `./content/...` path is committed anywhere in Phase 1.** You are defining them fresh. You are therefore free to choose the step id, the artefact filename, and the piece-folder layout — but match the committed conventions: the flat-array `pipeline:` dialect, `handoffs/{step}-result.md` handoff naming, and `./content` as the content-target root (work-next already names `./content` as the co-authoring content target).
- **translate-to-angle is an autonomous assembly-and-citation step, not a co-authoring step.** Its job is to assemble and cite the angle from the corpus, not to invent it, and not to run a human-in-the-loop drafting loop. The angle is written once and is immutable for the life of the piece; translate-to-angle is a true commit gate — if the angle needs to change, that is the signal to start a new content piece, not to re-run this step. Make the template say this plainly. (If you judge that a human commit-confirmation belongs at the end of the step, describe it as a single confirmation gate on an already-assembled angle, distinct from the co-authoring loop — do not turn translate-to-angle into a co-authoring step.)

## What the template must contain

Draw the substance from the corpus at runtime; the requirements below are the contract, not the content.

- **A role/goal statement** framing translate-to-angle as assembly and citation of a fixed angle, not invention.
- **The corpus read-bundle**: the eight source paths above, each with a one-line "what to pull from it," and an instruction to read them live at runtime.
- **The altitude-rule citation discipline**: the altitude rule already exists and is ratified — the template must instruct the executing agent to cite it from `production-workflow-v1.md` rather than reinvent it, and to verify the cited wording against that file at runtime. (The rule, in essence: pitch the piece credible-to-the-target-developer but legible-to-a-junior; route genuinely deep technical detail to the docs. Confirm the exact ratified wording against the source before quoting it.)
- **The three-seam reconciliation rule**: the corpus carries three live seams — the category noun (discovery/voice say "section system"; the cycle says "section editor"), the cycle-scope question (dev-tier-only), and the term hazards ("agency" and "page builder" are hazardous; "page builder" is a banned term the angle must not lean on for adjacency). The template must instruct the agent to resolve all three by treating the **marketing cycle briefing as authoritative**, and to verify the seam flags against `audience-positioning-inputs-v1.md` rather than trusting any paraphrase.
- **The fixed angle-artefact schema**: the artefact carries the reader and audience, the altitude call, voice-and-tone pointers, the per-channel facet map, the resolved category noun and term-hazards, and citations back to the corpus sources it assembled from. Define the concrete key set and shape. Every substantive key must trace to a corpus source, and the schema must require inline citations (source path, and section/anchor where practical) so a reader can audit the angle back to its origins. For the **per-channel facet map** specifically, the canonical source is `repurposing-engine-v1.md`'s facet assignments (per-channel facet + altitude + register), reconciled with `audience-positioning-inputs-v1.md`'s register-by-surface rule for the site/docs surfaces; pin both so the key is not left under-sourced.
- **The immutability / commit-gate statement**: the angle is set once, before any downstream task runs, and does not change for the life of the piece.
- **The `./content/{piece}/` convention**: repository-root location and rationale (generated content, not project context), and what the piece folder holds (the fixed angle artefact now; the versioned drafts, change-rationale trail, and `derivatives/` set are added by later phases — name them as the folder's eventual contents without authoring them here).
- **An output-format section** pointing the executing agent at the handoff templates it writes, and a process-reflection instruction.

## Disciplines to apply

**spec-assumption-verification (prescribed).** The corpus seams and the altitude-rule wording are spec-author assumptions until verified against the real corpus. Bake the *verify-at-runtime* discipline into the template: the executing agent must confirm the category noun, the cycle scope, the term hazards, and the altitude-rule text against the live corpus files before committing them to an angle — not trust this prompt's or the spec's paraphrase. Your own authoring must do the same: read the corpus files and describe what is actually there. Do not assert a corpus fact you have not read.

**cross-source-schema-parity (prescribed).** The angle-artefact schema mirrors the corpus sources it assembles from — reader/audience keys trace to `foundation.md` + `audience.md`, voice/tone keys to `voice.yaml`, the altitude call and facet map to the marketing cycle sessions. Author the schema so each key names its canonical source, and after writing, run an `rg -F` self-check confirming every corpus source you cite as an angle input is named at its real path in the template. State the parity claim in your handoff's Acceptance Reasoning: for each angle-artefact key group, name the corpus source it derives from and confirm the path is cited verbatim.

## Boundaries

You do not run tests, type-check, lint, or build — a separate evaluator handles verification. You do not write progress entries or update task status — a separate documentation agent handles that. You do not run `git` staging or commits — the orchestrator owns commits. You do not spawn sub-agents. Touch only the files named under "What you are building"; do not create the `./content/` tree or any example content piece.

## Output format

When you finish, return a summary in the generator-result handoff format (`.context/praxis/templates/handoff/generator-result.md`): what was implemented, files changed, deviations (with rationale), and lessons applied. Enumerate each prescribed lesson (`spec-assumption-verification`, `cross-source-schema-parity`) by id and describe concretely how it fired — the specific runtime read that verified a seam, the `rg -F` parity self-check, the per-key source tracing.

Because the angle-artefact schema and the corpus-bundle selection are design decisions, include an **Acceptance Reasoning** section that enumerates the contract your deliverable meets: the angle-artefact key set and each key's canonical corpus source; the three seams and how the template routes each to the cycle briefing; the altitude-rule citation and the source it points at; the `./content/{piece}/` convention statement. Make it enumerable, not a summary — the evaluator cross-checks each claim against the deliverable in its Pattern-Parity and Qualitative phases.

After completing all implementation work, write a brief process reflection to `handoffs/process-reflection-generator.md` using the format defined in `.context/praxis/templates/handoff/process-reflection.md`. Focus on tool-call friction (failed reads, discovery loops, repeated searches), not on what you implemented.
