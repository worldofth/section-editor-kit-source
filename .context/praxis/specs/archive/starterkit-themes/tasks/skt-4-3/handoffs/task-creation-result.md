# Task Creation Result — skt-4-3

## Task overview

- **ID**: skt-4-3
- **Title**: Pin and bundle the Picsum demo image set into shared theme fixtures
- **Phase**: 4 (Canonical vocabulary + shared assets)
- **What it accomplishes**: Fetches a fixed, reproducible demo image set (pinned Picsum `/id/{id}/...` URLs) into a shared spec-level fixtures dir and records a manifest mapping each file to its source URL, dimensions, and showcase role — the media Phases 5/6 copy into each theme and Phase 7's importer sideloads.
- **Deliverable**: `.context/praxis/specs/starterkit-themes/assets/demo-images/` (role-named JPEGs + `manifest.yaml`).

## Template catalogue patterns referenced

- **Generator**: adapts `generator/general.md` for an asset-fetch-and-bundle task, with an explicit determinism contract (pin by `/id/`) and an out-of-scope-validation blocker path for a network-denied sandbox.
- **Evaluator**: adapts `evaluator/prompt-markdown-only.md` — Phase S (files exist / valid JPEGs / manifest correspondence) and Phase Q (determinism + inventory coverage). Phase Po skipped (spec-internal fixtures).
- **Documentation**: `documentation/standard.md` — mechanical bundling, no design departure.

## Validations rationale

`validations: []`. The deliverable is binary assets + a YAML manifest; no `type-check`/`lint`/`test`/`build` gate applies. Verification shifts to the evaluator's structural (real-JPEG + manifest-correspondence) and qualitative (determinism + coverage) phases.

## Prompt design choices

- Determinism is written as the explicit contract: the prompt and evaluator both require the pinned `/id/{id}/{w}/{h}.jpg` form and grep-verify it, because Phase 7 re-fetch and screenshot stability depend on reproducibility (research §4, spec assumption A4-adjacent).
- The network-blocker path is spelled out (flag as `out-of-scope-validation`, do not fabricate placeholder binaries) because the generator's sandbox may not reach `picsum.photos`; a fabricated or 0-byte image set would silently poison Phases 5/6/7.
- Shared spec-level location (`assets/demo-images/`) rather than a theme dir, because neither theme exists yet (Phases 5/6) — the fixtures are the shared source all later phases copy from.
- No static context files: research §4 and content-hierarchy.md are named by path; skt-4-1's vocabulary doc is read opportunistically if present.

## Concerns and risks

- **Network access**: the primary risk. If the sandbox blocks outbound HTTP, the task cannot complete; the prompt/evaluator route this to a human-visible blocker rather than a false pass.
- **Committed binaries**: public Picsum stock photos carry no credential/redaction risk (`committed-binary-fixture-redaction-discipline` is satisfied trivially); the evaluator confirms no non-image files slipped in.
