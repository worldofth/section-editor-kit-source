agent_step: generator
tool_friction:
  - pattern: "Parallel context-load of five files at task start, then two follow-up reads for pattern sources"
    detail: "The prompt instructs reading the canonical sibling, three framework definition files, the generator template, and the cross-source-schema-parity lesson before drafting. These are seven distinct files, but the instructions also mention reading create-spec and pause SKILL.md as pattern sources, bringing the pre-draft read count to nine. All nine were read in two parallel batches (five, then four), which worked without friction. However, the predecessor-output.md already quoted the canonical Element 4 schema verbatim, making the full canonical-sibling read partially redundant for schema extraction — the main value of the full sibling read was confirming section structure and phase-gate wording rather than re-extracting schema keys."
    count: 2
  - pattern: "Stale-reference grep returned false-positive hits requiring manual triage"
    detail: "The grep pattern `identity|ikigai|dharma|golden-circle|archetypes` matched 'identity' in three places: the Philosophy cross-category comparison, the Element 4 canonical-source pin, and the Boundaries category enumeration. All three are required or expected occurrences, not stale framework leaks. The triage step is simple but unavoidable given the grep pattern includes 'identity' — a word that must appear in the canonical-source pin and Boundaries. Future prompts could narrow the stale-reference concern more precisely: the risk is framework-name leaks (ikigai, dharma, golden-circle, archetypes), not every occurrence of the word 'identity'."
    count: 1
clean_runs:
  - "Write tool for the SKILL.md worked first attempt — 194 lines, no heredoc friction for the fenced YAML block inside Element 2 (the skip-log example) or the Pre-init Refusal code block. The Write tool handles fenced blocks cleanly as long as the entire file is written in one call."
  - "Portability grep returned zero hits immediately — no retries needed."
  - "Line-number extraction via rg -n for phase gates and section headings returned clean, usable output in a single call."
  - "Directory creation with mkdir -p for the new route directory was clean."
suggestions:
  - "The stale-reference grep prompt could be refined to separate the identity-word concern from the framework-name concern: 'grep for ikigai|dharma|golden-circle|archetypes (framework names only); separately note any occurrence of the word identity that treats it as one of this category's frameworks.' This would eliminate the false-positive triage step entirely since the framework names are the actual stale-reference risk."
  - "The predecessor-output.md already quotes Element 4 verbatim with field shapes. The prompt could note that the canonical-sibling full-read is for structure/gate-wording confirmation only, not for schema re-extraction — this would reduce the perceived overhead of reading a 192-line file when predecessor-output.md already supplies the load-bearing schema content."
