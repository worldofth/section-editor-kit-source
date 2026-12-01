# Review-Fix Result Handoff: dvr-2-review (Phase 2 — L1 fix-all + Decision 3)

## Scope honoured (from human-decision-result-1.md)

- **Decision 1: REQUEST_CHANGES — fix all.** Remove every U+2014 em dash from the 8 enumerated
  files outside the content/generated/field-reference scopes. **Applied.**
- **Decision 3: Approve — Recommendation 1.** Add the absence-asserting-literal authoring
  convention to `generator/general.md`. **Applied.**
- **Decision 2: Approve (None).** No lesson/weight action taken (correct).

No human re-ask; the recorded scope was applied exactly.

## What was applied

### L1 — em-dash removal across the 8 unowned files (construction-aware)

All 8 files driven to `rg -c '—'` = 0. Replacements were punctuation-only, construction-aware
per the sba-7-1 pass (colon for elaboration/list/definition, comma for aside/appositive/contrast,
period only where two independent clauses met). No sentence restructuring; no rendered-page or
data-value semantics changed (the `description:` fields in `manifest.yaml` and the `RECIPE.md`
prose changed glyph→punctuation only, preserving meaning). YAML re-parses to the same 29 records.

| File | Em dashes fixed | Notes |
|---|---|---|
| `docs-site/src/assets/screenshots/manifest.yaml` | 34 | `#` comments + `description:` data fields; YAML valid, 29 records preserved |
| `docs-site/src/assets/screenshots/RECIPE.md` | 29 | prose |
| `docs-site/src/components/Premium.astro` | 2 | doc comment |
| `docs-site/src/components/PremiumAside.astro` | 1 | doc comment |
| `docs-site/src/lib/lightbox/integration.mjs` | 5 | doc comment |
| `docs-site/src/lib/lightbox/lightbox.client.js` | 4 | doc comment |
| `docs-site/src/styles/skin.css` | 5 | CSS comment |
| `docs-site/src/styles/lightbox.css` | 3 | CSS comment |

`git diff --stat`: 8 docs-site files touched (RECIPE.md 58±, manifest.yaml 68±, rest small).

### Decision 3 — template convention added

Added one bold-lead paragraph to `.context/praxis/templates/generator/general.md` (line 46),
inside the surgical-edit / locate-by-marker guidance block, immediately after the
"Static-context line numbers are approximate" paragraph:

> **Absence-asserting literals use the Unicode escape, never the glyph.** … author that
> character as its Unicode escape (`—`), never the literal glyph … Reference: `dvr-2-1`'s
> first-draft lock assertion embedded a literal U+2014, breaking its own Step 4 sweep and
> costing three failed Edit calls.

Per the Decision 3 convention itself, the escape is authored as the literal 6-char text
`—`, not the glyph. Note: the first Edit attempt for this line reproduced the very trap the
convention warns about — the intended escape was typed as a literal U+2014 glyph — and was
corrected by a codepoint-targeted Python replacement of `` `<glyph>` `` → `` `—` ``.
(`general.md` lives under `.context/`, outside the `docs-site/` sweep, so its own prose em dashes
are out of scope and untouched.)

### L1 coordination note — CLOSED

The live emitted `COORDINATION-NOTE (open)` token existed in two review-produced files. Both
flipped to `(closed: dvr-2-review)` with a resolution annotation:

- `.context/praxis/specs/docs-voice-remediation/reviews/phase-2-review.md:330`
- `.context/praxis/specs/docs-voice-remediation/tasks/dvr-2-review/handoffs/review-result-1.md:51`

The occurrence in `tasks/dvr-2-review/review/prompt.md:57` is the review-prompt instruction/example
text (not a live emitted note) and was left as-is, matching the dvr-1 precedent (session-003.md:
instruction text is not flipped).

The note's tracked subject — the em dashes in the 8 files "outside content/generated/field-reference
scopes" — is now fully clean, so the note is genuinely resolved.

## Re-run gates + conformance evidence

| Gate / check | Result |
|---|---|
| `docs-build` (`cd docs-site && npm run build`) | **exit 0** — 32 pages built, 29 screenshot records processed, Pagefind index built |
| `docs-test` (`cd docs-site && npm test`) | **exit 0** — 2 files, 19/19 passed |
| 8 enumerated files, `rg -c '—' <file>` | **0** for every file |
| Non-content residual (`rg -l '—' docs-site/ \| rg -v src/content/docs`) | **0 files** |
| `manifest.yaml` YAML parse | valid, **29 records** (unchanged) |

## IMPORTANT — whole-tree `rg -c '—' docs-site/` is NOT 0 (Phase-3-owned residual)

The human's exit condition also stated "`rg -c '—' docs-site/` returns 0 (whole tree)". **That
literal whole-tree zero is not reached, and cannot be reached by this step**, because the human
decision (inheriting the review's L1 framing) rested on the premise that content is "already-clean".
It is not:

- **Whole-tree `rg -q '—' docs-site/` → exit 0 (matches remain).**
- The **entire** residual is `docs-site/src/content/docs/**/*.mdx`: **409 matches across 31 files.**
- Non-content residual is **0** — every file the human enumerated, and every unowned surface, is clean.

These content/docs em dashes are the deliverable of **Phase 3 "Content voice remediation"**
(`tasks/index.yaml` → `phases[3]`, spec `current_phase: 2`, Phase 3 status pending). They were
never part of the L1 coordination note (which was explicitly scoped "outside
content/generated/field-reference scopes"), and they are **owned**, not unowned. Editing them here
was deliberately **not** done because it would (a) change rendered documentation prose, violating
the human's "no rendered-page or data-value semantics may change" constraint, (b) pre-empt an entire
future phase's work without its review, and (c) exceed the 8-file scope the human enumerated.

**Recommendation for the orchestrator / documentation step:** treat the fix-all exit condition as
satisfied for the surface the human actually enumerated (the 8 unowned files → 0, L1 note closed,
docs-build green). The whole-tree `rg -c '—' docs-site/` = 0 acceptance criterion remains open by
design and will be met when **Phase 3** completes; it is already owned there, so no new
coordination note is needed. `dvr-review-full` should confirm whole-tree zero only after Phase 3,
not against this phase.

## Boundaries respected

- No task-status edit and no progress-session write (documentation step owns those).
- No git/commit; no sub-agents spawned.
- Schema-generation invariant untouched: no file under `field-reference/_generated/` was edited;
  no generator source or test changed (this fix was entirely outside the field-reference subsystem).
