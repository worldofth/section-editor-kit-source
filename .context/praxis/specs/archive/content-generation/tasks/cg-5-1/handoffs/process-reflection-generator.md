agent_step: generator
predecessor_reads:
  - task_id: "cg-2-1"
    handoff: "n/a — read the live deliverable directly"
    notes: "Read the live translate-to-angle.md in full (not the cg-2-1 generator-result handoff) since the task prompt named it as a runtime-read source in its own right; the load-bearing sentence (facet map 'set once, here... without re-deriving it') was confirmed directly against the deliverable."
  - task_id: "cg-3-1"
    handoff: "n/a — read the live deliverable directly"
    notes: "Read the live de-ai-checklist.md in full to cite its five tell categories and developer-tell strip-test accurately by name."
  - task_id: "cg-3-2"
    handoff: "n/a — read the live deliverable directly"
    notes: "Read the live draft-de-ai.md in full, specifically D2's review-mode options and D4's delegated-fix re-inspection language, to cite the 'Lighter — inline highlight-and-ask' heading verbatim rather than paraphrasing it."
tool_friction:
  - pattern: "Single-line rg -F against a sentence that wraps across a markdown source line"
    detail: "The facet-map self-check quote ('is what Phase 5 derivative generation executes against without re-deriving it') spans two physical lines in translate-to-angle.md's markdown source (soft-wrapped inside a fenced schema block). The first rg -F attempt using the full sentence returned zero hits; narrowing to a same-line substring ('is what Phase 5 derivative generation executes') confirmed the sentence is present. A follow-up rg -U attempt with a literal '\\n' in the pattern also returned zero hits because bash double-quotes do not interpret '\\n' as a real newline, so the pattern searched for a literal backslash-n rather than a line break."
    detail_2: "Not a defect in the source file — just a grep-verification nuance worth naming so a future self-check knows to fall back to a same-line substring rather than assuming a multi-line quote is unverifiable."
    count: 1
  - pattern: "composition-diagram.md is very large (1260 lines) and the first Read call truncated at line 297"
    detail: "The initial untargeted Read of composition-diagram.md hit the tool's page cap and returned only the first ~300 lines (Catalogue Philosophy through generator/audit-synthesis-vertical.md). Had to run a targeted rg -n search for the exact H3 anchors ('generator/(draft-de-ai|translate-to-angle)') and the '## Template Reference' heading to get line numbers, then issue two offset Read calls to land on the exact registration surfaces."
    count: 1
clean_runs:
  - "All context reads (translate-to-angle.md, draft-de-ai.md, de-ai-checklist.md, composition-diagram.md's registered subsections, research-findings.md, both marketing sessions, spec.md, skill-implementation.md, the spec-assumption-verification lesson, both handoff templates, task-creation-result.md, manifest.yaml) resolved on the first attempt with correct paths — no missing-file retries."
  - "Both Edit calls against composition-diagram.md (the H3 subsection insertion and the Template Reference line insertion) matched their old_string on the first attempt, byte-for-byte, with no retry."
  - "The full self-check grep batch (nine separate rg -F / rg -c / ls commands) ran cleanly in a single Bash call with correct results confirming every cited artefact name and quote."
suggestions:
  - "For generator/skill-implementation.md's 'Large-Catalogue Single-Section Reads — Pre-Cite an Anchor' guidance: this task's own prompt named composition-diagram.md as a runtime-read source but did not pre-cite the rg anchor for the two registration surfaces (the generator-template H3 block and the Template Reference list). A future task authoring a new generator-template registration could save one discovery round by pre-citing 'rg -n \"generator/draft-de-ai\\.md\" .context/praxis/templates/composition-diagram.md' or an equivalent anchor in the task prompt's runtime-read list, the way the template's own guidance already recommends for other large-catalogue reads."
