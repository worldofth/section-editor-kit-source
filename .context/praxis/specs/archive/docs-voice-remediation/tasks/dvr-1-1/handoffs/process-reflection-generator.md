agent_step: generator
predecessor_reads: []
tool_friction:
  - pattern: "Self-conformance grep found a hit in the drafted rulebook"
    detail: "The initial draft's H1 rule text quoted the literal em dash glyph in backticks to name the banned character (\"`—` (U+2014) is banned outright\"), which itself violates the zero-em-dash rule the file documents. Caught by the prescribed `rg -c '—' voice-rulebook.md` self-conformance check, not before. Fixed by rephrasing to reference the character solely via its Unicode codepoint (`U+2014`) with no literal glyph embedded. One Edit call, one re-run of the grep to confirm zero hits."
    count: 1
  - pattern: "PCRE2 lookaround unsupported for an ad hoc italics check"
    detail: "Attempted an `rg` regex with lookbehind/lookahead to detect stray single-asterisk italics markers; ripgrep rejected it (lookaround requires --pcre2, not enabled). Fell back to a simpler two-step check (`rg '\\*'` piped through `rg -v '\\*\\*'`) which worked on the first retry."
    count: 1
clean_runs:
  - "Batched all six runtime-source reads (voice.yaml, research artefact, system-prompt.md exemplar, spec.md, both handoff templates, lessons index, progress index) in the first two tool-call rounds per the task's explicit instruction to avoid fragmenting the authoring pass with a late discovery round."
  - "The H1-H8 anchor grep, the ddp- id count grep, and the banned-term count awk/grep against voice.yaml all returned the expected counts on first run, with no iteration needed to get the acceptance-reasoning citations right."
  - "Single Write call produced the full rulebook in one pass with no structural rework needed afterward; only the one em-dash self-conformance fix was required."
suggestions:
  - "For any future task with a self-conformance grep gate on a document that must discuss the banned pattern by name (an em-dash ban, a banned-word list, etc.), the prompt could pre-empt the glyph-vs-codepoint trap explicitly, since it is a near-guaranteed first-draft miss whenever the rule text needs to name the character it forbids."
