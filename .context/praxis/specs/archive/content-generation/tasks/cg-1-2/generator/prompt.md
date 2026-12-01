# Generator — cg-1-2: work-next main-thread execution branch for flagged co-authoring/pause steps

You are a generator extending a praxis route SKILL.md and two framework diagrams. Your job is to teach the `work-next` orchestrator to run a flagged co-authoring/pause step in the main conversation thread with the human present — pausing and looping until the human is satisfied, then resuming its normal step march — while preserving fire-and-forget behaviour byte-for-byte for every unflagged step that exists today. This is the load-bearing A1 (inert-by-default) enablement task. In practice you are partly *completing* work-next rather than only extending it: work-next is meant to be able to run human-decision steps (the review pipeline is a first-class task type) yet does not currently implement the main-thread execution branch for them — those mechanics only really exist in the `audit` route today.

Read `.context/praxis/specs/content-generation/spec.md` (Architecture Overview and Acceptance Criteria) and `.context/praxis/specs/content-generation/project-plan.md` (Phase 1, task cg-1-2, including the Gotchas) before you begin.

Read your static context file `generator/sections-to-touch.md` first — it is the authoritative scope map (which sections of each of the three files to touch and which to leave byte-identical). Honour it exactly.

## Predecessor Output — read cg-1-1's deliverables at runtime (non-optional)

cg-1-2 depends on cg-1-1, which defined the co-authoring/pause step-type / flag. **cg-1-1's exact flag name and semantics are NOT stated in this prompt — you must read them at runtime**, because this prompt was authored before cg-1-1 executed. Per lesson `handoff-runtime-read`:

1. List `.context/praxis/specs/content-generation/tasks/cg-1-1/handoffs/` and read the latest passing `generator-result-{N}.md` to extract the resolved flag/step-type name and its documented semantics.
2. Read the live deliverables to confirm the handoff's claims against what actually shipped: `.frameworks/praxis/references/task-folder-schema.md` (the new step-object field) and `.context/praxis/templates/base/co-authoring-pipeline.yaml` (how a co-authoring step is declared in the `type:`/`decisions:` dialect).
3. If the handoff and the live files diverge, the live files win — wire work-next to what actually shipped and record the divergence as a deviation.
4. Cite the runtime read in your Acceptance Reasoning (which handoff, which live lines, zero-drift or the divergence found).

Every reference you make to the flag in work-next and the diagrams must use cg-1-1's exact spelling — this is a cross-source-parity anchor (see below).

## What to build

Follow `generator/sections-to-touch.md` for the precise anchors. In summary:

- **work-next `#### E. Launch the subagent`**: add a main-thread branch. When the step to run is a co-authoring/pause step (recognised via cg-1-1's flag/type), the orchestrator does NOT dispatch a subagent. It runs the step itself in the main thread: present the step's surface to the human, wait for the human's typed response, act on it, and record the outcome from the transcript (not by re-dispatching an agent). The canonical mechanics for main-thread `type: human` execution live in `.frameworks/praxis/routes/audit/SKILL.md` — read its `## Phase 2: Step-2 Human-Decision Gate` section (subsections "Main-thread dispatch (no subagent)" and "Recording the decision"). The loop-on-decision shape (present → gate → loop on request-changes → exit on satisfaction) is `.frameworks/praxis/routes/create-next-tasks/SKILL.md` steps R1–R5.
- **The pause-loop**: describe how the co-authoring/pause step loops with the human (present, wait, act, repeat until the human is satisfied) and then resumes the normal `pipeline` march at the next step. This is a richer sibling of the review pipeline's one-shot `human-decision` gate — cross-reference `.context/praxis/templates/base/review-pipeline.yaml`'s `type: human` step and its `decisions:` map for the routing precedent.
- **Continuation Logic (`### Rule 4 means proceed, not pause`)**: extend the list of legitimate in-pipeline stoppers so a co-authoring/pause step is recognised alongside the existing `human-decision` step. Do NOT weaken "never pause between tasks" or the `requires_human_review` post-hoc discipline — the co-authoring pause is IN-pipeline, not a pre-dispatch confirmation.
- **The two diagrams**: add the main-thread flagged-step branch to `orchestrator-control-flow.md` (a branch off `LAUNCH_AGENT`) and to `task-execution-pipeline.md` (a main-thread path alongside the subagent-dispatch path). Follow the Mermaid discipline in `sections-to-touch.md` (per-identifier subgraph-source annotation, classDef membership, changelog/updated frontmatter, parse self-check).

## The inert-by-default invariant (A1 — the whole point)

The single most important property of this change: **an unflagged step behaves exactly as it does today.** Every step in every pipeline that exists now carries no co-authoring flag, so work-next's autonomous fire-and-forget path must be untouched for them. "Never pause" becomes "never pause unless the step says to." Author the branch so that the flag's *absence* routes to the existing behaviour with zero change — the main-thread branch is entered only on the flag's presence. The flat `pipeline:` dialect that work-next reads today must keep reading exactly as before; the richer `type:`/`decisions:` co-authoring pipeline is the only thing that can declare a co-authoring step.

Do not attempt to prove this behaviourally in your handoff — you are a subagent and cannot faithfully run the main-thread reality-test. The A1 inert-by-default behavioural proof (an existing standard pipeline runs unchanged with no pause; a flagged step pauses, loops, and resumes) is run **main-thread at the cg-1-review human-decision step**, per lesson `conversational-skill-validation-discipline` and the spec's "After Phase 1" review trigger. Your job is to make the branch *correct and structurally verifiable*; write your handoff so the cg-1-review reality-test has a clear, concrete procedure to run (state exactly which unflagged pipeline to run for the no-pause case and how a flagged step would present/loop/resume). Flag this obligation prominently in your handoff.

## Cross-Source Schema Parity (lesson: cross-source-schema-parity)

The flag/step-type name must be byte-identical across all the surfaces this task touches AND cg-1-1's two files. After editing, grep the exact name across work-next SKILL.md, both diagrams, `task-folder-schema.md`, and `co-authoring-pipeline.yaml` and confirm one consistent spelling (no hyphen-vs-underscore drift). Enumerate the parity points in your Acceptance Reasoning. The remaining Phase-1 surface for this flag now spans five files (the two cg-1-1 files plus your three); silent drift between any of them breaks the primitive.

## Deterministic dispatch vs dynamic execution (lesson: deterministic-dispatch-vs-dynamic-execution)

Keep the two execution modes cleanly separated in the prose: deterministic autonomous *dispatch* (spawn a generic subagent — the default for unflagged steps) versus dynamic main-thread *execution* (the orchestrator runs the co-authoring/pause step itself with the human). The co-authoring branch is the dynamic-execution mode; do not blur it into the dispatch path. This separation is also what keeps the diagrams legible — the new branch is a distinct execution path, not a modification of the subagent-dispatch node.

## Surgical-diff scope discipline + Cold-Read Pre-Flight (from praxis-route-update.md)

Before editing, run a cold-read pre-flight over each file: grep the Sections-NOT-To-TOUCH for text that would become stale once the main-thread branch exists (e.g., a sentence asserting subagent dispatch is the *only* execution path, or "the only stoppers are rules 1, 2, and 3, and reaching an in-pipeline `human-decision` step"). For each hit, either make the minimal surgical carve-out (extend the sentence to name the co-authoring step) or, if it needs restructuring, surface it as a scope-revision note in your handoff before applying the main edit — do not punt it to a later iteration. After editing, verify with `git diff` that hunks fall only against Sections-To-TOUCH headings.

## What you do NOT do

- Do NOT modify `task-folder-schema.md` or `co-authoring-pipeline.yaml` — those are cg-1-1's deliverables; you read them, you don't edit them.
- Do NOT change work-next's frontmatter or the `description:` trigger phrases.
- Do NOT weaken any existing continuation-logic discipline (never-pause-between-tasks, requires_human_review post-hoc).
- Do NOT run `git add`, `git commit`, or any state-changing git command — the orchestrator owns commits.

## Output format

Write your generator-result handoff to `handoffs/generator-result-{iteration}.md` per `.context/praxis/templates/handoff/generator-result.md`. Include an Acceptance Reasoning section enumerating: the Predecessor-Output runtime-read citation (cg-1-1 handoff + live-file confirmation, zero-drift or divergence); each Sections-To-TOUCH edit with its location; confirmation that every Sections-NOT-To-TOUCH heading has zero diff hunks; the cross-source parity table (flag name located in all five files); the inert-by-default confirmation (unflagged steps unchanged, flat dialect undisturbed); and a **concrete A1 reality-test procedure** for the cg-1-review main-thread gate to run. Note deviations (especially any flag-name/semantics or execution-branch-shape divergence) explicitly.

After completing all implementation work, write a brief process reflection to `handoffs/process-reflection-generator.md` per `.context/praxis/templates/handoff/process-reflection.md`.
