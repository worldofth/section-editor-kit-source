agent_step: evaluator
predecessor_reads:
  - task_id: "ftc-7.5-1"
    handoff: "handoffs/generator-result-1.md"
    notes: "Load-bearing — read before beginning evaluation to understand the four interlocking surfaces: group split, two-place constant updates, YAML migrations, cross-source doc sync."
tool_friction:
  - pattern: "URL quoting required for agent-browser open"
    detail: "First attempt at `agent-browser open https://free.wp-component-editor.dev.tom-hopkins.com/wp/wp-admin/admin.php?page=wce-config` failed with 'no matches found' — zsh glob expansion interpreted `?page=wce-config` as a glob pattern. Required wrapping the URL in double quotes. Same issue would affect any URL with query parameters."
    count: 1
  - pattern: "Stale free dist bundle required rebuild"
    detail: "The free plugin's dist bundle (main-B_HZTRQG.js, 10:38) was older than all modified source files (13:56–13:57), meaning `npm run build` (premium profile) had not also rebuilt the free bundle. Had to run `npm run build:free` explicitly before the browser freshness check could pass. The premium bundle was fresh because `npm run build` (phase 1's build check) uses the premium profile."
    count: 1
clean_runs:
  - "All five mechanical checks (type-check, lint, test, build, lint-config-field-types) ran sequentially and passed on first attempt with no retries."
  - "Both Docker sites came up without issue; both isAccessible checks returned HTTP 200 immediately."
  - "Free-site browser scenario: login → wce-config → Edit → Add Component all navigated cleanly. Picker snapshot immediately surfaced all three reclassified types (block-padding, icon, link) and confirmed absence of all eight still-premium types in one snapshot without needing additional searches."
  - "Premium-site browser scenario: the picker showed all 39 expected entries in a single snapshot — all three newly-free plus all eight still-premium plus global-section and shortcode — confirming the group-split didn't break premium coverage."
  - "All seven A.1–A.7 qualitative audits executed as single rg commands or ls checks; no retries needed."
  - "YAML content invariance check: `git diff` on the three migrated files returned empty, confirming pure renames."
  - "Two-place constant audit (A.6): single rg sweep confirmed per-field constants and new group constants both in feature-flags.d.ts and vite.config.ts."
suggestions:
  - "For the URL quoting pattern: add a note to the evaluator template's agent-browser section (or to the agent-browser skill's common-patterns) that URLs containing query parameters (`?`, `&`, `=`) must be wrapped in double quotes when passed to agent-browser from a zsh shell. This pattern recurs whenever the browser session navigates directly to an admin page with query params."
  - "For the stale free bundle: the bundle freshness check correctly caught this, but the cost was an extra `npm run build:free` round-trip. The evaluator prompt could note that phase 1's `npm run build` uses the premium profile and will not refresh the free plugin's dist — so when source files include build-profile or feature-flag changes, both bundles need explicit rebuilding before the browser phase."
