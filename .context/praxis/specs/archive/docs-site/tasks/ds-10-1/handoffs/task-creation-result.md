# Task Creation Result — ds-10-1

## Task overview

ds-10-1 is the single genuine product-code task of Phase 10 (post-review remediation). A
human review of the running plugin found that Section Editor Kit takes over the WordPress
edit screen — removing native editor support, disabling Gutenberg, and mounting its React
island — for every post type unconditionally, so a post type with no SEK config lands on a
stripped screen instead of its native editor. The task gates that takeover on
`MetaBox::hasConfig($post_type)` across all three takeover surfaces, while preserving
`main.yaml` as a deliberate apply-to-all catch-all, and adds a paired positive/negative
PHPUnit regression test plus a live agent-browser reproduction. It fills the correctness
gap that ds-10-2 (docs) then describes to readers, which is why ds-10-2 depends on it.

## Template catalogue patterns referenced

The generator prompt reshapes `generator/general.md` into a PHP-plugin behaviour-gating
brief — general.md is the structural backbone (implementation-focused, minimal-change
discipline) and the task-specific body supplies the current-state map, the gate design, the
main.yaml-preservation pin, and the paired-test contract. The evaluator adapts
`templates/evaluator/php-evaluator.md` verbatim for its Docker preflight, `--testdox`
named-test verification, baseline stash-test, and PHP/WordPress qualitative dimensions, with
a Phase-2 browser road-test bound as a VERIFY-recorded-reproduction (borrowing the
capture-gate discipline from `prompt-markdown-with-browser-roadtest.md` rather than a
mechanical re-run, because the browser gate is a live agent-browser reproduction). The
documentation step uses `documentation/deviation.md` because spec-assumption-verification is
prescribed and finding-corrects-assumption records are expected.

## Validations rationale

`[php-test, browser]`. `php-test` maps to `make test` in `commands.json` and runs both the
free and premium PHPUnit suites — the regression test lives in the free suite but the gate
is exercised by the whole suite, so php-test is mandatory. `browser` is included because the
takeover is a user-facing edit-screen behaviour whose positive (configured → takeover) and
negative (unconfigured, no main.yaml → native editor) cases can only be confirmed live;
per `live-user-reproductions-belong-to-agent-browser-not-playwright` it is an agent-browser
reproduction, not a Playwright spec. TypeScript checks (type-check/lint/build) are excluded —
the change is PHP-only, read at request time (no bundle rebuild needed).

## Prompt design choices

The prompt is optimised for a surgical, correct gate that does not regress the `main.yaml`
apply-to-all. The load-bearing instructions are: (1) the verified current-state map with
file:line and an explicit "re-read before editing — line numbers drift" directive, so the
generator works against live source (`handoff-runtime-read` spirit); (2) the
`getConfigForPostType` `main` fallback quoted so the generator understands hasConfig() is
already the right predicate and must not add a per-type allowlist; (3) the paired
positive/negative test contract with `negative-enqueue-assertion-discipline` adapted to
editor-support/block-editor, naming `MetaBoxTest.php` as the harness and the specific
stale `PluginActivationTest.php` assertions to update; (4) fixture isolation for the negative
browser case (hand-revert, expect git-checkout denial). Context files: none — the annotated
in-prompt runtime-read list (the three plugin files + two test files) is this spec's settled
shape, and reading the live files is more reliable than a frozen snapshot.

## Concerns and risks

The negative test case requires a ConfigLoader pointed at a theme with NO `main.yaml` — the
generator must construct that temp-theme state rather than assume it, and the browser
negative case requires temporarily removing/renaming the showcase `main.yaml`, which is a
fixture edit that must be hand-reverted; a sloppy revert would corrupt the committed
showcase. The `use_block_editor_for_post` filter change is the subtlest part: the callback
must return the incoming value unchanged for unconfigured types (not hardcode `true`), or it
would force-enable Gutenberg where a site had legitimately disabled it elsewhere — the
evaluator's Phase 3 checks this specifically. Line-number drift between the task-creation
snapshot and live source is expected and handled by the re-read directive.

## Post-review revision (ds-10-review REQUEST_CHANGES: fix all)

The generator step model was bumped sonnet → opus (both the task-folder `index.yaml` step
model and the global `default_model`). Of all Phase 10 tasks this is the single genuine
product-code change, and its correctness hinges on subtle reasoning — the
`use_block_editor_for_post` callback returning the incoming value unchanged for unconfigured
types, and the `main.yaml` apply-to-all surviving the gate — so opus generation reduces risk
where it matters most. The evaluator remains sonnet: its work is mechanical (php-evaluator +
`--testdox` named-test verification + the pinned Phase-3 gate-correctness checklist). The
evaluator's Phase 2 was also clarified to spell out that Phase 1 runs PHPUnit via `docker
exec` (covered by the php-evaluator escape hatches) while only the Phase-2 agent-browser
automation is the assumed-unavailable surface — removing a wording tension a reader could have
mistaken for a contradiction.
