agent_step: evaluator
predecessor_reads:
  - task_id: "sba-5-1"
    handoff: "handoffs/generator-result-1.md"
    notes: "Read in full before starting — slot-mapping table was the Phase 3 verification target; deviation list (bg-background addition) scoped what to expect in the diff."
tool_friction:
  - pattern: "agent-browser cert error on first navigation"
    detail: "Plain `agent-browser open` against the premium site failed with net::ERR_CERT_AUTHORITY_INVALID (local dev cert). Re-running with `--ignore-https-errors` printed a warning ('ignored: daemon already running') but the navigation succeeded anyway on the same call — the flag took effect despite the warning, so no explicit `close` was actually required first, though `close` was run defensively. Worth confirming whether this warning is spurious or whether the flag genuinely didn't apply and success was coincidental (e.g. a stale cert exception from a prior session)."
    count: 1
  - pattern: "Live-preview iframe misread from screenshot alone"
    detail: "First screenshot of the existing test page showed 'SEK Premium' / 'SEK Section Editor Test Page' text in the main content column and was initially misread as the native WP title field rather than the live-preview iframe's rendered interior. Cross-checked with getBoundingClientRect() on the iframe element to confirm the coordinates matched the visible region before trusting the screenshot interpretation."
    count: 1
  - pattern: "Fresh Auto Draft page had no reachable preview iframe"
    detail: "Checkpoint 6 (preview iframe) is gated on previewEnabled && postId > 0 per App.tsx — a brand-new unsaved page (post-new.php) never satisfies this. Had to abandon the fresh-draft page and navigate to an existing published page from the Pages list instead, per the prompt's own suggested fallback ('or an existing page with sections from the Pages list')."
    count: 1
clean_runs:
  - "All 6 mechanical checks (type-check, lint, test, build:free, build:premium) plus the Docker preflight and both PHPUnit suites passed first try with no retries."
  - "All 12 Phase R sweep commands matched their expected exit codes on the first run — no re-runs needed."
  - "wp-login-flow (fill username/password, click Log In) worked in one pass using snapshot -i refs, no ref staleness."
  - "eval-based computed-style verification (backgroundColor, fontFamily, fontSize, --color-ring, --tw-ring-color) was far more reliable than screenshot-only judgement for the numeric checkpoints — matched documented hex values exactly on first query."
suggestions:
  - "For the 'CLI discovery loop' friction: the prompt could note upfront that `--ignore-https-errors` should be passed on the very first `agent-browser` invocation of a session against this domain (before any daemon starts), rather than discovering the cert error reactively after the first open call fails."
  - "For the iframe-misread friction: when the prompt's preview-iframe checkpoint is reused in future tasks, suggest querying `iframe.getBoundingClientRect()` or `iframe.contentDocument` directly instead of relying on screenshot inspection alone to identify which visible region is the iframe — screenshots make it hard to distinguish 'iframe interior' from 'sibling admin chrome' when both show plausible page-title-like text."
