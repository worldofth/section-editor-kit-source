agent_step: evaluator
predecessor_reads:
  - task_id: "ms-2-3"
    handoff: "handoffs/generator-result-1.md"
    notes: "Read to identify the temporary-probe-then-revert pattern the generator used for its own browser road-test, and to confirm the exact checkpoint claims (Tab targets, height/opacity/transitionDuration values) to independently re-verify."
  - task_id: "ms-2-4"
    handoff: "evaluator/prompt.md"
    notes: "Cross-task read, not a predecessor handoff — ms-2-4's evaluator prompt documents the exact precedent for this scenario (un-composed component + browser required in validations: mount a throwaway probe page, road-test, delete without committing; prefer the live probe over code-read-only). Used this precedent to decide how to browser-test ms-2-3, since SiteHeader is not mounted in any shipped page and ms-2-3's own evaluator prompt doesn't spell out the probe pattern explicitly."
  - task_id: "ms-2-1"
    handoff: "handoffs/evaluator-result-1.md"
    notes: "Read for precedent on how a prior evaluator in this spec classified a mechanical-sweep hit that turned out to be comment-only prose (not an actual code violation) — applied the same reasoning to the `client:` grep hit in SiteHeader.astro (matches prose inside a frontmatter comment, not a real client:* directive)."
  - task_id: "ms-2-2"
    handoff: "handoffs/evaluator-result-1.md"
    notes: "Read to confirm the rhythm block's prior relocation to global.css was itself independently evaluator-verified, rather than only trusting ms-2-3's generator's own claim."

tool_friction:
  - pattern: "Sheet-height measurement immediately after closing the mobile disclosure read a mid-transition value instead of the settled 0"
    detail: "After Space to re-close the sheet, an immediate getBoundingClientRect().height read 81.47 (mid-animation) instead of 0, because the close transition takes 400ms motion-safe and the eval ran synchronously right after the keypress. Added a 1s sleep before re-measuring, which then read the correct settled height (0) and opacity (0)."
    count: 1

clean_runs:
  - "agent-browser open/press Tab/press Space/eval sequence worked first-try for driving and inspecting the checkbox-hack disclosure — no CLI discovery loop needed, `--help` output was sufficient on the first read."
  - "Temporary probe pattern (backup index.astro, mount SiteHeader + docsUrl-driven nav, add scratch how-it-works.astro, build, preview, road-test, revert, rebuild) executed cleanly in one pass with git status confirming a clean final diff."
  - "astro preview stop + curl port-probe cleanly confirmed server shutdown without any pgrep false-positive risk."

suggestions:
  - "For the tool_friction entry above: when asserting a CSS-transition end-state immediately after a keypress that triggers a transitioned property, add a short wait (>= the transition duration) before reading getBoundingClientRect()/getComputedStyle(), or read transitionDuration first and sleep that long — avoids a false 'still open' reading during the settle window."
  - "ms-2-3's own evaluator/prompt.md could inline the ms-2-4-style throwaway-probe guidance directly (rather than leaving the evaluator to discover it by reading a sibling task's prompt) since ms-2-3 hits the identical 'browser is in validations but nothing composes the component yet' situation."
