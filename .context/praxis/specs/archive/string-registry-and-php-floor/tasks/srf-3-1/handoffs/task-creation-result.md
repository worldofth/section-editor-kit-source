# Task Creation Result — srf-3-1

## Task overview

srf-3-1 is the sole implementation task of Phase 3 (DocsLinks → keyed array). It converts `SEK\DocsLinks` (`site/web/app/plugins/section-editor-kit/includes/DocsLinks.php`) from 15 `public static function`-per-slug into a single `entries()` keyed array retrieved through the shared `SEK\Core\Support\ArrayRegistry` strict getter built in srf-2-1, then rewrites every consumer to the `DocsLinks::get('key')` form. In context it is the **pattern-setter**: DocsLinks is the smallest, non-i18n registry (15 URL slugs), so the array + `entries()` + trait + getter-call-site shape landed here is the exact shape Phases 4–5 mirror across the 136-string `Strings` classes. It depends on `srf-2-review` (which gated the Phase 2 scaffolding, including the trait).

## Template catalogue patterns referenced

The generator adapts `generator/refactor.md` — the correct backbone for a replace-the-old-shape refactor. Its introduce-new / update-call-sites / delete-old / verify-removal sequence and its deletion-as-authorisation-contract carry directly. The one retuning: this is a **container swap that RETAINS keys**, not a rename — the 15 method names become the 15 array keys verbatim (DocsLinks is explicitly out of srf-2-3's naming-convention scope), so there is no rename ledger and no key-role judgement. The prompt draws the refactor template's "delete the old approach, verify removal is complete" discipline together with the completeness-sweep discipline from `enumerate-then-reconcile-for-completeness-contracts`.

Applied the Mode-B shape (empty `context[]` + annotated runtime-read list), mirroring srf-2-1: `DocsLinks.php`, the srf-2-1 trait `ArrayRegistry.php`, `helpers.php` (the `sek_docs_url()` consumer contract), and `DocsLinksTest.php` are all canonical, versioned, and stable — a live read reflects the real file state and current line numbers rather than the plan's snapshot.

The evaluator adapts `evaluator/prompt.md`; the documentation step uses `documentation/standard.md`. No template departed from.

## Validations rationale

`[php-test]`, confirmed present in `.context/praxis/config/commands.json` (`php-test` → `make test`). The evaluator is stripped to that one gate plus a `.pot` byte-identity phase: `type-check`/`lint`/`build` are TypeScript checks and this task touches no `.ts`/`.tsx`, so they are `not-applicable`; there is no `browser` gate (no UI flow). `make test` is right because the rewritten `DocsLinksTest` / `DocsHelpTabsTest` (free + pro) / `AdminPagesTest` / `SettingsTest` assertions are the right-string-right-place guard, and `make test` runs both suites with the Docker preflight. The `.pot` byte-identity check is the non-i18n objective proof — since DocsLinks carries no gettext call, regenerating the baselines must produce byte-identical files; a diff would signal an accidental gettext wrap.

## Prompt design choices

The generator prompt is optimised for a clean container swap with an auditable completeness contract. Three load-bearing choices:

The **Predecessor Output** section states the srf-2-1 trait's exact surface (`get(string $key, ...$args): string`, abstract `entries()`, loud-on-missing, closure resolution) so the generator consumes the real contract, and explicitly records that srf-2-1 shipped with no material deviations and that srf-2-3's naming convention does NOT apply here (keys retained). It directs the generator to read the four canonical files live rather than trust the prompt's advisory line numbers.

The **completeness sweep** is the acceptance contract, embedding `enumerate-then-reconcile-for-completeness-contracts`: `rg -nP 'DocsLinks::(?!get\b)\w+\(' -g '*.php'` must go from 70 matches to 0. The prompt makes explicit the one non-obvious trap — 11 of those 70 matches are docblock references of the form `/** Link label for DocsLinks::sekYml(). */` inside `Strings.php`, which match the sweep regex, so they must be rewritten to the getter form too or the sweep never reaches zero. The before→after counts and the final zero-result are required in the handoff so the completeness claim lands in the greppable artefact, not just prose.

The **refactors-replace** discipline is stated directly: all 15 old methods are removed (no shim, no dual path, no commented-out method), and `fieldTypeAnchor` is the ONLY closure entry (the other 14 are constant strings). The prompt also preserves the load-bearing provenance guidance from the current DocsLinks docblock (verify slugs against the live docs sidebar / built catalogue) so it survives the docblock rewrite rather than being silently dropped.

Context files: none staged (empty `context[]`); the runtime-read list names the four canonical files, each read live.

## Post-review revision (create-next-tasks phase review)

The phase review surfaced a High-severity defect in the generator's own `.pot` self-check: it ran `git stash --keep-index 2>/dev/null; make make-pot` with no `git stash pop`. Because a generator stages nothing, `git stash --keep-index` would revert the entire conversion to HEAD, regenerate the `.pot` from the original code (a meaningless tautologically-clean diff), and leave the deliverable stashed — a silent work-loss risk on the stack-up branch. Fixed by removing the `git stash` entirely so the generator regenerates against its converted working tree (mirroring the evaluator's correct stash-free regenerate-and-diff form), with restore guidance only on the diff-appears branch. A Low finding was also addressed: the evaluator's static `.pot` fallback grep (used when the stack is down) originally scanned only `DocsLinks.php`; it now also scans the diff itself (`git diff | rg '^\+.*(__\(|…)'`) so a stray gettext wrap added at a rewritten call site (a test or `AdminPages.php`) cannot escape the static path. Finally, the plan's own completeness command (`project-plan.md:123`) was corrected to `rg -nP` (the negative look-ahead is PCRE2) so it is not copied verbatim without the required flag.

## Concerns and risks

Low. The conversion is mechanically well-understood (a container swap the trait was purpose-built for) and sweep-verifiable. The two authoring judgements the prompt hardens against: (1) the 11 Strings.php docblocks silently keeping the sweep above zero — called out explicitly in both the generator and evaluator; (2) an accidental gettext wrap changing the `.pot` — guarded by the evaluator's byte-identity phase plus a static no-gettext-call fallback. The plan's call-site line numbers are the pre-Phase-3 snapshot and may shift as the generator edits sequentially; the Mode-B live-read instruction and "locate by structural marker" guidance absorb that. No predecessor deviations bear on this task — srf-2-1's trait shipped exactly as planned.
