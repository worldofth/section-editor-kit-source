agent_step: evaluator
predecessor_reads:
  - task_id: "rsh-1-1"
    handoff: "handoffs/generator-result-1.md"
    notes: "Load-bearing for the mechanical/qualitative review — cross-checked every claim (three routes raised, ten-test contract, tearDown fix rationale, migrations/apply decision) directly against the live diff and live test run rather than trusting the prose."
tool_friction:
  - pattern: "Config-gate assumption in the prompt didn't match the fixture's actual gate state"
    detail: "The prompt's fallback language ('if the gate is closed, record the negative branch as PHPUnit-proven') only covers checkpoint 3, but the active theme (starterkit) on this Docker premium site ships no global.yaml at all, so the gate was closed for ALL three checkpoints, not just the negative one. Had to dispatch a research agent to trace the exact gate mechanism (ConfigLoader → Bootstrap.php → RestController::registerRoutes) and confirm the only production-available way to open it was a temporary theme switch to the one theme (sage) that ships a valid global.yaml. This worked, but cost a full research round-trip."
    count: 1
  - pattern: "Direct REST-write 403 was initially a false positive (nonce failure, not capability failure)"
    detail: "First live direct-write attempt as the editor role returned 403, but the body was `rest_cookie_invalid_nonce` (empty/missing nonce), not a capability rejection — window.wpApiSettings wasn't localized on the plain dashboard page the editor could reach. Had to fetch a real nonce via admin-ajax.php?action=rest-nonce and retry before trusting the 403 as evidence of manageOptionsPermission actually firing (confirmed via the `rest_forbidden` body on retry)."
    count: 1
  - pattern: "agent-browser open with a bare admin.php path failed"
    detail: "`agent-browser open 'admin.php?page=sek-global-sections'` resolved against a bogus host (net::ERR_NAME_NOT_RESOLVED) because it wasn't a full URL. Switched to the full https://... admin URL and it worked immediately."
    count: 1
clean_runs:
  - "Docker preflight (make up SITE=free/premium, make isAccessible) was idempotent and clean on the first attempt, both stacks already up from a prior session."
  - "make test + the --testdox discovery-confirmation command both worked exactly as prescribed in the prompt, first try, container name pulled correctly from make ps SITE=premium."
  - "snapshot -s '#wpbody-content' / '#adminmenu' scoping avoided any strict-mode ambiguity across the whole admin UI checkpoint sequence — no retries needed for element refs."
  - "Cleanup (theme reactivate, temp editor user delete, isAccessible re-check) restored the site to its original state with no leftover artefacts."
suggestions:
  - "For tool_friction #1: the evaluator prompt's config-gate section should state explicitly what to do when the gate is closed for the POSITIVE checkpoints too (not just the negative one) — e.g. 'if no available theme ships global.yaml, all three checkpoints fall back to PHPUnit-proof' or 'temporarily activate a theme that does, then restore.' As written, an evaluator could reasonably either give up on Phase 2 entirely or (as I did) infer the theme-switch approach — the latter should be spelled out as the expected move since it's the only one that yields real live coverage."
  - "For tool_friction #2: add a one-line note under the browser-testing config (commands.json or the prompt itself) that a direct fetch-based negative-role REST check must use a nonce obtained via admin-ajax.php?action=rest-nonce (not window.wpApiSettings, which isn't always localized) and must assert the response body code is rest_forbidden, not just status 403 — otherwise a nonce-validation 403 silently masquerades as a capability-check pass."
