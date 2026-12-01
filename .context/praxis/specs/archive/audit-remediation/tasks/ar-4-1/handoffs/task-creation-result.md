# Task Creation Result — ar-4-1

## Task overview

`ar-4-1` ("Remove four dead artefacts across all layers + correct stale AssetLoader comment") is the
single implementation task of Phase 4 (dead-artefact removal) in the `audit-remediation` spec. It removes
four artefacts the spec confirmed dead during front-loaded verification — the project-authored,
never-consumed `PopoverHeader`/`PopoverTitle`/`PopoverDescription` trio (added in fr-2-5, zero import
sites); the three-layer `themeStylesheetUrl` artefact (TS `wcpMassMigration` type field + PHP
`wp_localize_script` injection + test fixture mock, made inert by ifm-7.6-6's move to a server-rendered
HTML document); and the over-scoped `WCE_QUERY_NAMESPACE` export (no external importers, one local
queryKey use) — and corrects one stale comment (the `AssetLoader` CSS-enqueue parity branch's claim that
it "will no-op until wpi-4-2 adds CSS", which is stale because wpi-4-2 shipped without that CSS). It
fills the phase's entire implementation deliverable; `ar-4-review` reviews it. The task has no
dependencies (Phase 4 is independent of the other phases), so there is no Predecessor Output section.

## Template catalogue patterns referenced

The generator prompt adapts `generator/refactor.md` (the task's advisory template) as the structural
backbone — removal is the defining constraint, so refactor.md's clean-cut discipline ("delete the old
approach, do not keep both paths; verify no references remain") is the core. Two refactor.md patterns are
load-bearing and used directly. The **Deletion-List-as-Authorisation-Contract** pattern frames the four
removal units as an exhaustive, mandatory list paired with a post-removal `rg` zero-hit sweep per removed
identifier — the closed verification loop. The **"What Stays" boundary** is the central correctness check:
each removal unit names the neighbouring surface that resembles the removed code but must be preserved
(the vendored base `Popover`/`PopoverTrigger`/`PopoverContent`/`PopoverAnchor`; the other
`wcpMassMigration` keys; the `AssetLoader` `if (!empty($entry['css']))` parity branch; the inlined `'wce'`
literal at the queryKey). Over-deletion is refactor.md's named central failure mode, and this task's
multi-layer removals (especially the three-layer `themeStylesheetUrl`) are exactly where it bites.

Unlike Phase 3's `ar-3-1` (which combined refactor.md with the `cross-source-schema-parity` four-layer
defence and a `canonical-sources.md` verbatim anchor), this task needs no verbatim cross-source anchor —
it is straight removal, not byte-symmetry parity work. The prompt therefore uses the self-contained
runtime-read shape (empty `context` array + an in-prompt annotated read list, the ar-1-1 / ar-2-1 pattern
formalised by bsh-review-full as "Self-Contained Prompt with Runtime-Read List").

## Validations rationale

The `validations` array is `[type-check, lint, test, build, php-test]` — all five confirmed present in
`.context/praxis/config/commands.json`. `type-check` and `lint` cover the TS removals across `.ts`/`.tsx`
(the most likely fallout is a lint `no-unused-vars` from a removal); the spec's Testing Strategy names
"no dangling references after removals (verify across all three layers for `themeStylesheetUrl`)", which
type-check enforces. `test` is scoped to `src/admin/mass-migration/MassMigrationPreviewDialog.test.tsx`
(the fixture layer being edited). `build` confirms the removals do not break the bundle (the spec's
Testing Strategy names `npm run build` for Phase 4). `php-test` (`make test`) covers the PHP touch in
`AdminPages.php` (the `themeStylesheetUrl` injection removal) and `AssetLoader.php` (the comment
correction). `browser` is excluded — the deliverable is dead-code removal whose acceptance evidence is
the validation gates plus the zero-hit residual sweep, not a live UI pass; the removed value was already
inert, so there is no user-facing behaviour to verify in a browser.

## Prompt design choices

The generator prompt is optimised against the two ways a multi-layer removal silently breaks. First,
**a missed layer** — the prompt structures each artefact as a removal unit listing every layer it occupies
(the `themeStylesheetUrl` unit names all three: TS type field, test fixture, PHP injection) and requires
the generator to run the per-identifier zero-hit sweep across `src/`, `site/`, AND `tests/` before
declaring done, so an unremoved layer surfaces as a surviving match rather than slipping through. Second,
**over-deletion of a kept neighbour** — each unit carries an explicit "What stays" clause, and the
`WCE_QUERY_NAMESPACE` unit spells out the inline-before-delete order (inline `'wce'` at the queryKey
first, then delete the const + docblock) because deleting the const first would reference an undefined
symbol and break the hook. The `AssetLoader` unit is framed as a comment correction, not a removal, with
an explicit "the parity branch stays" instruction and a directive to read the surrounding method first.

`handoff-runtime-read` (weight 5) is embedded as a "locate by identifier, not line number" directive: the
authoring-time line numbers are flagged as references that WILL shift under editing (the
`WCE_QUERY_NAMESPACE` inline-then-delete and the `themeStylesheetUrl` layers move as edits land), so the
generator is told to locate every site by symbol/export/comment text and treat the live file as
authoritative. `refactors-replace` (weight 4) drives the deletion-list contract and the no-dual-path /
no-commented-out-code discipline. `fix-all-errors` (weight 3) directs the generator to clean any
validation fallout — including pre-existing — in the files it touches, with the likely shape (an
unused-import / unused-variable left by a removal) named concretely.

The evaluator prompt adapts `evaluator/prompt.md` with the full TS gate (type-check, lint, test scoped to
the touched test, build) + Docker preflight + `php-test`, and adds a four-check Removal Verification phase
(A: per-identifier zero-hit residual sweep; B: what-stays preservation incl. the queryKey `'wce'` inline;
C: AssetLoader comment corrected AND parity branch retained; D: refactors-replace clean-cut, no dual-path).
Browser/Playwright sections are stripped (no `browser` validation), and `{working-directory}` is
substituted with the literal `/data/projects/wp-component-editor/`. The documentation prompt uses
`documentation/standard.md` (clean removal, no expected deviation) with an explicit degrade-to-deviation
escape hatch if the generator surfaces an unexpected live consumer, and records that no AVL row is in
scope for Phase 4 (the Phase-1/Phase-3 situation, not Phase-2). Generator and evaluator are `sonnet`
(ar-4-1's `default_model`, appropriate for mechanical removal — not the opus the cross-language ar-3-1
warranted); documentation is `haiku`.

## Concerns and risks

The principal risk is the **three-layer `themeStylesheetUrl` removal missing a layer** — the PHP injection
layer is in a different file and language from the two TS layers, and a generator that fixates on the TS
side could leave the `AdminPages.php` line. This is mitigated by the per-identifier sweep spanning `site/`
and by `php-test` exercising the PHP change, but it is the thing to watch in review. A secondary risk is
the `WCE_QUERY_NAMESPACE` **delete-without-inline** ordering error, which would break the queryKey; this
is caught by type-check (undefined symbol) and called out explicitly in both the generator and evaluator
prompts. The `AssetLoader` comment correction carries a mild risk of over-correction (removing the parity
branch instead of just its comment); the prompt and evaluator both pin "the branch stays". The deviation
budget expects 1–2 across the whole spec and names Phase 3 and Phase 5 as the likely sources — Phase 4 is
expected to land clean with zero deviations, which is why the documentation step uses the standard variant
with a deviation escape hatch rather than the deviation variant outright.
