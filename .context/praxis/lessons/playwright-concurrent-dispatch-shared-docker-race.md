# Playwright concurrent-dispatch race against shared Docker containers

**What we learned**: `tests/e2e/shared/global-setup.ts` unconditionally force-recreates both `php_fpm` containers on every Playwright invocation. Two Playwright processes running concurrently against this repo's shared Docker containers collide — one process tears down and recreates the containers out from under the other — producing a false-red signature (`ERR_NETWORK_CHANGED`, closed browser context, or a spurious 404 on a route that always exists). Dispatch this repo's Playwright projects sequentially, never in parallel, including from two different agents or terminals — not just two projects inside one config.

**Origin story**: sek-brand-application Phase 8. The sba-8-2 generator ran the two Playwright spot-check projects (`spot-check-free`, `spot-check-premium`) concurrently as part of the closure-audit gate set and hit the race, producing a false-red that a naive read would have recorded as a real gate failure. It root-caused the failure to `global-setup.ts`'s dual-container force-recreate rather than discarding the signal silently (`test-failures-never-out-of-scope`), then re-ran the two projects sequentially — clean, and that clean sequential run is the result of record. The sba-8-2 evaluator pre-empted the race by dispatching sequentially from the outset. Recorded in closure-audit.md Out-of-scope observation #3 and confirmed at sba-8-review.

**When it applies**:
- Any evaluator or closure-audit run that dispatches more than one Playwright project against this repo's shared Docker containers.
- Any time two agents/terminals might invoke Playwright against the same containers overlapping in time.
- When a Playwright run reports `ERR_NETWORK_CHANGED`, an abruptly closed browser context, or a 404 on a route known to always exist — suspect the concurrent-dispatch race before treating it as a product defect.

**Counter-examples**:
- A single Playwright project (or a single sequential run of all projects) is safe — the race only appears when two invocations overlap in time.
- Repos whose Playwright setup does not force-recreate shared containers on every invocation are not exposed to this specific race (the hazard is repo-specific to `global-setup.ts`'s unconditional dual-container recreate).

**Validation**: One phase (sek-brand-application Phase 8) — the sba-8-2 generator hit it and root-caused it; the sba-8-2 evaluator pre-empted it; recorded in closure-audit.md Out-of-scope #3 and approved at the sba-8-review human gate. Raised to weight 3 (established) at plugin-directory-submission pds-2-review: pds-2-2's root-causing ran nine Playwright runs and the phase review ran two more, each trustworthy only because it was sequential.
