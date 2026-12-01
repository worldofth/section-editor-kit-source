agent_step: generator
predecessor_reads:
  - task_id: "ffr-6-1"
    handoff: "design/SKILL.md (live reworked route file, not a handoff artifact — task prompt directed runtime-read of the producer-side deliverable directly rather than a handoff .md)"
    notes: "ffr-6-1's actual output is the reworked design/SKILL.md file itself; read its Phase 3 section live (lines 89, 100, 109) for the Astro variant primitive and served-URL path shape rather than trusting the task prompt's paraphrase, per the task's explicit RUNTIME dependency instruction."
tool_friction: []
clean_runs:
  - "Read the four runtime-read-list files (adversarial-pre-read.md target, design/SKILL.md, composition-model.md, lessons index, progress index) in a single parallel batch up front — no retries or re-reads needed."
  - "rg -n for 'HTML|variant itself|\\.html' cleanly located every substrate reference to migrate in one pass, including one (the direction-contract 'HTML-comment declaration' phrase) not explicitly named in the task prompt's two bulleted examples."
  - "Edit tool applied all four wording changes on the first attempt each, no old_string mismatches."
suggestions: []
