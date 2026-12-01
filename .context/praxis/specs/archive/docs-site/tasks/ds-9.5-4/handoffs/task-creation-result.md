# Task Creation Result — ds-9.5-4

## Task overview

ds-9.5-4 completes the docs screenshot set that ds-4-2 left partial. It seeds an
orphaned value on the free showcase to capture `editor-inactive-fields-panel`; makes the
premium Global Sections admin list reachable + populated to capture
`premium-global-sections-list`; seeds usage-rankable sections and refreshes the index to
re-capture a populated `premium-section-usage-list` (previously blank); re-shoots any
admin PNG that was captured with `WP_DEBUG_DISPLAY` on and shows a notice/debug banner;
and updates the manifest so no shot remains deferred. It discharges ds-4-2's two open
coordination notes. The gap it fills: three acceptance-relevant shots were deferred or
empty at first-pass, and the debug banner on some admin shots is a production-quality
defect the ds-9-review surfaced.

## Template catalogue patterns referenced

Backbone: `generator/general.md` reshaped as a capture + seeding brief, mirroring
ds-4-2's proven capture shape and combining four disciplines:
`live-user-reproductions-belong-to-agent-browser-not-playwright` (agent-browser is the
capture tool), `fixture-isolation-for-round-trip-tests` (all seeding is DB/importer
state, reverted; committed fixtures stay clean), `capture-evidence-verified-not-re-run-
for-asset-gates` (the browser gate is recorded evidence the evaluator verifies), and the
`provisioning-runbook` operational disciplines (Docker preflight, container names via
`make ps`, `docker-db-query` TLS fallbacks, `wp-eval-bootstrap-globals` re-instantiation,
the `--full`/ABSOLUTE-path/reduced-motion agent-browser screenshot shape). The evaluator
follows the capture-evidence VERIFY shape (the same ad-hoc adaptation ds-4-2's evaluator
used) rather than re-running.

## Validations rationale

`validations: [browser]`. The deliverable is captured PNGs plus manifest bookkeeping;
`docs-build` is not in scope because no MDX changes and the manifest YAML is a data file
the build does not fail on. The `browser` gate is the acceptance surface, realised as a
generator-recorded agent-browser road-test the evaluator verifies (manifest↔on-disk
reconciliation, non-zero sizes, visual state, determinism, banner-gone, seeding
reverted). No `docs-build`/type-check/lint tokens apply.

## Prompt design choices

The prompt is optimised for two hard sub-problems: making the Global Sections page
reachable (ds-4-2 found it unregistered) and populating the usage ranking (ds-4-2 found
it empty) — both require reading the premium plugin's own admin-registration and
indexer source and seeding state the surface actually reads, which is why the runtime-
read list points at the pro plugin source and why `requires_human_review` is true. Two
disciplines are pinned hard because ds-4-2's review surfaced them: fixture isolation
(seed as DB state, revert, keep committed fixtures clean) and product-tier discipline
(the manifest must never name the gating mechanism — ds-4-2's evaluator flagged a
`global.yaml`/`registerMenu` leak; the reachability diagnosis stays in the generator
handoff, never the committed manifest). The `WP_DEBUG_DISPLAY`-off requirement is stated
as a capture-window environment step, and the generator audits the committed PNGs by
reading them to identify which carry the banner rather than assuming a fixed set.
Context is declined (empty `context[]`) — the manifest, recipe, commands.json, ds-4-2
evidence, and plugin source are all read live.

## Concerns and risks

- Global Sections reachability is the genuine unknown — if seeding a saved global
  section does not make the page register, the generator must diagnose against the
  premium plugin source and may surface a real product/environment constraint. This is
  why the task carries `requires_human_review: true`; a shot that truly cannot be
  produced must be escalated as a logged blocker, not silently passed.
- Fixture isolation is the highest-risk discipline: seeding orphaned values / global
  sections / usage data must be DB-only and reverted. The evaluator's Phase 3 git-status
  check is the backstop, but a committed-fixture edit that slips through would be a
  data-loss regression in history.
- The browser gate depends on agent-browser running on the MAIN thread (subagent
  auto-deny) — the prompt states this and routes the gate to evidence-verification, but
  the orchestrator must run the captures on the main thread before the evaluator can
  verify.
- The debug-banner set is identified by inspection rather than a fixed list, so the
  generator must actually Read the candidate PNGs; the evaluator re-reads them to
  confirm the banner is gone.
