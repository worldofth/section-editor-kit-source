agent_step: generator
predecessor_reads: []
tool_friction:
  - pattern: "agent-browser element ref invalidation after navigation"
    detail: "Refs from a snapshot became invalid after navigating to a different page. Had to re-snapshot after each navigation. The ref system resets on page change, requiring a new snapshot call every time the URL changed."
    count: 4

  - pattern: "agent-browser strict-mode link click failures"
    detail: "Clicking page links by name (e.g., 'FTC-7-1 Relational Fields Test (Edit)') failed with 'strict mode violation' because multiple elements matched the same accessible name (WordPress page list shows row-title link + quick-edit hidden span + inline form option). Had to use post ID URL navigation instead (`post.php?post=N&action=edit`) after extracting the ID from the error message's href attribute."
    count: 3

  - pattern: "agent-browser select on non-visible element"
    detail: "select e104 'Page' failed with 'Element not found or not visible' when the Link type combobox was below the fold. The agent-browser snapshot includes all interactive elements even off-screen, but select requires visibility. Resolved by using click to scroll-into-view + re-snapshot + click the option from the listbox."
    count: 2

  - pattern: "section not appearing in component picker"
    detail: "wpi-5-4-fixture section was not listed in the component picker because it wasn't in main.yaml's sections list for the page content type. Required reading the YAML config files (post-types/main.yaml) to understand the section registration system, then adding the entry to the config."
    count: 1

  - pattern: "draft auto-save lost component on navigation"
    detail: "Added the wpi-5-4-fixture component to a new page but navigated away before saving, losing the in-memory state. The draft title was auto-saved but the component additions were not. Had to re-open the draft and re-add the component."
    count: 1

  - pattern: "two draft pages created"
    detail: "Two FTC-7-1 draft pages were created (IDs 343 and 344) because the title was auto-saved on the first attempt, then a second new page was created when navigating away. Had to identify which post had the correct content via URL inspection from the error messages."
    count: 1

clean_runs:
  - "Source edits to usePostSearch.ts and useUserSearch.ts applied first-try (files were read before Edit calls)"
  - "Test file updates applied cleanly — the inverted test blocks matched uniquely in both files"
  - "Full test suite (130 files, 2037 tests) passed on first run after edits"
  - "Bundle rebuild (build:free + build:premium) completed successfully without errors"
  - "Login flow to premium WordPress site worked on first attempt"
  - "Component picker search for WPI-5-4 fixture found the section immediately after main.yaml config was updated"
  - "All three dropdown click-without-typing scenarios worked correctly on first interaction"

suggestions:
  - "The prompt could note that wpi-5-4-fixture is not yet assigned to the page content type and requires adding to main.yaml — this avoids the discovery loop in the browser verification phase."
  - "For agent-browser link clicks in WP admin page lists, prefer using explicit post IDs via `post.php?post=N&action=edit` URL patterns rather than link text clicks, since WordPress page lists have multiple elements matching the same title text."
  - "The loading state screenshot requirement is aspirational on fast local Docker environments. The prompt could acknowledge this and accept unit-test evidence as the loading-state verification, with the browser screenshots documenting only the results state."
