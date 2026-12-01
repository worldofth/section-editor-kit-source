agent_step: generator
iteration: 1
predecessor_reads:
  - task_id: "ifm-7.6-3"
    handoff: "generator/prompt.md"
    notes: "Full task prompt read — verification-discipline-first pattern noted, three-outcome branch explicit"
  - task_id: "ifm-7.6-3"
    handoff: "generator/predecessor-output.md"
    notes: "Both runner contracts, FR-5 verbatim, reconcileFields flat-key format documented here"
  - task_id: "ifm-7.6-3"
    handoff: "generator/coverage-target.md"
    notes: "Confirmed this is the canonical gap; all 16 prior cases lack dotted-path-into-tabs rule"
  - task_id: "ifm-7.6-3"
    handoff: "generator/architectural-question.md"
    notes: "Three outcome branches: A (both pass), B (one fails), C (both fail). Outcome B confirmed."
  - task_id: "ifm-7.6-3"
    handoff: "generator/integration-sites.md"
    notes: "File touch list, possible fix sites, fixture choice, sha256 mount-integrity check pattern"
tool_friction:
  - pattern: "Test A selector — three separate iteration failures before reaching a passing spec"
    detail: >
      Iter-1 failure: `[data-field-type='tabs']` — attribute does not exist in TabsField.tsx source.
      Iter-2 failure: `getByLabel(/description/i).first()` matched 'Meta Description' (meta_desc field) instead of 'Description' field because regex matched substring.
      Iter-3 failure: Layer 2 asserted `meta_desc` absent from values.tabs.seo — wrong because reconcileValues initialises all declared fields including meta_desc as empty string.
      Each failure was diagnosed from Playwright error output without a browser trace read.
    count: 3
  - pattern: "parseHiddenInputWrapper — legacy 2-key wrapper missed $wceWrapper 3-key sentinel"
    detail: >
      The helper copied from mass-migration-content-type-scope.spec.ts handled the legacy { values, lostValues } shape but not the newer { $wceWrapper: true, values, lostValues } shape emitted by HiddenInput.tsx when lostValues are non-empty. Fixed by reading HiddenInput.tsx serialisation logic and adding sentinel shape case.
    count: 1
clean_runs:
  - "All five briefing context files read in parallel in a single tool call"
  - "sectionsDataLayer.ts read to verify flat-dotted-key format at line ~342 — confirmed immediately"
  - "Parity fixture JSON edited on first attempt; bind mount verified via docker sha256 comparison"
  - "TS runner fix applied on first attempt — getAtPathFromLostValues + deleteAtPathFromLostValues correct on iter-1"
  - "PHP runner fix applied on first attempt — three private methods correct on iter-1"
  - "Vitest 1961/1961 pass on first run after fix"
  - "PHPUnit 227/227 pass on first run after fix"
  - "type-check clean on first run"
  - "lint clean on first run"
  - "build:premium clean on first run"
  - "Test B passed on first Playwright run"
suggestions:
  - "The selector discovery problem (iter-1: wrong data attribute; iter-2: label substring match) is a recurring cost. A component inventory — documenting which field types expose which ARIA roles/attributes — would cut this friction substantially."
  - "The parseHiddenInputWrapper helper has been independently evolved in at least three spec files. A shared test utility module (tests/e2e/utils/) would prevent this class of divergence; the current integration-sites.md decision (b) against shared extraction was reasonable but may need revisiting as the helper gains complexity."
