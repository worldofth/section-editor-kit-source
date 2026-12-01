agent_step: evaluator
tool_friction:
  - pattern: "Modal screenshot not visible due to small viewport"
    detail: "After clicking Add sections, took a screenshot but the modal wasn't visible — the viewport was too small and the dialog rendered below the fold. Had to increase the viewport size and scroll to find the modal. This led to an extended investigation into whether the modal was even rendering, before discovering it was rendering with position: static."
    count: 3
  - pattern: "grep alias conflict in bash"
    detail: "Used `| grep -E` in a bash pipe which failed with 'grep config error: unknown encoding' because grep is aliased to rg in zsh. Had to drop the grep pipe and use raw snapshot output."
    count: 1
  - pattern: "Navigation parameter mismatch (file vs path)"
    detail: "First browser test navigation used ?file=main.yaml instead of ?path=main.yaml, causing the editor to load in create mode. This triggered an incorrect save path (empty path → write to directory → internal server error). Had to re-navigate from the content-types list via the Edit link to get the correct URL."
    count: 1
clean_runs:
  - "All 5 mechanical checks (type-check, lint, test, build, php-test) ran and passed without any friction on first attempt"
  - "Docker status and site-check passed immediately"
  - "Save round-trip completed successfully once correct URL was used — success notice, file written, reload with persisted state all worked first attempt"
  - "Reading diff with git diff was clean and gave the full picture of changes"
suggestions:
  - "For the viewport friction: the evaluator prompt could note that agent-browser default viewport may be too small for the modal — suggest setting `agent-browser set viewport 1280 900` as a pre-step before browser testing, especially for modal-heavy UIs."
  - "For the navigation friction: the browser test scenarios could include the exact URL parameter names when navigating directly to edit pages, to avoid using wrong param names (the content-types list uses &path=, not &file=)."
