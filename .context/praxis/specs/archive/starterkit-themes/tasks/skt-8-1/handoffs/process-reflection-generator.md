```yaml
agent_step: generator
predecessor_reads: []
tool_friction:
  - pattern: "rg -rn typo triggered ripgrep's --replace flag instead of -r + -n"
    detail: "Ran `rg -rn \"fieldwork\" -i site/.../blocks/ site/.../inc/` intending recursive+line-number
      search; ripgrep parsed `-r n` as --replace with literal string \"n\", silently substituting every
      matched \"fieldwork\" occurrence with \"n\" in the DISPLAYED output only (ripgrep's --replace never
      writes to files). Caught immediately because the output showed corrupted identifiers like
      `n_render_sections`. Re-ran without -r and confirmed no files were touched (ripgrep --replace is
      display-only, not an in-place edit)."
    count: 1
  - pattern: "large git-ls-files-anchored rg sweep exceeded the Read tool's per-call token cap"
    detail: "The full-repo `rg -oi 'fieldwork[a-z-]*' $(git ls-files) site/.gitignore | sort | uniq -c`
      output (557 lines) was piped to a Bash persisted-output file and had to be read in two Read calls
      (offset=0 then offset=437) because the first call's output exceeded the 25000-token cap and got
      truncated with a system-reminder warning."
    count: 1
clean_runs:
  - "git mv for both theme directories and the fixture file worked cleanly on the first attempt after
    verifying the orphan-target precondition (git ls-files + ls check) — git status showed clean R/RM
    entries for all ~90 moved paths, no nested-move surprise."
  - "sed -i for the mechanical, unambiguous text-domain-string and function-name renames (scoped to
    specific files, specific old->new string pairs) worked first try across all files it touched."
  - "make up / make test / make down ran cleanly against the renamed theme trees on the first invocation
    — both PHPUnit suites green, no container or path-resolution friction."
  - "Read-then-Edit sequencing was followed throughout (~40 Edit calls); zero 'file not read' Edit
    failures except one self-inflicted case where an Edit on site/.gitignore was attempted before a
    fresh Read in the current tool-call batch (the file had been read earlier via `cat -n` in Bash,
    which the Edit tool does not count as a Read) — corrected by an explicit Read call, then the Edit
    succeeded immediately."
suggestions:
  - "For tasks with a prescribed inventory-independent rg sweep across $(git ls-files), pre-warn that
    the raw sweep output on a repo with ~40 sessions of praxis task history can exceed ~25K tokens and
    will need paginated Read calls — saves a round-trip of discovering the truncation mid-task."
  - "When a prompt instructs 'rg -F for literal-brace patterns' as a general ripgrep caveat, it would
    have been useful to also flag ripgrep's -r/--replace flag collision with -rn (a common grep habit)
    as a specific footgun, since it produces silently-wrong DISPLAYED output rather than an error."
```
