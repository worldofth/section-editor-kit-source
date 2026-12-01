agent_step: generator
predecessor_reads: []
tool_friction:
  - pattern: "Edit old_string mismatch from assumed line-wrap"
    detail: "First Edit on reconciliation-in-depth.mdx failed because I typed old_string with a space joining two prose lines ('...action. Everything here is\ngrounded in...' assumed as one flowing sentence with a space), but the source .mdx is hard-wrapped at ~72 cols so the real file has a literal newline exactly where I'd put a space. Diagnosed via a targeted hexdump of the surrounding lines, then re-issued the Edit with the exact newline placement copied from the dump."
    count: 1
  - pattern: "Unquoted bash array vs string produced an rg IO error"
    detail: "First residue-sweep attempt built the target-file list as a single double-quoted string with an embedded $(find ...) substitution; rg received it as one mangled multi-line argument and errored ('IO error ... No such file or directory'). Fixed by switching to a bash array (FILES=(...); FILES+=($(find ...))) so word-splitting behaved correctly."
    count: 1
clean_runs:
  - "The prescribed enumerate regex (rg -n 'src/|scripts/|main\\.tsx|\\bcli/|README|site/web/app|never hand-edit|verified live' <targets>) ran clean on the first try across all 11 target files and gave a complete, unambiguous hit list to work from."
  - "All Edit calls after the two friction items above succeeded on the first attempt, including the multi-line reframing edits in json-schema.mdx and migration-rules.mdx."
  - "The docs-site build (npm install skipped — node_modules already present; npm run build) succeeded on the first run after all content edits, with the exit code captured explicitly via a redirected-log second run for auditability."
suggestions:
  - "For any future task editing hard-wrapped .mdx prose, prefer Read'ing the exact line range immediately before constructing an Edit old_string, and treat displayed line breaks in Read output as literal newlines in the source rather than soft-wrap — this would have avoided the one Edit retry."
  - "When building a file list for an rg sweep from a mix of literal paths and a find(1) substitution, default to a bash array rather than a quoted string from the start; the array form is the only one that composes safely with command substitution under `set -u`-style word-splitting expectations."
