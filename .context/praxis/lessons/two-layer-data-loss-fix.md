# Two-Layer Fixes for Data-Loss Bugs

**What we learned**: Data-loss bugs typically have two layers — a deep root-cause layer (where the loss originates, e.g. server-side synthesis emitting an empty array) and a shallow safety-net layer (a reconciliation or transport layer that should defensively preserve loaded data). Both should be fixed together, with regression tests at BOTH layers, so neither layer alone has to bear the entire correctness burden.

**Origin story**: pa-8.5-2 (premium-architecture-and-section-tools, Phase 8.5 course-correction) hit a silent save round-trip data-loss bug for Global Sections. Investigation showed two co-conspirators:
- Deep root-cause (PHP): `renderGlobalSectionsEditPage` was emitting `$syntheticSectionsValue = []` for unresolvable section handles, which propagated through the wire to React as an empty `sections` value.
- Shallow safety-net (TypeScript): `sectionsDataLayer.ts`'s `field.type === 'sections'` reconciliation branch was discarding `currentValue` when `resolvedSections.length === 0`, instead of preserving the loaded array the way the `field.type === 'children'` branch already did.

The fix landed both layers together: the PHP code fell back to a `'sections'` named-list reference and populated `$fieldTypesSections` with all theme sections when the synthetic config was null but a section_handle existed; the TypeScript code now writes `Array.isArray(currentValue) ? currentValue : []` in the empty-resolved-sections branch. Regression coverage: 4 Vitest tests at the safety-net layer (round-trip preservation), 2 PHPUnit tests at the root-cause layer (synthesis-fallback + named-list reference). Each test is independently meaningful — neither side's tests cover the other side's layer.

**When it applies**:
- Save round-trip data-loss bugs in any system where data flows through multiple layers (server → wire → client → store → wire → server). This includes WP Component Editor's CMS-mode save path, the config-editor save path, and any future REST-driven save flow.
- Bugs where one layer's failure mode should already have been caught by another layer's invariant (e.g., reconciliation should preserve loaded data even if the server sends garbage). If both layers are misbehaving, fix both.
- Multi-process pipelines where the failure manifests far from the cause (a silent-discard in React but the empty array originated three function calls back in PHP).

**Counter-examples**:
- Truly local bugs whose root cause is also their only manifestation site (e.g., a single-file logic error in a leaf utility) do not benefit from a two-layer fix — there is only one layer.
- When the shallow safety-net layer's "fix" would mask an architectural error elsewhere (e.g., silently coercing nulls to defaults to hide a real validation gap), prefer fixing only the root cause and letting the architectural error surface loudly.
- When the two layers are owned by different teams / different repos and changing both at once would create coordination overhead that exceeds the defence-in-depth benefit, fix the root cause first and document the safety-net gap as carry-forward.

**Validation**: Demonstrated once (pa-8.5-2). Coordinates with `data-layer-context-flow` (weight 4): that lesson establishes "context must flow through the data layer at every entry point — only browser tests catch silent data loss"; this lesson adds the structural recipe ("when the bug IS data-loss, fix both the safety-net and the root-cause"). The two are complementary — `data-layer-context-flow` is the detection discipline, `two-layer-data-loss-fix` is the remediation discipline.
