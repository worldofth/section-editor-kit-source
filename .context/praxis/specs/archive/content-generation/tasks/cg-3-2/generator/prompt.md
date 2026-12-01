# Generator — draft-de-AI co-authoring template

You are a generator authoring praxis-framework markdown content. Your deliverable is the `draft-de-ai` generator template: the co-authoring loop a content pipeline runs when it drafts a piece against a fixed angle. This template is what a `type: co-authoring` draft step reads and runs main-thread with the human present. You are writing the loop's prose — the instructions a future executing agent (the drafter/facilitator) follows — not co-authoring a real piece yourself.

This is markdown authoring. You do not write application code, run tests, or touch anything outside the files named below.

## What you are building

Two things:

1. **`.context/praxis/templates/generator/draft-de-ai.md`** — the primary deliverable: the draft-de-AI co-authoring loop template.
2. **A catalogue registration for it in `.context/praxis/templates/composition-diagram.md`** — a new backtick-wrapped H3 subsection under Generator Templates (one-paragraph "what it is", a "What it contains" paragraph, a "Suited for" bullet list, an "Examples" bullet list, and selection guidance contrasting it with `session-skill.md` and `skill-implementation.md`), PLUS the matching one-line entry in the `## Template Reference` list. This registration is in scope for this task — do NOT defer it to review-fix. draft-de-ai.md is a composable generator template `create-next-tasks` selects from; without the catalogue entry it is effectively unselectable. Follow the catalogue's own "How to add a new entry" authoring conventions (backtick-wrapped H3 path; the per-subsection shape; the Template Reference list agreement). Verify the H3-anchor with the backtick-aware grep the catalogue prescribes.

Do not author the de-AI checklist (that is cg-3-1's deliverable — you reference it), do not create the `./content/` tree or any example piece, and do not edit the angle template or `voice.yaml`.

## Read before you write (runtime reads — the live files are authoritative)

Your `context` array is empty by design. Read these at session start; where a file's content disagrees with anything stated in this prompt, the live file wins and you note the drift in your handoff.

Loop-shape donors (read these before writing a line of the loop — the loop is adapted from them, not invented):

- `.frameworks/praxis/routes/create-next-tasks/SKILL.md` — the ~90% precedent. Its R1–R5 flow (spawn a blank-context `Explore` review sub-agent → present a decision gate → loop on the human's decision applying targeted changes then re-spawn the reviewer → exit on the human's satisfaction) is the loop you adapt. Read R1–R5 in full and carry the shape across, retuned from "review authored task prompts" to "critique the current draft."
- `.context/praxis/templates/generator/session-skill.md` — the conversational-skill structural elements (ordered context-loading on startup, phase-gated flow with explicit human-approval gates, a documented per-artefact contract, Boundaries, What-This-Does-NOT-Do). Use these to give draft-de-ai.md a well-formed conversational shape.
- `.frameworks/discovery/routes/discovery-framework/SKILL.md` and `.frameworks/brand/routes/brand-framework/SKILL.md` — concrete phased-loop precedents (re-entry routing, per-artefact format contracts). Reference for structural patterns; do not copy category-specific content.

Content-craft sources the loop consumes at runtime:

- `.context/praxis/research/content-generation/research-findings.md` — **Section 3** is load-bearing for this template's *substance*: homogenization from iterative AI rewriting is measured and real (every rewrite pass flattens toward a bland mean), which is the empirical case for critique-not-rewrite and for biasing toward hand-editing credibility-critical passages; the blank-context reviewer is itself an LLM with RLHF priors and will "correct" deliberately spiky voice unless instructed to protect it; reader skepticism collapses only under "AI wrote the whole thing" and vanishes under limited-involvement framing (human-as-author-and-judge). Build the template's protect-voice and bias-to-hand-edit disciplines from what this section actually says.
- `.context/brand/subjects/wp-component-editor/system/voice.yaml` — the brand voice/tone system the reviewer bundle carries (tone spectra, the em-dash/AI-tell ban, banned terms). The reviewer critiques the draft *given this voice system*, so the template must name it as part of the reviewer's context bundle.

Praxis-shape references so your template fits the framework:

- `.context/praxis/templates/generator/skill-implementation.md` — the template family the backbone belongs to (prompt-structure conventions, self-containment, minimal-change discipline, the composition-diagram registration conventions for a new template file).
- `.context/praxis/templates/base/co-authoring-pipeline.yaml` — the pipeline shape a content piece composes from. The `co-author` step (`type: co-authoring`, with `decisions: {satisfied → documentation, continue → co-author}`) is the step draft-de-ai.md is the prompt for. Read it so the template's loop and its stopping condition match the committed pipeline exactly.
- `.context/praxis/templates/handoff/generator-result.md` and `.context/praxis/templates/handoff/process-reflection.md` — the schemas for your own output.

## Predecessor Output (build against what shipped, not the plan's sketch)

Read the current state of these files before you write; do not assume contents. Facts below are hypotheses at authoring time — verify them at runtime.

**cg-2-1 (`translate-to-angle`) — the fixed angle the draft loop drafts against.** cg-2-1 shipped `.context/praxis/templates/generator/translate-to-angle.md`, which defines the angle artefact the draft loop reads. As authored, the angle artefact lives at `./content/{piece}/angle.md` (piece = a kebab-case slug), carries frontmatter (`piece`, `status: immutable`, `assembled`, `assembled_by: translate-to-angle`) and six fixed H2 sections in order: `## Reader and audience`, `## Altitude call`, `## Voice and tone pointers`, `## Resolved category noun and term-hazards`, `## Per-channel facet map`, `## Citations`. **Open `translate-to-angle.md` and confirm this shape at runtime** (the exact section set and the artefact path are what your loop reads and cites — if they drifted, cite reality). The immutability contract is load-bearing for your template: `status: immutable` means the draft loop reads the angle but NEVER edits it; if the angle proves wrong mid-draft, the correct move is to start a new piece, not to reopen the angle. The reviewer bundle carries the angle as a fixed reference, not a moving target.

**cg-3-1 (de-AI tell-checklist) — the reference the loop and reviewer consume.** cg-3-1 authors `.context/praxis/templates/generator/de-ai-checklist.md`, the standing tell checklist. It executes immediately before cg-3-2 in the phase, so it will exist at that path when your loop runs — but **verify the path resolves at runtime** (`ls` / `rg -F` it) rather than trusting this line. Your template instructs both the drafter and the reviewer to check the draft against this checklist; reference it by path, do not inline its contents.

**`./content/{piece}/` folder.** The piece folder holds the fixed `angle.md` now; the draft loop accretes the versioned draft(s) and the change-rationale trail into the SAME folder, and Phase 5 later adds a `derivatives/` set. Your template defines the concrete draft-file and rationale-trail filenames within `./content/{piece}/` (choose names consistent with the committed conventions — e.g. a versioned draft file and a rationale-trail file — and state your choice; there is no committed name for these yet, so you are defining them).

## What the template must contain

Draw the loop shape from the donors and the craft substance from the research at runtime; the requirements below are the contract, not the content.

- **A role/goal statement** framing the executing agent as the main-thread co-authoring facilitator for a single content piece: AI is the tool and the critic, the human is the author and the judge. The loop drafts against the fixed angle, lets the human rewrite in their own voice, and offers critique — it does not autonomously produce a finished piece.
- **Context loading on startup** — read the fixed `angle.md` for the piece, the de-AI checklist, and the brand voice/tone system before drafting.
- **The co-authoring loop** (adapted from create-next-tasks R1–R5), main-thread, running under the `type: co-authoring` step's `decisions: {satisfied, continue}` contract:
  - Produce or revise a draft against the fixed angle.
  - Offer the human the two review modes as first-class options: the **heavier blank-context read-only reviewer** (a fresh `Explore` sub-agent, read-only by construction) and the **lighter inline highlight-and-ask** mode for immediate targeted questions without a full review pass.
  - **Human chooses the path per point**: for each critique point the human decides between hand-editing themselves or delegating a surgical fix to the AI. The template biases toward hand-editing for credibility-critical passages, and requires re-inspecting any AI-delegated edit for re-flattening (delegating a fix re-enters the homogenization loop for that span).
  - Loop turn by turn (the `continue` branch re-enters the step) until the human signals satisfaction (the `satisfied` branch advances). **The stopping condition is the human's judgement, not an auto-verdict** — there is no evaluator gate on a co-authoring step.
- **The blank-context read-only reviewer contract** — this is the load-bearing structural guarantee:
  - The reviewer is a fresh `Explore` sub-agent, **read-only by construction** — it structurally cannot edit the draft, so "the review never edits the draft" is enforced by the tool, not by convention. State this explicitly.
  - Its context bundle is deliberately **draft + brand voice/tone + fixed angle + an explicit protect-voice instruction**, and deliberately **excludes the change-rationale trail** — the trail would contaminate the freshness that makes the pushback worth having. The template must name both the inclusions and the exclusion, and say why.
  - The **protect-voice instruction**: the reviewer is itself an LLM with RLHF priors and will tend to "correct" deliberately spiky voice choices toward a bland mean; instruct it to protect voice markers and critique against the angle and the de-AI checklist, NOT to smooth the prose. It flags tells and angle-drift; it does not rewrite.
- **The change-rationale trail** — a running record that accretes alongside the draft in `./content/{piece}/`, capturing per-change what changed and why (which critique point, hand-edit vs delegated, the reasoning). It is the human's audit trail and is deliberately kept OUT of the reviewer's bundle.
- **The `./content/{piece}/` file conventions** — the versioned draft file(s) and the rationale-trail file, named and located within the piece folder alongside the immutable `angle.md`; the angle is read-only to this loop.
- **A boundaries / what-this-does-NOT-do section** — the loop never edits the angle; the reviewer never edits the draft; the loop does not emit into the marketing tree (that is log-emit, Phase 6) and does not produce derivatives (Phase 5).
- **An output-format section** pointing the executing agent at the handoff it writes and a process-reflection instruction.

## Disciplines to apply

**conversational-skill-validation-discipline (prescribed).** Read `.context/praxis/lessons/conversational-skill-validation-discipline.md`. Its behavioural-validation machinery does not run here — cg-3-2's deliverable is the *template*, and driving a real anchor draft through it is a downstream activity gated by the spec's second review trigger, not part of this markdown-authoring task. Apply the discipline at the **artefact-authoring level** (as the lesson records for bcf-5-2 / bcf-6-1): the template must ENCODE the disciplines that a later behavioural validation would check. Concretely, draft-de-ai.md must state, as load-bearing prose a future validation can spot-check: (1) the loop runs **main-thread** with the human present (it is a `type: co-authoring` step, not a subagent dispatch); (2) the reviewer is **read-only by construction** (a fresh `Explore` agent); (3) the reviewer's bundle is the **verbatim** draft + voice + angle + protect-voice instruction and **excludes** the rationale trail. Make these auditable statements, not vibes — a future validator should be able to point at the sentence that carries each.

**cross-source-schema-parity (the angle contract).** The draft loop reads the angle artefact cg-2-1 authored; the section names and the artefact path your template cites must match `translate-to-angle.md`'s live shape. After writing, run an `rg -F` self-check confirming the angle-section names and the `angle.md` path you reference actually appear in `translate-to-angle.md`, and confirm the `de-ai-checklist.md` path resolves. Any drift between what your template claims the angle looks like and what `translate-to-angle.md` actually defines is a finding — reconcile toward the live file.

**Catalogue registration (in scope, not deferred).** Register draft-de-ai.md in `composition-diagram.md` as specified under "What you are building." Follow the catalogue's authoring conventions and confirm the H3 subsection and the Template Reference list agree.

## Boundaries

You author `draft-de-ai.md` and its `composition-diagram.md` registration only. You do not author the de-AI checklist (cg-3-1), do not edit `translate-to-angle.md` or `voice.yaml`, and do not create the `./content/` tree or any example piece. You do not run tests, type-check, lint, or build — a separate evaluator handles verification. You do not write progress entries or update task status — a separate documentation agent handles that. You do not run `git` staging or commits — the orchestrator owns commits. You do not spawn sub-agents.

## Output format

When you finish, return a summary in the generator-result handoff format (`.context/praxis/templates/handoff/generator-result.md`): what was implemented, files changed (both `draft-de-ai.md` and the `composition-diagram.md` registration — state explicitly that the catalogue entry was added), deviations (with rationale; state "no deviations" explicitly if none), and lessons applied. Enumerate the prescribed lesson `conversational-skill-validation-discipline` by id and describe concretely how it fired — name the three encoded disciplines and the sentence in draft-de-ai.md that carries each.

Because the loop shape, the reviewer bundle composition, and the `./content` draft/rationale-trail file conventions are design decisions, include an **Acceptance Reasoning** section enumerating the contract your deliverable meets: the loop's phases mapped to the create-next-tasks R1–R5 shape; the reviewer contract (read-only Explore; bundle inclusions; rationale-trail exclusion; protect-voice); the human-chooses-the-path + bias-to-hand-edit + re-inspect disciplines; the stopping condition; the angle-section parity self-check output; the de-ai-checklist path check; and the catalogue-registration confirmation. Make it enumerable — the evaluator cross-checks each claim against the deliverable in its Pattern-Parity and Qualitative phases.

After completing all implementation work, write a brief process reflection to `handoffs/process-reflection-generator.md` using the format defined in `.context/praxis/templates/handoff/process-reflection.md`. Focus on tool-call friction (failed reads, discovery loops, repeated searches), not on what you implemented.
