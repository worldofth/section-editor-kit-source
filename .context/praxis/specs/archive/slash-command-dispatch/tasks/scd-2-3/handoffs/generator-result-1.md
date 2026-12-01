# Generator Result — scd-2-3 (iter-1)

## What was implemented

Two parallel targeted edits rewrote the opening paragraph (line 3) of each framework `routes.md` file. In `.frameworks/praxis/routes.md`, the sentence "Read it when the user has signalled that praxis is the active framework — typically after `.frameworks/README.md` has pointed here. Reading this file surfaces the available routes and their purposes;" was replaced with "The `/praxis <route>` dispatch skill reads it when invoked with no argument, or on an unknown-route invocation, to present the route catalogue." The parallel edit to `.frameworks/discovery/routes.md` applied the mechanically-derived substitution: "The `/discovery <route>` dispatch skill reads it when invoked with no argument, or on an unknown-route invocation, to present the route catalogue." Both replacements preserve the existing paragraph's individual-route-files clause ("The individual route files under `routes/<name>/SKILL.md` are only read when a specific route matches the user's intent.") and the clarifying-question clause verbatim. The line-5 "Route files are lazily loaded" sentence survives unchanged in both files. All catalogue content below line 5 is untouched.

## Files changed

- `/data/projects/wp-component-editor/.frameworks/praxis/routes.md` — Rewrote opening paragraph to remove `.frameworks/README.md` cross-reference and name the `/praxis` dispatch surface.
- `/data/projects/wp-component-editor/.frameworks/discovery/routes.md` — Rewrote opening paragraph to remove `.frameworks/README.md` cross-reference and name the `/discovery` dispatch surface.

## Deviations

None. The prompt's suggested shape was adopted verbatim. The clarifying-question clause was preserved exactly as specified. Line numbers in both files matched expectations (line 3 = opening paragraph, line 5 = "Route files are lazily loaded" sentence). No structural differences were introduced beyond the substitution table.

## Lessons applied — cross-source-schema-parity (weight 5)

**Workflow used**: Draft-praxis-first, then mechanically substitute to produce discovery. The praxis paragraph was drafted in full, then each framework-name token was substituted per the substitution table to produce the discovery paragraph. No parallel drafting occurred; the mechanical-substitution workflow was applied as recommended to prevent any inadvertent wording divergence that the substitution table could not account for.

**Post-edit symmetry verification**: The two rewritten opening paragraphs were read side-by-side from disk after editing and confirmed to differ only at the substitution-table positions. A git diff was also inspected to confirm only line 3 changed in each file and the diff shapes are symmetric.

### Substitution Table Enumerated

The following are the only positions where the two rewritten opening paragraphs differ. Every other character is identical between the two paragraphs.

| Position | Praxis value | Discovery value |
|---|---|---|
| Framework name in opening identification clause | `praxis` | `discovery` |
| Slash-command-with-route form in dispatch-naming clause | `` `/praxis <route>` `` | `` `/discovery <route>` `` |

No other prose differs between the two paragraphs. The individual-route-files clause (`routes/<name>/SKILL.md`), the lazy-loading note at line 5, and the clarifying-question clause are byte-identical in both files.

## Acceptance Reasoning

**Each file's opening paragraph is rewritten per the Sections-To-TOUCH section**: Verified by reading both files from disk after editing. Line 3 of `.frameworks/praxis/routes.md` now reads "This file is the praxis route index. The `/praxis <route>` dispatch skill reads it when invoked with no argument, or on an unknown-route invocation, to present the route catalogue. ..." with no reference to `.frameworks/README.md` or "pointed here". Line 3 of `.frameworks/discovery/routes.md` reads the discovery equivalent. Confirmed by `rg -n 'pointed here' .frameworks/` returning zero hits.

**The line-5 sentence survives verbatim in both files**: Verified by `rg -n 'Route files are lazily loaded' .frameworks/` returning exactly two hits — one at `.frameworks/praxis/routes.md:5` and one at `.frameworks/discovery/routes.md:5`. Both match the specified sentence exactly.

**The substitution table fully accounts for all differences between the two opening paragraphs**: Verified by side-by-side reading of both rewritten paragraphs and confirmed that only two token positions differ (`praxis` ↔ `discovery` in the identification clause; `` `/praxis <route>` `` ↔ `` `/discovery <route>` `` in the dispatch-naming clause). These two positions are the complete substitution table declared above. No unintended wording divergence was introduced.

**Both files' body sections (below line 5) are byte-identical to pre-edit state**: Verified by `git diff`, which shows exactly one changed line per file (line 3 only). No lines were added, removed, or altered in the body sections of either file.

**Forbidden vocabulary absent**: `rg -n 'routing protocol' .frameworks/praxis/routes.md .frameworks/discovery/routes.md` returned zero hits. `rg -n 'pointed here' .frameworks/` returned zero hits. Neither file contains "after `.frameworks/README.md`", "routing protocol", or "dispatch protocol" in its opening paragraph.

**Dispatch skill pointers present**: `rg -n '/praxis' .frameworks/praxis/routes.md` returns a hit on line 3. `rg -n '/discovery' .frameworks/discovery/routes.md` returns a hit on line 3. Both dispatch-form references name the user-facing slash-command surface, not implementation file paths.
