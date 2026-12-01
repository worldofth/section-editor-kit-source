# Canonical-File Rework Against an Emergent Predecessor Handoff (Generator Profile)

A named customisation profile of `generator/general.md` for the recurring shape: **rework a canonical, versioned script or config file so it conforms to a shape a predecessor task only just established, where the predecessor's real output — not the plan's line-refs — is the authoritative contract.**

This profile does not replace `generator/general.md`; it inherits all of its guidance (surgical edits, `handoff-runtime-read`, the empty-`context[]` + runtime-read-list discipline, the "static context declined for canonical project files" default) and pins the five customisations that this task shape re-derives every time. Compose it whenever a phase reworks a canonical file (a `scripts/*.mjs` gate script, a build config, a generator script, a `package.json`/`tsconfig`/`vite.config` surface) against an immediate predecessor whose migration or rework changed the shape the file must now target.

## When to compose this profile

All of the following hold:

- The deliverable is a **surgical rework of a canonical, versioned file** whose path is stable and whose contents are read live (not a net-new file, not a from-scratch authoring).
- An **immediate predecessor task in the same phase** established the new shape the file must conform to (a migration that moved a tree, a model change, a build-output contract), and the predecessor's `generator-result` handoff is the authoritative description of that shape — the plan's line-refs and predicted shapes are stale relative to it.
- The generator must **adapt to the actual, landed shape**, not the plan's predicted shape — the canonical failure mode is re-introducing the predecessor's superseded shape as a "fix".

Worked archetype: `frontend-flow-restructure` Phase 1 — ffr-1-2 (nav generator), ffr-1-3 (floor script), ffr-1-4 (motion script) each reworked a canonical `scripts/*.mjs` gate script against ffr-1-1's Astro build-then-serve migration, reading ffr-1-1's built-output contract table at runtime rather than the plan's predicted paths. All four Phase-1 manifests independently listed the same customisation cluster, re-derived per task — this profile names it once.

## The five pinned customisations

1. **Empty `context[]`.** The task's `context` array in `tasks/index.yaml` is left empty — no frozen snapshot of the canonical file is staged under `tasks/{task-id}/context/`. The canonical file is read live at task-execution time so the generator edits the actual landed state, not an authoring-time copy that a predecessor's iteration has since drifted. This is the "static context declined for canonical project files" default from `generator/general.md`, applied deliberately.

2. **Annotated runtime-read list.** In place of staged snapshots, the prompt carries a runtime-read list: each file path tagged with *why* to read it and *what identifier to locate* (a function name, `case` branch, type-const value, or built-output path shape) rather than a line number. Read every listed file at session start; the live file is authoritative over any excerpt quoted in the prompt body. See `generator/general.md` § "Self-Contained Prompt with Runtime-Read List".

3. **"Predecessor Output" section pointing at the immediate predecessor's `generator-result` handoff.** The prompt carries a `## Predecessor Output` section naming the immediate predecessor by id and pointing at its `handoffs/generator-result-{N}.md` as the authoritative contract for the new shape (per `generator/predecessor-output.md` — absolute paths, verbatim API/shape surface, VERIFY-AT-RUNTIME callouts for any behavioural claim that may have drifted). Read this handoff before making any edits, then re-locate every edit site by structural marker. The predecessor handoff — not the plan — is the source of truth for the shape the reworked file must target.

4. **Record the deviation, so documentation takes the deviation format.** The manifest names `documentation/standard.md` like every implementation task; its runtime switch follows `templates/documentation/deviation.md` when the generator handoff lists a deviation (pds-review-full Section 3 Rec 7). A canonical-file rework against an emergent predecessor shape reliably surfaces a deviation from the plan's predicted line-refs (the plan predicted shape X; the predecessor landed shape Y; the rework targets Y), so list it in the handoff's Deviations section with the predecessor-handoff rationale; a future reader then sees why the landed edit differs from the plan.

5. **Validations widened to `[type-check, lint, test]`.** The plan's per-task validations for these reworks are frequently narrower (e.g. `[test]` or `[build]`); widen to `[type-check, lint, test]` so the full mechanical gate runs. The rework of a shared canonical file re-touches surfaces the narrow gate misses — a `.astro`-cache ESLint glob, a type regression, a sibling test that reads a fixture the rework's predecessor migration moved. (This widening is also what surfaces the implicit-ordering-edge failure mode — see lesson `migration-deleted-fixture-implicit-ordering-edge`.)

## Everything else inherits `generator/general.md`

Surgical-edit discipline, the Edit-file read precondition, batched independent operations, the search-tool discipline, the in-scope-override for primary-deliverable-blocking latent bugs, the process-reflection requirement, the Boundaries, and the Output Format are all as `generator/general.md` prescribes. This profile is a customisation-cluster pin, not a full re-specification — read `generator/general.md` as the backbone and apply the five pins above on top of it.

## Optional companion: bespoke runtime-integration check

Canonical-file reworks of this shape are frequently gate scripts whose real acceptance signal is a live served-output/subprocess integration the unit suite cannot reach. When so, pair this profile with the evaluator's `## Bespoke runtime-integration check` step (`templates/evaluator/prompt.md`) — name the exact reproduce-command and its success signal in the generator handoff so the evaluator gates on the live run (or its Read-verify fallback) rather than the unit suite alone.
