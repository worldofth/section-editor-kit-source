# Shared-helper vs inline decision rationale for cross-callsite descents

**What we learned**: When the same recursive descent shape needs to run at N≥3 callsites within a single side (TS or PHP), factor it once into a shared helper rather than inlining it per callsite. Conversely, for N=2 callsites the cost of factoring is borderline and the decision should be reviewed against the inline-twice cost (a duplicated walker is a maintenance liability only if the descent shape is non-trivial; for a trivial 5-line descent, inline-twice is acceptable). The shape of the decision is: "N×same gap → factor once" beats "N×inline copies" once N reaches 3, but is borderline at N=2. Codify the rationale inline at the helper module (one or two sentences naming the N callsites it serves) so the next maintainer doesn't have to re-derive the decision when adding the N+1th callsite.

**Origin story**: Phase 7.5 of inactive-fields-and-migrations introduced `WCEPro\Migrations\SectionDescent` (PHP) to serve all three section-scope mass-migration handlers (`handleMigrationsPreview`, `handleMigrationsApply`, `handleMigrationsApplyAll`). The ifm-7.5-2 generator made the Option A (shared helper class) vs Option B (inline per-handler descent) decision cleanly at iter-1 with explicit rationale tied to the architectural anchor lesson (`section-callsites-must-mirror-reconciliations-recursive-descent`, weight 5): "3 symmetric callsites × same gap; lesson explicitly prefers 'factor once' to eliminate the drift surface that comes from three near-identical inlined walkers." The decision shipped clean; the three handlers are exact mirrors that pass through the same `collectSectionInstances` + `writeSectionInstanceAtPath` API surface.

The TS side (`migrateFieldsLevel` in `src/lib/migrations/migrateSections.ts`) has just one callsite (the wired-in call from `src/main.tsx` after the top-level `migrateAfterReconcile`), so the TS walker did NOT get factored into a class-scoped helper — it's a module-level function with two private subroutines. The N=1 case clearly does not warrant the factoring.

The pattern generalises: when a future spec introduces a third section-scoped feature (e.g., validation walker, indexing walker, audit walker), the decision should be:
- N=1 callsite: module-level function, no class extraction.
- N=2 callsites: review against descent complexity. For trivial (≤ ~10 line) descents, inline twice is fine and the maintenance liability is low. For non-trivial descents (multi-level recursion, multi-discriminator branching, shared state), factor early.
- N≥3 callsites: factor once into a shared helper. The rationale comment on the helper should name the N callsites it serves so future N+1 additions audit cleanly.

The lesson is partially redundant with the architectural anchor's "factor once" prose but earns its own entry because the *decision-rationale shape* (when N=2 is borderline; when N=3 tips toward factoring; when to inline-twice vs factor-once) is a reusable framework the architectural anchor doesn't enumerate. It is a sub-lesson of `section-callsites-must-mirror-reconciliations-recursive-descent` (weight 5), not a replacement.

**When it applies**:
- A new feature requires walking the section tree in N callsites on one side (TS or PHP).
- A refactor consolidates inlined walkers across multiple callsites.
- A successor task adds the N+1th callsite to an existing module-level walker and the maintainer is weighing whether to extract.
- Cross-callsite descents whose descent shape is non-trivial (multi-level recursion or multi-discriminator branching), regardless of N.

**Counter-examples**:
- Single-callsite walks (`migrateFieldsLevel`'s TS side) — no factoring decision needed.
- Trivial descents (≤ ~10 lines, single level) at N=2 — inline-twice is acceptable; the maintenance liability is low and the factoring overhead (separate file, public API design, test surface) outweighs the deduplication benefit.
- Walks that share descent shape but differ on the operation applied at each visited node — the shared part is the walker, the differing part is the per-node callback. Use a higher-order function (TS) or strategy injection (PHP) at the helper boundary rather than copy-pasting the descent with different inline bodies.

**Validation**: One concrete application (Phase 7.5 of inactive-fields-and-migrations — ifm-7.5-2's PHP `SectionDescent` class factored once for three handlers). Weight 3 (established) — the pattern is well-established as a generic architectural principle but earns explicit codification here for the specific N×N tradeoff framework. The reasoning is already inline in ifm-7.5-2's generator-result handoff and in the architectural anchor lesson's "factor once" prose; this lesson promotes the decision-rationale framework so future cross-callsite descent introductions can cite it by name.
