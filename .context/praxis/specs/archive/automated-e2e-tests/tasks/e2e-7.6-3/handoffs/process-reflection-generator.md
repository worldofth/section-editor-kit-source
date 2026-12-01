```yaml
agent_step: generator
tool_friction:
  - pattern: "grep alias blocked — used rg instead"
    detail: "Project CLAUDE.md notes grep is aliased to rp; used rg throughout for file searches. No friction from this after reading CLAUDE.md at start."
    count: 0  # pre-empted by reading CLAUDE.md; no actual failures

  - pattern: "Root-cause analysis required multi-file code read after MISSED verdict"
    detail: "After Chain 4.4 passed on the regressed tree, determined root cause required reading ConfigLoader.php, sectionLists.ts, main.tsx, and HiddenInput.tsx in sequence. The briefing's Hypothesis 4 template helped frame the investigation but did not anticipate C5 — the PHP pre-resolution finding required working through the full PHP→JSON→React data pipeline from scratch. Five sequential Read calls before root cause was confirmed."
    count: 5

clean_runs:
  - "All Playwright dispatches (precheck, baseline, regressed, restored) completed without crashes or retries — 8 successful dispatches in total"
  - "Edit tool for surgical Edit applied correctly on first attempt — old_string was unique due to the surrounding comment context"
  - "git checkout restore returned empty diff on first attempt — no re-verification loops needed"
  - "Both npm run build:free and npm run build:premium completed without errors on both the regressed and restored tree"
  - "spec.md A10 update was clean — two separate Edit calls (Validated When field, Outcome field) both succeeded first try because the target strings were unique in the file"

suggestions:
  - "The briefing's Step 3 investigation section listed four hypotheses, but C5 (PHP pre-resolution) is not a natural extension of any of them. A fifth hypothesis template like 'Hypothesis 5 (PHP-layer config transformation): verify that field.sections arrives at the browser as inline objects (not strings) by inspecting ConfigLoader.php assemblePostType + resolveHandles' would have accelerated the C5 discovery. The briefing could be extended with this as a standing hypothesis for TypeScript-layer regression candidates where the config is PHP-generated."
  - "The audit procedure's Step 2.5 (bundle rebuild) is correct and confirmed load-bearing (C4 resolved). No friction with the step itself — the discriminator clause (TypeScript → rebuild required; PHP → skip) was clear and easy to apply. No template changes needed here."
  - "The 'third MISSED → surface' rule was clear and correctly applied — no temptation to auto-extend because the rule was stated twice (briefing + prompt) with explicit prohibitions. The rule's presence prevented the pattern of 'each MISSED surfaces a fix for the next attempt' from recurring a fourth time."
  - "The Chain 4.4 design assumption flaw (unresolvable handle in currentValue vs. in field.sections config) could have been caught during e2e-7.6-2 authoring if the chain's design had been validated against the PHP config-resolution path before dispatch. A pre-authoring check — 'does the post-type config's field.sections ever contain string handles at runtime, or does PHP always resolve them first?' — would have revealed C5 before Chain 4.4 was authored. This is a Phase 8 lesson candidate."
```
