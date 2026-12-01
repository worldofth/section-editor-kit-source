```yaml
agent_step: generator
tool_friction:
  - pattern: "rg in bash for-loop fails with 'command not found'"
    detail: "Attempted to loop over handoff paths using 'for path in ...; do rg -Fc ...; done' — zsh shell in the Bash tool resolved 'rg' as the user's alias to 'rp', causing 'command not found: rg' inside the loop body. Resolved by chaining individual rg calls with && instead of using a loop."
    count: 1
  - pattern: "work-next/SKILL.md line-number verification required extra reads"
    detail: "The prompt specified line ranges :101-102, :287-296, :583-592 for work-next/SKILL.md. Read the file at each offset to confirm what content lived at those lines. Line 101 confirmed the paths-discipline sentence. Lines 287-296 confirmed wave-based dispatch. Lines 583-592 read git commit content, not the 'what you do NOT do' content — that section was at line 635/644. This drift required a Grep call to find the actual section location. The SKILL cites the specified ranges as the briefing documents them."
    count: 2
clean_runs:
  - "Write tool for SKILL.md succeeded first attempt — all content drafted in one pass, no retry needed."
  - "Edit tool for routes.md succeeded first attempt — old_string was unique and matched exactly."
  - "All pre-publish rg self-checks produced non-zero counts on first run — no zero-count findings to correct."
  - "Pre-publish ls existence check confirmed all 14 referenced paths resolved without any missing paths."
suggestions:
  - "For the rg-in-loop friction: the prompt's self-check script uses bash for-loop syntax. Adding a note that the shell alias may cause 'command not found' inside loops and recommending chained && calls instead would prevent the discovery-loop. Alternatively, the self-check script could use a shell function or source a path that resolves rg directly."
  - "For the work-next line-number drift: the static context briefing documents canonical line ranges that may have drifted from the live file. Adding a note in canonical-sources.md that the cited line ranges are documentation anchors (not guaranteed to match current line numbers) and that generators should grep for the actual content rather than read at the line offset would clarify the expected workflow."
```
