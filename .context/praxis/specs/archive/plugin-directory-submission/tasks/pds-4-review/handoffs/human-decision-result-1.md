# Human Decision Result: pds-4-review (Phase 4: readme + directory assets)

review_report: .context/praxis/specs/plugin-directory-submission/reviews/phase-4-review.md
routing: review-fix

## Decision 1: Code Findings

decision: REQUEST_CHANGES
scope: fix all (H1, M1, M2, L1, L2, L3, L4)

Maker's words (verbatim): "code fix all" / "1. Section Padding" / "2. sure", then on clarification "1 yes" / "2 yes".

M2 maker choices:
- (b) The `block-padding` field type's user-facing label becomes **"Section Padding"** (the `block-padding` handle is unchanged).
- (d) Resolve the "Inactive Fields" badge by **adding a Description field to the section config editor** (`AdminPages.php` section config field list), so a valid top-level `description:` key is editable and no longer treated as orphaned. The starter YAMLs keep their `description:`.
- (a) and (c) per the reviewer's fix: the config editor's add-field button gets its own label (e.g. "Add a field"); the Migrations description is reworded without an em dash.
- Then retake `wporg-assets/screenshot-4.png` and present it to the maker.

Sign-off points (the maker accepted the reviewer's read on all):
- Tags: approve as they are (`sections, page editor, live preview, yaml, classic themes`).
- Contributors: keep `tomhopkins`; `[pds-4-2 → pds-6-2]` remains the confirmation route.
- DoS FAQ: accept the free readme as it is; no extra note.
- WordPress version: proceed to Phase 5 on 7.1.2 (Phase 5 re-checks currency before Plugin Check).
- Alternative icon files: **delete** `wporg-assets/source/icon-alternative.svg` and `icon-alternative-256.png` (review-fix item, with the `wporg-assets/README.md` edit).
- Visual-approval gate shape: record it as a catalogue note (Section 3 Rec 4, approved under Decision 3).

## Decision 2: Lessons

Maker's words (verbatim): "approve lessons and templates"

- New `wp-test-library-follows-core-pin` (platform, weight 2): Approve
- Sharpen `trace-docs-claims-per-execution-path` (weight 3 → 4, three facets): Approve
- Sharpen `capture-evidence-verified-not-re-run-for-asset-gates` (weight 2 → 3): Approve

## Decision 3: Template Catalogue

- Rec 1 (high; evaluator/prompt.md + product-docs-content.md data-flow clause): Approve
- Rec 2 (medium; product-docs-content.md wp.org readme adaptation): Approve
- Rec 3 (medium; node-build-script.md committed-artefact + --check variant): Approve
- Rec 4 (medium; composition-diagram.md maker visual-approval gate note): Approve
- Rec 5 (medium; zsh gate-loop hazard in evaluator/prompt.md + generator/general.md): Approve
- Rec 6 (low; documentation/deviation.md read-in-ranges + section map): Approve
- Rec 7 (low; work-next route inserted-sibling-task paragraph): Approve
- Rec 8 (low; documentation/deviation.md coordination-note owner must be a task): Approve
