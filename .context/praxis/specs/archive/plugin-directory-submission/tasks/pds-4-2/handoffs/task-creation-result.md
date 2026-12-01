# Task Creation Result — pds-4-2

## Task overview

pds-4-2 writes the free plugin's WordPress.org listing text and finalises its release metadata. It rewrites `readme.txt` to the wp.org standard: the header block, a short description of at most 150 characters, Description, Installation, FAQ, Screenshots, Changelog, Upgrade Notice and External services. It sets `Tested up to` from the version pds-4-1 verified, bumps the version to `1.2.0` in the readme, the plugin header and `SEK_VERSION`, replaces the header Description, and regenerates the `.pot`. It closes the B043 finding (`Tested up to: 6.7` behind the current release) that pds-1-1 assigned to it, and it fixes the screenshot captions that pds-4-3 captures against. It serves spec Acceptance Criterion 5.

## Template catalogue patterns referenced

The generator combines `generator/product-docs-content.md` with `generator/general.md`. product-docs-content supplies the backbone: the truthfulness pin, Discipline 3 with its per-path clause (lesson `trace-docs-claims-per-execution-path`), Discipline 5 (voice conformance), and the truthfulness-table output. Two disciplines change. Discipline 2 (the screenshot manifest) is dropped, because the readme embeds no images; its role passes to a `## For pds-4-3` handoff block that makes the Screenshots captions a contract for the next task. Discipline 4 (the product-tier badge) is inverted: the free listing names no premium product or feature at all, swept with `check-package.mjs`'s Tier B tokens plus a read-and-classify sweep. general.md supplies the PHP header edit, `make make-pot`, the Docker preflight and the shell hazards. The evaluator adapts `evaluator/prompt.md`, with its Docs Truthfulness Audit as the backbone. The documentation step uses `documentation/deviation.md`, because authoring leaves real latitude.

## Validations rationale

The array is `[php-test, check-pot]`, unchanged from `tasks/index.yaml`. Both tokens exist in `config/commands.json`. `php-test` covers the main-file edit. `check-pot` is the freshness gate for the regenerated `.pot`, whose `Project-Id-Version` and Description msgid both change. TypeScript gates are excluded because no `.ts` file changes, and there is no browser phase because the readme has no UI. The evaluator also runs bespoke checks that have no token or would mislead as one: Plugin Check's readme check, Pass S (B043 must disappear), and `package:free` + `check:package`. `check:package` is expected to exit 1 on `SEK_DOCS_BASE_URL` until pds-6-1, so it is run with a stated expectation rather than as a validation token.

## Prompt design choices

The prompt is optimised for a readme a wp.org reviewer can take at its word. Four maker decisions were taken at task creation and are stated as decided scope (a fifth, the WordPress feature-name exemption from the banned-term list, was added after the phase review; see § Post-review revision):

- `Contributors: tomhopkins` stays, because the account does not exist yet;
- the generator picks at most five voice-conformant tags, for sign-off at the Phase 4 review;
- the readme carries no docs or marketing URLs until pds-6-1, because the placeholder-URL rule scans it;
- the DoS FAQ drops its migrations paragraph.

The fourth decision corrects the plan. The plan said to keep the `sek_migrations_sweep_chunk_size` details exact, but authoring found that the filter and the migration sweeps exist only in the pro plugin. Today's free readme therefore makes a claim the free code does not back, and alludes to a premium feature that Tier B does not catch. The FAQ now keeps the throttle and edge reasoning and lists only bounds the free code applies, each with an executing line.

The External services section was verified at authoring. `GoogleMapsProvider.tsx` loads the Maps JavaScript API only when a key is saved, and the free build profile enables the Maps field group. The prompt still makes the generator trace every path and classify a full outbound-call sweep. The header Description changes, because it carries the banned "component", so the `.pot` diff is predicted precisely and anything else is a finding. The `## For pds-4-3` block lets pds-4-3 capture without re-deriving the shot list. No static context files are staged: every input is a live source file or a predecessor handoff (Mode B).

The generator is raised to opus. The text is reviewer-facing, and the Phase 2.5 review found truthfulness errors in the previous docs prose. The documentation step is sonnet, because it closes a note across five copies and emits two.

## Concerns and risks

The generator chooses tags, the short description and the changelog content, and all three are judgement calls. Tags go to the maker at the Phase 4 review, and the other two sit under the truthfulness pin. The Screenshots list is fixed here, before anyone has captured it. If pds-4-3 finds a caption that cannot be captured as worded, it must record that as a deviation and route a caption edit, rather than silently mismatching. pds-6-1 later adds links and swaps `Plugin URI`, so the readme will change again before submission. `make make-pot` runs in the premium container and regenerates both plugins' `.pot` files; the prompt requires the pro `.pot` to stay unchanged.

## Post-review revision (create-next-tasks phase review, REQUEST_CHANGES: fix all)

Two PHPUnit tests pin `SEK_VERSION` to `1.1.0` (`FREE/tests/DocsLinksTest.php`, `section-editor-kit-pro/tests/VersionGateTest.php`), so the bump would have turned `make test` red under Boundaries that forbade the fix (H1). Both assertions are now in-scope edits to `1.2.0`, confirmed with `--testdox`, while `SEK_PRO_REQUIRES_SEK_VERSION` stays `1.1.0` per D6(b). The generator, evaluator, documentation and review prompts all carry this.

A fifth decided-scope item resolves the clash between required wording and the banned-term list (M4). WordPress's own feature names ("block theme(s)", "block editor") are exempt where they name that feature, on the same footing as the rulebook's genuine-UI-label exception. "block" for SEK's sections and "custom" anywhere stay banned. This is a task-creation ruling applied under the maker's "fix all", and the Phase 4 review sees it as decided scope.

The other fixes:

- the filter-absence sweep excludes `readme.txt` until after the rewrite (M3);
- `TIER_B_TOKENS` is read, not run (L8);
- the DoS line says the reasoning survives, corrected (L9);
- `spec-assumption-verification` is named where it is applied (L10);
- both sites are named in `isAccessible` (L15).

## Second post-review revision (create-next-tasks re-review, REQUEST_CHANGES: fix all)

The generator now defines its scratch dir (N11). The short-description length is counted from the file with `sed -n '<N>p' … | tr -d '\n' | wc -m` rather than a single-quoted `printf`, which breaks on an apostrophe (N18).
