agent_step: generator
predecessor_reads:
  - task_id: "psl-5-1"
    handoff: "handoffs/generator-result-1.md"
    notes: "confirmed no docs slug changed, so no docs _redirects existed; the full-gate note was re-proved at gate 3"
tool_friction:
  - pattern: "Edit anchored on text I had not read verbatim"
    detail: "First Footer.astro comment Edit failed because the line began '// there is' not '// - there is'; re-read the file by cat and retried"
    count: 1
  - pattern: "perl \\Q..\\E with an escaped slash"
    detail: "Writing the version bump as 'actions\\/checkout@v4' inside \\Q..\\E matched literally and produced 'checkout@v5@v4'; fixed with a second perl substitution. Plain paths with no escaping work inside \\Q..\\E"
    count: 1
  - pattern: "Type error in a new test only found by type-check"
    detail: "Destructuring a regex match array gave TS18048 'possibly undefined'; fixed with a default"
    count: 1
clean_runs:
  - "Background script files for the full test+build run and the mutant sweeps; logs and rc files read afterwards with no lost exit codes"
  - "Mutant script with an ENV-driven perl substitution and quoting of the mutated line applied every mutant first time"
suggestions:
  - "Prompt could tell generators that a mutated plugin-repo href also trips the footer-region test, so 'the plugin-link guard must trip' is read as 'trips among others'"
