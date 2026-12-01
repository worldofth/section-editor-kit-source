agent_step: generator
predecessor_reads:
  - task_id: "psl-2-1"
    handoff: "handoffs/generator-result-2.md"
    notes: "Highest iteration, found by Glob. Its baseline (468 for psl-2-2) was re-measured live and matched."
tool_friction:
  - pattern: "Blanket perl pass caught a sibling slice's token"
    detail: "The substitution s/SEK\\/SEKEditor\\/ rewrote MARK_RE='section-editor-kit|SEK\\\\|sek_' in scripts/plugin-check.sh (psl-2-3's row). The prompt warned about it, but the file-level baseline list does not show which hit lines belong to which row, so I only found it by reading the added lines of git diff. Restored with a second perl one-liner (quoting the backslashes took one attempt to get right)."
    count: 1
  - pattern: "Exit status lost behind a pipe"
    detail: "Piping composer output to tail hid composer's exit status in one call (printed the tail's 0). Used zsh pipestatus on later calls."
    count: 1
  - pattern: "Gated page not reachable on the active theme"
    detail: "Pro's Global Sections page needs the active theme to have global.yaml; the premium site runs starterkit, so the first load said 'not allowed'. Needed a source read of AdminPages.php and a temporary theme switch to sage."
    count: 1
  - pattern: "Stash used to test a hypothesis"
    detail: "I ran git stash then git stash pop to check something, which was unnecessary and risky on a 135-file working tree; the tree came back intact (136 status lines including the screenshots dir)."
    count: 1
clean_runs:
  - "check:prefix --slice psl-2-2 gave an exact file list, so the perl pass ran over exactly the owned files."
  - "composer update <package> regenerated the lock with a two-line diff on the first run."
  - "make test, vitest, release:free/pro, plugin-check.sh and both Playwright projects were green on the first run."
suggestions:
  - "Prompt: add 'after the blanket pass, run git diff -U0 scripts/plugin-check.sh and confirm MARK_RE is unchanged' or give the pass an exclusion for the MARK_RE line."
  - "Prompt: for the Global Sections list page, say that the premium site needs a theme with global.yaml (sage) active, or name which site/theme holds it."
