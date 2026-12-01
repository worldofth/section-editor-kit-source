# Horizontal Synthesis — comments

**Category:** comments  
**Audit run:** 2026-06-12-1  
**Areas in scope (cross_cutting: true):** lib-migrations, php-free-plugin  
**Areas with at least one verified finding:** 2 of 2  
**Areas with zero verified findings:** 0

---

## 2. Cross-area patterns

### Artefact-to-reality drift: comments describe conditions that no longer hold

Both areas contain comments that were accurate at the time of authoring but now misrepresent the current state of the code. In lib-migrations, finding `lib-migrations-comments-1` (verifier-comments.md, low severity) shows the JSDoc for `migrateFieldsLevel` claiming "returns a new values/lostValues pair" when the function returns original input references under the no-migration path — a contract claim that overstates the guarantee. In php-free-plugin, findings `php-free-plugin-comments-1` and `php-free-plugin-comments-2` (verifier-comments.md, both medium severity) show docblocks that have drifted further and more consequentially: `renderEnvelope()` is framed as an "old approach" that was superseded while still being actively called at line 418, and the `wce_extension_registry()` comment names free-plugin consumers (REST controllers, asset loaders) that rg confirms never exist. The correlated characteristic across both areas is authoring tied to a spec cycle or design decision that was later partially revised — the comment reflects the decision as it stood, not the code as it is. In lib-migrations the drift is lower-stakes (no production impact identified); in php-free-plugin the drift reaches medium severity because the comments could drive maintainers to delete live code or search for consumers in the wrong location.

### Opaque rationale labels surviving past their originating spec context

Both areas contain inline comments that reference design decisions or phases intelligible only to readers with access to the originating spec context. In lib-migrations, finding `lib-migrations-comments-2` (verifier-comments.md, low severity) identifies "Phase 3" and "Option B" labels in `migrateSections.ts:12` — bare identifiers whose meaning is not defined or cross-referenced locally. In php-free-plugin, finding `php-free-plugin-comments-4` (verifier-comments.md, low severity) flags `// Read form fields` in `ConfigFormHandler.php` as breaking the Step 1/Step 2/Step 3 numbered-steps convention the surrounding blocks follow. Both are low severity and neither causes a runtime risk, but both arise from the same structural condition: comment authoring that assumed forward-traceability to a spec or design artefact that is not co-located with the code. The correlated characteristic is the multi-phase spec history common to both areas — lib-migrations underwent multiple ifm spec cycles; php-free-plugin underwent multiple spec-driven extension rounds — making phase-tagged or convention-violating comment remnants a predictable by-product of iterative development without a comment-hygiene gate.

---

## 3. Distribution summary

The comments category is diffuse rather than concentrated: both in-scope areas have verified findings, and neither area is clean. php-free-plugin carries four verified findings (2 medium, 2 low) making it the heavier area by count and by severity; lib-migrations carries two verified findings (both low). The severity asymmetry is meaningful: php-free-plugin's medium-severity findings involve comments that could actively mislead maintainers about code liveness (`renderEnvelope()`) and consumer identity (`wce_extension_registry()`), whereas lib-migrations' findings are both low-severity with no identified production impact. Despite the difference in severity, both areas exhibit the same two structural failure modes — artefact-to-reality drift and opaque rationale labels — which suggests the pattern is a shared codebase characteristic rather than a per-area isolated issue. No zero-finding areas exist in this horizontal pass; the category produced verified findings everywhere it was applied.

---

## 4. Signal for the overview

The comments category shows a systemic artefact-to-reality drift pattern spanning both cross-cutting areas (lib-migrations and php-free-plugin), concentrated at medium severity in php-free-plugin. The two medium-severity findings in php-free-plugin (`php-free-plugin-comments-1`, `php-free-plugin-comments-2`) are the primary concern: both describe live code as retired or name non-existent consumers, creating a meaningful correctness risk for future maintainers and code-archaeology sessions. The overall comments signal is moderate rather than urgent — no critical or high-severity findings exist in this category across either area — but the recurrence of the same drift mechanism in both areas (spec-cycle-accurate comments that were not updated when the code evolved) indicates a structural gap in comment-maintenance discipline that will predictably produce further drift as the codebase continues to evolve.
