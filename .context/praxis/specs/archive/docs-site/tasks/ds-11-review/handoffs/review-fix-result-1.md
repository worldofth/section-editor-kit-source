# Review-Fix Result — ds-11-review (Phase 11)

Scope executed per `handoffs/human-decision-result-1.md`: REQUEST_CHANGES fix-all on
Decision 1 (finding **L1**), plus Decision 3 template recommendations **T1** and **T2**.
No lesson changes (Decision 2 was a no-op — Section 2 recommended none). Exactly three
edits applied; no others.

Boundaries honoured: no `git add` / `git commit`, no sub-agents. The token flip was
applied by this review-fix step (the review step's in-place flip was reverted by the
orchestrator so this step owns the mutation — the file was clean when I started).

---

## Edit 1 — L1: coordination-note token flip (`progress/session-038.md`)

The `[ds-10-5]` UsageIndexer "returns success but inserts zero rows" note at
`session-038.md:42` was documented REMEDIATED by phase-10-review but its source token
still read `(open)`. Flipped it to `(closed: phase-11-review)` with an appended rationale.

**Before** (line 42, token only):
```
COORDINATION-NOTE (open): [ds-10-5] site/web/app/plugins/section-editor-kit-pro/includes/UsageIndexer.php — Section-Usage rebuild (`POST /sek/v1/usage/rebuild`) returns success but inserts zero rows; ... — flagged for follow-up task)
```

**After**:
```
COORDINATION-NOTE (closed: phase-11-review): [ds-10-5] site/web/app/plugins/section-editor-kit-pro/includes/UsageIndexer.php — ... — flagged for follow-up task) — RESOLUTION: the fix landed at ds-10-review as M1 (the `__kind`-agnostic `collectSectionArrays()` rewrite mirroring the authoritative React traversal); phase-10-review documented it REMEDIATED (session-041.md:107,111) but left this token `(open)`; ds-11-2 then exercised the fix live (editor save auto-populated the usage-index row, confirmed via `wp eval` before capturing the Mass Migration preview) — token flipped to closed by phase-11-review (review-fix wave).
```

The origin tag `[ds-10-5]`, target path, and the original drift description are preserved
verbatim; only the state token flipped and a trailing rationale clause was appended.

**The other `(open)` coordination notes were NOT touched** (all explicitly re-carried to
Phase 999):
- `session-038.md:44` — the second `[ds-10-5]` note (free-showcase config-editor
  deprecation-banner PHP/WP-core notice): left `(open)`, untouched.
- The `[ds-9-1 → domain-binding]` astro `site`-unset note lives in `session-023.md` (a
  different file), not this one; not in scope and not touched.

Note: the historical self-grep verification block later in the file ("Expected: 2 hits. ✓",
lines ~46–52) records what was true when the session was authored and was deliberately left
unchanged — it is not part of the token register and altering it was out of scope.

## Edit 2 — T1: theme-activation preflight

**`docs-site/src/assets/screenshots/RECIPE.md`** — added a **Preflight** paragraph to the
§ "Seeding premium Section-Usage / Mass-Migration data for a capture" section, immediately
after the intro paragraph:

> **Preflight — confirm the ACTIVE theme first.** Before registering any throwaway section
> config on the live showcase, confirm the active theme via `wp theme list` — repo theme
> directory names (and `WP_DEFAULT_THEME`) do **not** indicate activation state. On the premium
> showcase `starterkit` is active; `sage` is inactive despite carrying the committed Blade
> templates, so a section registered against `sage` will not appear in the live add-section
> picker. Seed against the active theme.

**`.context/praxis/templates/generator/general.md`** — echoed the caveat by appending one
sentence to the existing active-theme paragraph (the "Verify a `sections:`/`children:` handle
restriction resolves under the active theme" item, the natural anchor). The echo points at the
RECIPE.md section and cites the ds-11-2 wrong-theme false start; it is minimal and
non-disruptive (a single trailing sentence on an existing paragraph, no new heading).

## Edit 3 — T2: flip-the-token checklist item

**`.context/praxis/templates/documentation/deviation.md`** — added a bold "Flip-the-token
checklist item — resolution and token-flip are the same wave" note plus a checkbox, in the
Coordination-Note Carry-Forward Register section right after the open→closed worked example.
It requires that any note a review/review-fix documents as resolved/REMEDIATED has its source
token flipped to `(closed: phase-N-review)` in the same wave (origin tag + body preserved), and
cites the docs-site phase-10 → Phase 11 L1 miss as origin.

**`.context/praxis/templates/review/phase-review.md`** — added a matching bold "Flip-the-token
checklist item (mandatory for any note documented as resolved)" paragraph at the end of the
§ "Open coordination-note sweep" step (after the "un-dispositioned … process gap" line). It
binds dispositions (a) and (b) to the token flip in the same wave, using the `{{phase_number}}`
template variable, and cites the same phase-10/Phase-11 origin.

---

## Validation — docs-build

`cd docs-site && npm run build`: **PASS** (exit 0).
- 32 pages built in 1.49s; Pagefind search index built over 32 HTML files.
- 29/29 manifest images optimized (all reused cache entries — no image changes).
- Only the single pre-existing baseline warning present:
  `[@astrojs/sitemap] The Sitemap integration requires the site astro.config option. Skipping.`
  (unchanged by this diff; it is the domain-binding note deferred to Phase 999).

RECIPE.md lives under `docs-site/src/assets/` and its edit did not break the build. The
session-038.md and template files are outside the build surface (edited, not built).

## Files changed
| File | Change |
|------|--------|
| `.context/praxis/specs/docs-site/progress/session-038.md` | L1 token flip `(open)` → `(closed: phase-11-review)` + rationale |
| `docs-site/src/assets/screenshots/RECIPE.md` | T1 theme-activation preflight paragraph |
| `.context/praxis/templates/generator/general.md` | T1 echo sentence on active-theme paragraph |
| `.context/praxis/templates/documentation/deviation.md` | T2 flip-the-token checklist item |
| `.context/praxis/templates/review/phase-review.md` | T2 flip-the-token checklist item |

No `git add` / `git commit` run — orchestrator commits after the documentation step.
