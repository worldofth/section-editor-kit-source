```yaml
agent_step: generator
predecessor_reads: []
tool_friction:
  - pattern: "agent-browser click on a Radix tab or button right after a dialog opens or state changes is dropped or hangs"
    detail: "Several clicks (Global Sections tab, Done button) did not register on the first try or hung until the 60s Bash timeout and moved to the background; re-snapshotting and re-clicking worked. Wrapping clicks in `timeout 20` bounded the hang."
    count: 6
  - pattern: "Seeded page.yaml save hung"
    detail: "Saving page 723 under the seeded untracked page type left the Save Draft spinner running and wrote nothing, so the section-picker probe has no persisted readback."
    count: 1
  - pattern: "First rg/ls over dist printed only the .map"
    detail: "`ls dist/assets | rg '^main-'` under the ls alias returned odd results; `find ... -name 'main-*'` was reliable."
    count: 1
clean_runs:
  - "make up, isAccessible (after a 15s warm-up), npm run build:premium, wp theme/post/meta commands via a dc() function all worked first time."
  - "Test-first red/green for both fixes with the vi.mock wrapping pattern; type-check, lint and full test suite green."
suggestions:
  - "Prompt: tell the generator to use `timeout 20 agent-browser click ...` and to re-snapshot after opening a modal, to avoid backgrounded 60s hangs."
  - "Prompt: for the section-picker probe, say whether saving under a seeded page-type override is expected to work, or prefer seeding a section into an existing allow-list via a revertable edit so the save path is the normal one."
```
