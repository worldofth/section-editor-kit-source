# Review Fix Result — ds-8-review (Phase 8: Schema Evolution + Reference)

**Path**: inline execution (5 files, all metadata/prose edits; no source, no task creation).
**Scope authority**: `handoffs/human-decision-result-1.md` — Decision 1 REQUEST_CHANGES (fix all
Lows), Decision 2 no lesson changes, Decision 3 apply both template recommendations. Executed
exactly this scope; no re-scoping dialogue run.

## Findings Addressed

| Finding | Severity | Status | Notes |
|---------|----------|--------|-------|
| L1 (register hygiene) | Low | Fixed | Flipped the incoming `[ds-6-1 → ds-8-1]` coordination-note token in `progress/session-017.md:88` from `COORDINATION-NOTE (open):` to `COORDINATION-NOTE (closed: phase-8-review):`. Token flip only — the note's substance (prose after the token) is byte-unchanged. |
| L2 (cosmetic) | Low | Fixed | Added the "at the time of writing" qualifier to the two bare `43` counts in `reference/json-schema.mdx` (the `oneOf` of 43 variants line, and the catalogue's 43 generated fragments line), as a parenthetical `(at the time of writing)` mirroring the field-types-catalogue page's qualifier. |

## Deferred Findings

None. Decision 1 was "fix all"; both Lows were the only code findings and both are fixed.

## Lesson Changes Applied

None — Decision 2 approved the reviewer's "None" recommendation (no new lessons, no weight changes,
no deprecations/merges). No `lessons/index.yaml` edit made.

## Template Catalogue Changes Applied

Both Decision-3 recommendations applied inline:

1. **`templates/generator/general.md`** (§ "How to Work", the `cat`-does-not-satisfy-Read-precondition
   paragraph) — extended the existing note with a per-file clause: a batched Bash `cat`/`head`/`sed`
   (or multi-file `rg`) that views many files at once registers a Read for none of them, so each
   target must be opened individually with the Read tool before Edit/Write succeeds — even when its
   exact content already appeared in the batched output.
2. **`templates/review/phase-review.md`** (§ Search-Tool Discipline) — added a new bullet on coreutils
   color aliasing: an aliased `ls --color` injects ANSI escapes that make a byte-identical listing
   diff as every-line-changed, so basename-diffing / `ls`-into-comparison pipelines must use
   `command ls` / `\ls` / `ls --color=never`. Also bumped the section's "Two recurring friction
   points" lead-in to "Three".
   - **Parallel note in `templates/evaluator/prompt.md`** (§ Search-Tool Discipline): the evaluator
     template carries the parallel `grep`→`rg` aliasing note, so per the human decision ("if it has
     one") the same coreutils-color-aliasing bullet was added there too, immediately after the
     `grep`→`rg` note.

- **Composition-diagram sync**: reviewed, no change needed. All three template edits are additive
  clarifications to existing templates — no template file was added, renamed, or removed, and none
  had its purpose/applicability materially changed. `templates/composition-diagram.md` selection
  logic is unaffected, so no update was required.

## Validation

- **docs-build** — PASS. `cd docs-site && npm run build` → exit 0, 35 pages built, Pagefind index
  built over 35 HTML files. Only the two pre-existing warnings (docs→404 and the sitemap `site`
  option) — both predate this phase; no new errors. The `json-schema.mdx` edit compiled cleanly
  (`/reference/json-schema/index.html` emitted).
- **Catalogue-completeness re-check** — not re-run as a distinct step: L2 changed prose in
  `json-schema.mdx` only (no `_generated` import added/removed and no catalogue-page edit), so the
  43/43 symmetric-difference gate the review already passed is unaffected. The clean build (which
  renders the catalogue's 43 `<XOptions />` fragments) reconfirms it transitively.
- Template files are markdown-only; no type-check/lint/test surface.

## Scope Containment

Exactly the five intended files were edited by this step:
- `.context/praxis/specs/docs-site/progress/session-017.md` (L1)
- `docs-site/src/content/docs/reference/json-schema.mdx` (L2)
- `.context/praxis/templates/generator/general.md` (Template Rec 1)
- `.context/praxis/templates/review/phase-review.md` (Template Rec 2)
- `.context/praxis/templates/evaluator/prompt.md` (Template Rec 2 parallel note)

Two other working-tree modifications (`tasks/index.yaml` phase pointer → 8 / `next_task`, and
`ds-8-review/handoffs/index.yaml` registering the review + human-decision entries) plus three
untracked review artefacts (`reviews/phase-8-review.md`, `handoffs/review-result-1.md`,
`handoffs/human-decision-result-1.md`) are pre-existing pipeline-state writes from earlier steps —
not made by this review-fix. No `src/` (WordPress plugin) file, no `_generated/`, no
`astro.config.mjs`, no `select.mdx` / `premium-badge-demo.mdx`, no lesson index touched.

## Status Writer Note

Per the ds-8-review pipeline, a `documentation` step runs after this review-fix and is the single
status writer — it records the `type: review-fix` progress session and updates task status. This
step therefore did not author a progress session or edit any index status field. No git add/commit
run (orchestrator owns git).

## Recommendation

Remediation was trivial (two Low prose/token flips + three additive template notes). A full
re-review is not warranted; the documentation step can close out Phase 8 and advance to `ds-9-1`.
The clean docs build is sufficient re-verification of the only content change.
