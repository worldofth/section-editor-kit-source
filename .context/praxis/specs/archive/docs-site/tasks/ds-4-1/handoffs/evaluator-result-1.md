# Evaluator Result: ds-4-1

# Mechanical Results
status:
  typecheck: not-applicable
  lint: not-applicable
  test: not-applicable
  build: not-applicable
  browser: not-applicable
  overall: failed

# Qualitative Feedback
feedback:
  - issue: >-
      The field-UX capture family's required "topped up per type" convention is not
      actually documented in RECIPE.md — only a one-line comment inside manifest.yaml
      (`# Field UX — representative set (topped up per-type by ds-6-1/ds-8-1; see
      RECIPE.md)`) forward-references RECIPE.md for the explanation, but RECIPE.md
      contains no such note. `rg -in "field-ux|field ux|per-type|per type"
      docs-site/src/assets/screenshots/RECIPE.md` returns only one incidental hit (the
      wysiwyg-scoping example at line 83) — nothing explaining that the 3-entry
      representative set is intentionally partial and gets topped up as later
      reference pages need per-type shots.
    why: >-
      The task prompt's Phase S draft-set-coverage check states the field-UX family
      "is satisfied by a small representative set PLUS a recipe note that per-type
      shots are topped up as reference pages need them." Both elements are required;
      only the first is present. As written, a reader of RECIPE.md (the canonical,
      standalone reproducibility doc) has no way to learn that `field-ux-post-object`
      / `field-ux-wysiwyg` / `field-ux-select` are a deliberate subset rather than the
      complete field-UX capture set, and the manifest.yaml comment's "see RECIPE.md"
      pointer is a dangling cross-reference to content that was never written.
    suggestion: >-
      Add a short paragraph to RECIPE.md (e.g. under a new "Field UX representative
      set" heading, or folded into the existing "Manifest schema" section) stating:
      this draft ships one representative shot per rich-field category (relational,
      rich-text, closed-choice), not all ~43 field types; ds-6-1/ds-8-1 (or any later
      reference-page task) should add a manifest record for a field type's own page
      the first time that page needs a dedicated shot, following the "To add a new
      record" convention already documented. Then the manifest.yaml comment's
      "see RECIPE.md" pointer will resolve to real content.
    files:
      - docs-site/src/assets/screenshots/manifest.yaml
      - docs-site/src/assets/screenshots/RECIPE.md

# Verdict
verdict: iterate
next_step: generator
iteration: 1
