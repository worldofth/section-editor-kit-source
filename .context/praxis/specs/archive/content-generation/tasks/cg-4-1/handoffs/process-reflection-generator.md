agent_step: generator
predecessor_reads:
  - task_id: "cg-3-2"
    handoff: "handoffs/generator-result-1.md"
    notes: "Read for the ./content/{piece}/ artefact conventions (angle.md / draft-v{n}.md / change-rationale-trail.md) and the co-author-result-{iteration}.md + process-reflection-co-author.md handoff shapes — load-bearing for the new Context Loading steps 3a/3b and the artefact-parity self-check."
  - task_id: "cg-2-1"
    handoff: "handoffs/generator-result-1.md"
    notes: "Read for the angle.md six-H2 schema and immutability contract that Appendix A's angle-immutability contract cites."
tool_friction:
  - pattern: "Large composition-diagram.md required a paginated Read plus targeted rg to locate the exact registration surfaces"
    detail: "The file is 1258 lines and the initial Read call truncated at line 300 with a system reminder to page or grep. Rather than paging sequentially, ran targeted rg -n against the known section headings (Review Task Composition, Review Template Selection, Template Reference, Review Templates) to jump straight to the two registration surfaces, then did one offset Read of that exact range."
    count: 1
clean_runs:
  - "All five runtime-read source files (phase-review.md, draft-de-ai.md, translate-to-angle.md, de-ai-checklist.md, spec.md, the two handoff-schema templates, skill-implementation.md, and both lesson detail files) were batched into two parallel Read calls with no retries."
  - "Both Edit calls against composition-diagram.md matched their old_string on the first attempt — the surrounding prose (the phase-review.md and full-spec-review.md paragraphs, the Review Templates list lines) was stable enough to anchor against directly."
  - "The rg -F self-check across content-phase-review.md, draft-de-ai.md, and translate-to-angle.md for the five artefact/handoff identifiers (angle.md, draft-v{n}.md, change-rationale-trail.md, co-author-result, process-reflection-co-author) returned matching hits in both directions with no drift to reconcile."
suggestions:
  - "For any future task whose only required read is a single named section of composition-diagram.md (rather than the whole catalogue), the task prompt could pre-cite the line-range or an rg anchor pattern up front — this generator resolved it in one extra tool round, but a pre-cited anchor would remove even that round for a file this size."
