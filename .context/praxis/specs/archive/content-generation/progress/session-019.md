# Session 019 - 2026-08-04T12:00:00Z

## Task: cg-7-1 - Cross-posting manual-assist manifest template
**Status**: passed
**Complexity**: 1hr

## Summary

The generator authored the `cross-posting.md` template, the seventh and lightest generator template in the content-generation pipeline family. The template is the prose guide a future executing agent follows to produce a manual-assist "what to post, where" manifest: a structured plan pairing each derivative in a finished content piece with its channel placement, enabling a human to know what and where to post without the template ever acting as a poster itself.

The generator also registered the template in `composition-diagram.md`'s catalogue under the `## Generator Templates` section with a matching one-line entry in the `## Template Reference`, following the pattern established by `log-emit.md` and `derivative-generation.md`.

## What was authored

The `cross-posting.md` template frames the cross-posting step as "the lightest step in the whole framework" and explicitly states in its opening paragraph that "you are not an automated poster." The template contains nine distinct sections grounded in the boundary it enforces:

A role/goal statement opening the template makes clear the step "reads a piece's already-produced derivatives and the marketing cycle's already-settled channel lanes, pairs them, and stops," with a dedicated "What this step is — and is not" section restating the manual-assist boundary against the log-emit/derivative-generation siblings.

The context-loading section instructs the executing agent through five ordered resolution steps: target piece selection, derivative-set reading with an explicit note that underscored frontmatter spelling is preserved as-is (no normalisation), the `angle.md` facet-map confirmation read, subject-id and active-cycle resolution mirroring the log-emit template's approach, and the load-bearing read of the live `editorial-calendar-v1.md` session. Crucially, this section embeds a runtime re-read discipline: a bold "Do not hardcode the lane set" instruction, followed by guidance that the four lanes named (blog/website, Bluesky, Mastodon, LinkedIn) are this cycle's current lanes, not permanent framework fact. The template instructs the executing agent to re-read the live `editorial-calendar-v1.md` session "at run time, every time" and let what it says win over any list the template carries forward — the same template-author-embeds-runtime-reverification instinct cg-2-1 and cg-6-1 applied.

The manifest section describes the per-derivative placement structure: one placement row per derivative, with five recorded fields (channel, post class, facet/altitude/register, placement guidance, and anchor for drive-to-article). The template explicitly states "this is not a cross-product," mirroring derivative-generation's own one-post-per-channel set.

A dedicated section on post-class-aware placement states the three placement rules (drive-to-article drives to its anchor, native-value stands alone, probe is exploratory) and reproduces the overlapping slotting motion (probe leads, anchor lands, drive-to-article/native-value trail two-to-three weeks) framed explicitly as "placement context, not a schedule this step commits."

The manual-assist boundary section is the load-bearing gotcha: a dedicated five-element NEVERs list (never post to or authenticate against external platforms, never schedule a post, never emit into the marketing tree, never write under `.context/marketing/`, never edit the derivative files) plus a closing line warning against the "just publish it" temptation: "The manifest is the deliverable. The human is the poster."

The storage-convention section names the exact filename `./content/{piece}/cross-posting-manifest.md`, placed alongside the piece's other working artefacts, and states the basename-distinctness rationale explicitly so future context cannot conflate the template with the artefact a piece produces from it.

A channel-name consistency section requires agreement across derivative set / live lanes / manifest rows and instructs the executing agent to flag — not silently resolve — any channel present in one surface but absent from another, preventing silent data loss or inconsistency.

The template closes with a "What this step does NOT do" section and an output-format section pointing at the generator-result handoff format.

The catalogue registration in `composition-diagram.md` added the H3 subsection `### \`generator/cross-posting.md\`` immediately after the `### \`generator/log-emit.md\`` subsection, following the standard per-subsection shape (what-it-is paragraph, "What it contains" paragraph, "Suited for" list, "Examples" list, "Selection guidance" paragraph) that the sibling generator-template entries use. A matching one-line entry was added to the `## Template Reference` section under Generator Templates, immediately after the `generator/log-emit.md` entry.

## Deviations from Plan

**What the plan called for:**
The Phase 7 pattern (project-plan.md lines 195–205) lists the context files cg-7-1 should read: `editorial-calendar-v1.md` (channel lanes), `derivative-generation.md` (derivative set), and `repurposing-engine-v1.md` (the genuineness-discipline session). The pattern explicitly stated to read the channel lanes from the live editorial-calendar session.

**What actually occurred:**
The task-creation step substituted the context-file list: dropped `repurposing-engine-v1.md` and kept `editorial-calendar-v1.md` plus `derivative-generation.md` as the reading list for cg-7-1. The generator followed the task-creation context and did not read `repurposing-engine-v1.md` at all.

**Why this divergence:**
The plan's own Pattern line (198) already calls for reading the channel lanes from `editorial-calendar-v1.md`. The `repurposing-engine-v1.md` is a genuineness-discipline session authored during Phase 5 (cg-5-1) that documents lessons and patterns about maintaining credibility; it is not a derivative set to place. Dropping it is more accurate: cg-7-1 needs to read what already exists (the live lanes and derivatives), not a lessons journal. The substitution was already implicit in the plan's own structure — the Pattern line names the mandatory read (`editorial-calendar-v1.md`), and only the two context files that cg-7-1 actually uses were kept. This is deliberate pre-approved task-creation work, not a runtime discovery.

**Assumption validation:**
The plan's framing already supported this reading. The substitution is a refinement of the context-list, not a departure from intent. The generator followed the substituted task-creation list without comment.

## Disposition Shifts

**Reinforced patterns:**
The template-author-embeds-runtime-reverification discipline holds. Just as cg-2-1 and cg-6-1 embedded runtime re-reads of their corpus sources (the brand identity for angle-authoring, the live cycle state for log-emission), cg-7-1 embeds a runtime re-read of the live `editorial-calendar-v1.md` session so future executions are never blindsided by lane changes. The template explicitly forbids hardcoding the lane set and instructs the executing agent to re-read "at run time, every time." This is a load-bearing discipline, not optional guidance.

The channel-name consistency check is a natural seam between the template's inputs (the derivative set's channels, the live lanes' channels) and its output (the manifest's channel names). By making this check explicit and instructing the executing agent to flag drift rather than silently resolve it, the template preserves the possibility of catching data-integrity issues before they reach the human poster.

**Challenged patterns:**
None. The generator's framing and the evaluator's validations show the manual-assist boundary is holding clearly and the template family's sibling-consistency is preserved.

**New patterns emerged:**
The manifest-as-table-but-not-prescribing-markdown pattern is a light design decision. The template describes the manifest as table-oriented without prescribing a literal markdown table syntax, leaving the executing agent room to adapt to the piece's actual derivative count and rendering context. This is a small but deliberate latitude: a future executor might produce an HTML table, a YAML structure, or a markdown table depending on what serves the piece best. The template describes the contract (five fields per derivative, one row per derivative) without dictating the rendering.

## Lessons Applied

Phase 7 prescribes no lessons. The plan notes this phase is a small single-deliverable manifest template with no matching risk pattern from the lessons index. Two light disciplines were embedded per the task prompt's "Disciplines to apply" section, not drawn from the lessons index but named explicitly as sensible defaults:

1. **Runtime re-read of the live editorial-calendar lanes:** The template's "Context loading and target resolution on startup" section instructs the executing agent to read every source live and let the live file win. The closing paragraph explicitly states "Do not hardcode the lane set" and instructs a re-read of `editorial-calendar-v1.md` "at run time, every time." This is the template-author-embeds-runtime-reverification pattern seen in cg-2-1 and cg-6-1, applied here to ensure future executions adapt to any re-laning a later cycle might perform.

2. **Channel-name consistency check:** The template's dedicated "Channel-name consistency" section requires agreement across derivative set, live lanes, and manifest rows, instructing the executing agent to flag — not silently resolve — any channel present in one surface but absent from another. This prevents data loss and ensures the human poster has a consistent view.

No universal lessons were triggered by this task: it is pure markdown authoring with no code paths, type-checks, tests, builds, or runtime execution; no test failures, type-check failures, or validation issues occurred; and the handoff-from-prior-steps discipline was satisfied (all context read and grounded in the live sources as named).

## Git Status

**Modified files:**
- `.context/praxis/templates/composition-diagram.md` — 18 lines added to register the new template in both the `## Generator Templates` section (H3 subsection) and the `## Template Reference` section (one-line entry).
- `.context/praxis/specs/content-generation/tasks/cg-7-1/handoffs/index.yaml` — 12 lines added, 1 deletion (handoff bookkeeping).

**New files created:**
- `.context/praxis/templates/generator/cross-posting.md` — the new template (96 lines).
- `.context/praxis/specs/content-generation/tasks/cg-7-1/handoffs/generator-result-1.md` — generator handoff.
- `.context/praxis/specs/content-generation/tasks/cg-7-1/handoffs/evaluator-result-1.md` — evaluator handoff.
- `.context/praxis/specs/content-generation/tasks/cg-7-1/handoffs/process-reflection-generator.md` — generator reflection.
- `.context/praxis/specs/content-generation/tasks/cg-7-1/handoffs/process-reflection-evaluator.md` — evaluator reflection.

**Scope containment confirmed:** Only the declared deliverables (`cross-posting.md`, `composition-diagram.md` registration) and this task's own bookkeeping were touched. No application source, no `./content/` tree, no real manifest, no write into `.context/marketing/`, and no edits to any prior generator or phase-review templates.
