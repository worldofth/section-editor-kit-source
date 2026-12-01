agent_step: generator
predecessor_reads:
  - task_id: "mf-6-2"
    handoff: "handoffs/generator-result.md"
    notes: "not read directly — mf-6-3's own generator prompt already embeds the load-bearing predecessor facts (plan.md's seven-section schema, no dedicated exclusions section, the not-doing content's actual location in Strategy summary / Channel roles) inline in Step 1 item 3, so the runtime read was satisfied by reading .frameworks/marketing/routes/synthesise-plan/SKILL.md directly rather than mf-6-2's handoff file"
tool_friction: []
clean_runs:
  - "All eight Step 1 source reads (spec.md, brand check donor, synthesise-plan, new-cycle, init-subject, init, routes.md, communication-style.md) plus both handoff templates resolved on the first Read call each — no path guessing or retries."
  - "The full SKILL.md file was authored in a single Write call; only two small Edit calls were needed afterward to remove literal donor-verdict-word mentions that a plain rg -F anti-grep would have flagged (the words appeared in negation-context prose, e.g. 'never produces \"Aligned,\" \"Adjustable,\" or \"Misaligned\"', which is exactly the kind of literal-string presence the anchor table's zero-hit check targets regardless of surrounding negation)."
  - "All confirmatory greps (anchor occurrence counts, brand-verdict zero-hit, portability zero-hit, underscored-variant zero-hit, gate-sentence check) ran cleanly via rg -F / rg -Fi with no flag-syntax issues."
suggestions:
  - "For any future route whose Boundaries/NOT-Do section must assert a zero-hit anti-grep target by name (donor vocabulary, forbidden identifiers), draft that assertion by describing the target indirectly (e.g. 'the donor's original verdict vocabulary') rather than quoting the forbidden words verbatim inside the negation sentence — writing the literal word to say it's absent trips the same anchor-table anti-grep the sentence is trying to satisfy. This generator caught it via a self-run confirmatory grep before handoff, but flagging it as a prompt-level heads-up would save the two-edit correction cycle in future tasks with the same anti-grep shape."
