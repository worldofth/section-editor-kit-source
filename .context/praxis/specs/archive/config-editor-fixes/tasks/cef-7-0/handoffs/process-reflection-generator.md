```yaml
agent_step: generator
tool_friction:
  - pattern: "T1 was already applied — spent read cycles confirming prior commit state"
    detail: "Read general.md, saw Predecessor Handoff Runtime Read section already present. Then ran git log + git show to confirm it was added in cef-4-review, not by a prior retry. Needed two extra Bash calls (git log, git show) to confirm 'no action needed' rather than being told upfront in the work list."
    count: 1
  - pattern: "T3 scope discovery — needed to identify what was already present before adding"
    detail: "The rg literal-brace note was already in general.md (added in cef-4-review). Had to diff the existing template text carefully against the T3 proposed wording to determine only the -g glob note was missing. Risk of double-adding was real; avoided by careful read of the existing block."
    count: 1
clean_runs:
  - "All lesson edits (L1–L4) applied cleanly on first attempt — Edit tool for detail file Validation updates, Write for new lesson files, sequential index.yaml edits."
  - "T2 (Live-surface verification) and T4 (inline-private-helper sub-bullet) inserted cleanly into react-component.md — correct insertion points were visible on first read."
  - "CLAUDE.md T3 edit worked cleanly — simple insertion under existing Tools section."
  - "git status and total_lessons verification confirmed clean scope containment in one pass."
suggestions:
  - "For T1: when a work-list item says 'add X to template Y', note in the work list if the content was already applied in a prior phase review commit. Saves 2 Bash calls (git log + git show) per already-satisfied item."
  - "For T3: when the work list says 'mirror in general.md', explicitly note which part of T3 is new vs already present. The work list described the full one-liner as if it were absent, but only the -g glob part was missing."
```
