# Review Fix Result — ds-3-review: Phase 3 (field-types reference generator)

Inline execution path. Scope was pre-decided by the human-decision gate (see
`handoffs/human-decision-result.md`): Decision 1 (Code) REQUEST_CHANGES → fix all (L1 + L2);
Decision 2 (Lessons) APPROVE → no lesson-index edits; Decision 3 (Templates) APPROVE ALL → apply
all four Section 3 recommendations + name the Phase-2b include-render pattern. Executed exactly
that; no re-scoping dialogue run.

## Findings Addressed (Decision 1 — Code)

| Finding | Severity | Status | Notes |
|---------|----------|--------|-------|
| L1: base-property set derived by frequency heuristic, not pinned to the explicit named contract | Low | Fixed | Added a test pinning `deriveBaseProperties(liveSchema)` to exactly the 8-name set |
| L2: two intentionally-unlinked demo pages are an unowned consistency-sweep debt for ds-9-1 | Low | Fixed (carried forward, tracked) | Recorded explicit, greppable carry-forward in ds-9-1's scope location; pages NOT touched |

### L1 — pin the frequency-derived base set

- **File**: `docs-site/src/lib/field-reference/generate.test.ts`.
- Added a new test inside the existing `describe('computeFragments — real committed schema', …)`
  block (where the live schema is already parsed): asserts
  `[...deriveBaseProperties(schema)].sort()` deep-equals the explicit expected set
  `{adornment, description, handle, label, showWhen, triggersPreviewRefresh, type, validation}`
  (compared as sorted arrays, so the assertion catches **both** a missing base prop and an extra
  one — i.e. any frequency-profile shift from an upstream schema change fails loudly here).
- The existing 16 tests were **not weakened or altered** — this is purely additive (16 → 17).

### L2 — make the unlinked-demo-page debt explicit and tracked for ds-9-1

- ds-9-1 has **no task folder yet** (its `folder:` in `tasks/index.yaml` is empty), so per the
  finding + the human decision I recorded the carry-forward in the spec's tracked scope location for
  ds-9-1: **`.context/praxis/specs/docs-site/project-plan.md` § "Phase 9" → task ds-9-1** (the prose
  that describes ds-9-1's badging/consistency-sweep scope, which the ds-9-1 task-creation step will
  read).
- Added a **"Carry-forward debt — intentionally-unlinked demo pages (ds-3-review finding L2)"** block
  naming BOTH pages by live path —
  `docs-site/src/content/docs/reference/field-types/select.mdx` (ds-3-2 include-mechanism proof) and
  `docs-site/src/content/docs/premium-badge-demo.mdx` (ds-2-2 Premium tier-label demo) — and stating
  the **promote / relocate / delete** decision owed for each at ds-9-1, with an instruction not to
  leave either unlinked-and-undecided past Phase 9 and to re-confirm the live paths at sweep time.
- The two pages were **deliberately NOT deleted or relocated** — that would destroy the mechanism
  proof + demo, and the disposition decision is genuinely ds-9-1's per the finding. Both live paths
  verified present on disk.

## Template Catalogue Changes Applied (Decision 3 — all four + Phase-2b naming)

1. **Rec 1 (med) — `templates/generator/general.md` § schema-extraction.** Added a paragraph after
   the "Citing schema entries by marker" guidance: `jq -r '….const'` renders a missing/JSON-`null`
   const as the literal string `null`, and bare-`$ref` `oneOf` arms have no inline `type.const`;
   must resolve the `$ref` (into `definitions`/`$defs`) before reading `type.const`, and enumerate
   arms with a ref-vs-const view (`{ref, const}` / `to_entries`) rather than trusting a `jq -r`
   const dump as a complete inventory. Cites ds-3-1's phantom-`null` static-context artefact.
2. **Rec 2 (med) — `templates/evaluator/generative-artefact-pipeline-verification.md` § T0.** Added
   an "Untracked-committed-artefact checksum ergonomics" block: on iteration 1 the tree is untracked
   so `git diff | sha1sum` doesn't cover it; compute tree checksums from a FIXED cwd/path basis or
   content-only via `find … | sort | xargs cat | sha256sum` (because `sha256sum` embeds the filename
   in the digest), and prefer `find -printf '%f\n'` over aliased/colourised `ls` for `comm` sets
   (ANSI escapes → false set diffs). Cites ds-3-1 evaluator's two lost cycles.
3. **Rec 3 (low) — `templates/generator/general.md` § authoring MDX/content deliverables.** Added a
   new "Authoring MDX / content deliverables" paragraph (immediately before the Mermaid self-check
   section): never document JSX-comment syntax inside a same-syntax `{/* … */}` block (the embedded
   `*/` closes the outer comment early → `mdx-jsx:unexpected-character` build break); author it as
   visible prose + a fenced code sample. Generalised to any self-quoting close-delimiter (CDATA
   `]]>`, HTML `-->`). Cites ds-3-2's build break.
4. **Rec 4 (med) — `.context/praxis/config/commands.json`.** Registered a new `docs-type-check`
   validation token = `cd docs-site && npm run type-check` (alongside the existing `docs-build` /
   `docs-test` tokens). JSON re-validated; the token resolves correctly.
   - **Plus — Phase-2b include-render pattern named as a reusable evaluator gate.** Added a standalone
     **"Include-render verification (Phase-2b gate — the standard gate for artefact-inclusion
     spikes)"** section to `templates/evaluator/generative-artefact-pipeline-verification.md` (after
     T5): read the *built* HTML (not source), prove both hand prose AND the generated fragment
     render, prove the fragment is component-**included** not pasted inline, and prove the do-not-edit
     provenance comment is absent from the render; composable onto a `docs-build`-only base without
     the full Phase T. Cites ds-3-2.

### Composition-diagram sync

`templates/composition-diagram.md` **was updated** (required because the overlay's applicability
changed materially — it now also covers artefact-inclusion spikes and carries the untracked-tree
checksum ergonomics). Updates to the `evaluator/generative-artefact-pipeline-verification.md`
subsection: extended the "What it contains" summary with the T0 untracked-tree checksum note and the
standalone include-render ("Phase 2b") gate; added an "Artefact-inclusion spikes" bullet to "Suited
for"; added a ds-3-1/ds-3-2 example. No template files were created, renamed, or removed, so no
Template Reference list entries changed. The `generator/general.md` subsection needed no change — the
Rec 1/Rec 3 additions are additive guidance within its existing broad-default scope, not a change to
what kinds of task it suits.

## Lesson Changes Applied (Decision 2)

None. Per the human decision (APPROVE, no new lessons / no weight changes), `lessons/index.yaml` was
**not touched**.

## Validation

Re-ran the full docs-site gate set from `config/commands.json` after all edits (the fix touched
`generate.test.ts`, so `npm test` was re-run rather than assuming prior green held):

| Gate | Command | Result |
|------|---------|--------|
| Type-check | `cd docs-site && npm run type-check` (`astro check`) | **PASS** — 0 errors, 0 warnings, 0 hints (11 files) |
| Test | `cd docs-site && npm test` (`vitest run`) | **PASS** — 17/17 across 2 files (was 16; +1 new L1 test) |
| Build | `cd docs-site && npm run build` | **PASS** — exit 0, 35 pages, `emitted 43 field-type fragment(s)`; the `[WARN] [@astrojs/sitemap] … requires the site` line is expected, not a failure |

`docs-type-check` token confirmed to resolve to `cd docs-site && npm run type-check`; `commands.json`
re-validated as well-formed JSON. No changes to runtime `src/` under the plugin, no closure/PHP/
Playwright gate set is in scope for this docs-only phase.

## Files Touched

- `docs-site/src/lib/field-reference/generate.test.ts` (L1 — +1 test, additive)
- `.context/praxis/specs/docs-site/project-plan.md` (L2 — ds-9-1 carry-forward note)
- `.context/praxis/config/commands.json` (Rec 4 — `docs-type-check` token)
- `.context/praxis/templates/generator/general.md` (Rec 1 + Rec 3)
- `.context/praxis/templates/evaluator/generative-artefact-pipeline-verification.md` (Rec 2 + Phase-2b gate)
- `.context/praxis/templates/composition-diagram.md` (catalogue sync for the overlay)

No `_generated` fragment was hand-edited; the generator was not changed, so no regeneration /
idempotence re-confirmation was required (the L1 fix is test-only).

## Recommendation

Re-review to verify the remediation (both Low findings fixed; all four template recommendations +
the Phase-2b pattern naming applied; three docs-site gates green). Phase 3 did not block; the
documentation step is the canonical writer of this review task's `type: review-fix` progress session
and the sole updater of task status / progress index — I did not write a progress session (per the
prompt's pipeline note).
