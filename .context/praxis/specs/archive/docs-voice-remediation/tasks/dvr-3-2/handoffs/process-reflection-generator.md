agent_step: generator
predecessor_reads:
  - task_id: "dvr-3-1"
    handoff: "handoffs/generator-result-1.md"
    notes: "Read for the reference shape of the double-colon/double-dash stacking hazard (a dash-joined clause immediately followed by a trailing colon introducing a code block or image) and its two-sentence-split resolution, plus the precedent for distinguishing a legitimate 'block editor' WordPress-product reference from a banned-term leak. Both patterns recurred in this batch (six restructures/word-choice deviations vs. dvr-3-1's five) and the predecessor's handling was directly reusable."
tool_friction:
  - pattern: "rg -c with a bash \\x{...} unicode escape produced garbage counts (matched every line, silently equal to the file's total line count) instead of erroring or returning 0"
    detail: "The task prompt's confirmatory self-check names `rg -c '\\x{2014}'` as the exact command to run. In this shell, `rg -c $'\\x{2014}'` (bash ANSI-C quoting) did not raise a PCRE-syntax error and did not match the literal em dash either — it silently returned each file's total `wc -l` line count, which looked plausible enough (three-digit numbers matching real files) that a careless read could have misreported a clean batch as fully em-dash-riddled. Caught only by cross-checking with `rg -o '<literal 2014 char>' | wc -l` and a Python `str.count()` pass, both of which returned 0 and matched each other. Switched to the literal-glyph form (passed via the tool's own text argument, not a shell escape) for the load-bearing per-page evidence in the handoff, and reserved the codepoint-escape framing only for prose (per the task's own authoring-note instruction not to paste a live glyph)."
    count: 1
clean_runs:
  - "All Read calls for the six in-scope pages plus the four context files (voice-rulebook.md, voice.yaml, product-docs-content.md, the research doc) batched in a single message with no retries."
  - "Every Edit call matched its old_string on the first attempt — no 'string not found' retries — because each page was read in full before any edit was drafted."
  - "docs-build ran clean on the first invocation both before and after the final table-wording tightening edit; no dependency or config surprises."
suggestions:
  - "For the 'rg -c ...' confirmatory-self-check' instruction in generator prompts that ship a codepoint escape rather than a live glyph: name a literal-character fallback method explicitly (e.g., 'or count via Python str.count on the decoded codepoint') so the generator has a documented cross-check to reach for the moment the escape-form command's output looks suspiciously large, rather than discovering the need to cross-check ad hoc."
