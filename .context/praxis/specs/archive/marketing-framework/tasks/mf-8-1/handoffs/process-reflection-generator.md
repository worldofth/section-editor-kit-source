agent_step: generator
predecessor_reads: []
tool_friction:
  - pattern: "ls aliased to eza — GNU ls flags rejected"
    detail: "`ls -lt --time-style=+%Y-%m-%dT%H:%M` failed twice ('eza: Option --time has no ... setting'); switched to a `stat -c '%y'` loop to read mtimes deterministically. The project aliases ls→eza (and grep→rp), so GNU coreutils flags for ls do not apply."
    count: 2
  - pattern: "zsh read-only shell variable collision"
    detail: "A bash for-loop assigned to a var named `status`, which is read-only in the login zsh the Bash tool initialises from; the command aborted with 'read-only variable: status'. Renamed the loop var to `st` and it ran clean."
    count: 1
clean_runs:
  - "Building the init-scaffolded fixture tree via mkdir + cp -r from .frameworks/marketing/templates/ (frameworks, questions, categories) worked first time; Write for the registry/preferences/foundation/session/review/log/calendar fixtures all landed cleanly."
  - "Per-instance re-entry glob verification (channel-plan--email-v*.md vs channel-plan--linkedin-v*.md) via a shell for-loop confirmed instance isolation on the first attempt."
  - "Cleanup + verification (rm -rf the two throwaway roots, then ls each to confirm 'No such file or directory') ran clean, and git status confirmed no stray fixture files."
suggestions:
  - "For the eza/ls-alias friction: skill/reference prose that has an agent inspect mtimes should prescribe `stat -c '%y'` (or `command ls`) rather than `ls --time-style`, since this project aliases ls→eza. The CLAUDE.md note already covers grep→rp; a parallel note for ls→eza would pre-empt the retry."
  - "For the zsh read-only-var friction: note in shell-pattern guidance that `status` (and other zsh special/read-only names) must not be used as loop-variable names in Bash-tool commands under this project's login zsh."
