# Task Creation Result — skt-7-1

## Task overview

skt-7-1 — "SEK_Demo_Importer service + token fixtures + media sideload + _sek_data ID remap", phase 7
(the optional demo-content importer). It is the first of Phase 7's two implementation tasks: it builds
the `\SEK\DemoImporter` service, the placeholder-token `_sek_data` fixtures, and a self-contained copy
of the demo image set, so the twelve-section Fieldwork showcase page can be seeded with real media,
relational entities, and a nav menu. The seeded page is what feeds screenshots to the marketing site
and the in-plugin admin docs. skt-7-1 owns the service and fixtures; the admin button, capability,
nonce, idempotency markers, and remove action that trigger it are skt-7-2 — the service exposes a clean
`import()`/`remove()`/`isImported()` surface for skt-7-2 to hook onto.

## Template catalogue patterns referenced

Base `templates/base/standard-pipeline.yaml` (generator → evaluator → documentation). The generator
adapts `templates/generator/general.md` for a new plugin-side PHP service plus static fixtures — the
`general.md` backbone fits backend/service PHP with no JSX. Its "Predecessor Handoff Runtime Read" and
"Static context declined for canonical project files" guidance are load-bearing here (three completed
dependencies, and the vocabulary doc / images manifest are canonical runtime-read sources). The
evaluator adapts `templates/evaluator/prompt.md`, stripping all TypeScript checks (PHP-only) and keeping
php-test (both suites) + an agent-browser live import/render phase. Documentation uses
`templates/documentation/deviation.md` (design-heavy task). One static context file
(`generator/importer-contract.md`) carries the plugin-side contract surface, modelled on skt-6-1's
`phase-3-preview-contract.md` pattern (verbatim, high-signal, easy-to-get-wrong facts not restated by
the prompt).

## Validations rationale

`[php-test, browser]` (unchanged from the tasks index). `php-test` (`make test`) — the importer is
free-plugin PHP with new PHPUnit coverage (the remap recursion, the single canonical write, idempotency);
both suites run unconditionally (`premium-suite-default-test`), confirmed present in `commands.json`.
`browser` — the importer's real deliverable is a live seed that renders; agent-browser on the free site
runs the import via `wp eval` (no admin button until skt-7-2), verifies the showcase renders with real
media/entities, re-runs for idempotency, and confirms markers. `type-check`/`lint`/`test`/`build` are
omitted — there is no `.ts`/`.tsx` surface; `lint-config` is omitted — the importer authors no theme
section YAML. Each command confirmed present in `.context/praxis/config/commands.json`.

## Prompt design choices

The prompt is optimised for two correctness surfaces that dominate this task. First, the **token → ID
remap must recurse** the `_sek_data` tree by the same discriminators `descendFields` uses — the
weight-5 `section-callsites-must-mirror-reconciliations-recursive-descent` lesson — because a flat
top-level scan silently drops tokens nested inside block-12's `embeddedCta` `sections` instance, which
the real Fieldwork content already exercises. The prompt and the contract doc both make the visited-set
parity (not code reuse — `descendFields` is `private`) explicit. Second, the **single canonical write**
mirrors `PostMeta::save()` line 47 (`wp_slash(wp_json_encode(...))`, JSON string, once) rather than
calling `save()` — which resolves the spec's open "canonical validated writer?" question, since
`save()` is `$_POST`-coupled and returns silently for a non-form caller.

The static context file was chosen because the write shape, the descent contract, the placeholder-id
map, and the media/idempotency technique are load-bearing, cross-file, and easy to get subtly wrong —
exactly the signal a frozen snapshot should carry, while the exact placeholder ids and demo values are
left to runtime reads of the authoritative `manifest.yaml` + vocabulary doc (which the prompt directs).
The Predecessor Output section threads the three dependencies via `handoff-runtime-read`, foregrounding
the two drifts that matter: skt-4-3's images landed in the **spec-assets dir, not a theme** (so the
importer copies them into its own `demo-content/images/` to be self-contained and shippable), and
skt-5-6's block-12 `cta-1` → `cta` correction (the vocabulary doc is the canonical, corrected source).

Placement was decided at task-creation time (confirmed with the human): plugin-side and self-contained
(`\SEK\DemoImporter` + `demo-content/`) over theme-side per-theme duplication — one implementation,
`\SEK\` namespace parity, ships with the free plugin, theme-agnostic (which is what "wired for both
themes" means downstream).

## Post-authoring-review revisions

Phase-7 authoring-review fix (L1): the media-sideload instruction in both the generator prompt (§3) and
the contract doc (§5) was sharpened to name the local-file-vs-remote-URL distinction explicitly —
`media_handle_sideload()` takes a `$file_array` pointing at a **local temp file**, and `download_url()`
is only for fetching a **remote URL** into one. Because the demo images are bundled local files, the
direct path is copy-to-`wp_tempnam()` → `media_handle_sideload()` (no `download_url()` needed); the
re-fetch-from-Picsum alternative is named as a network-dependent option the bundled copy exists to
avoid. This pre-empts an iteration on the ambiguous "`download_url()` + `media_handle_sideload()` from
the bundled local images" phrasing.

## Concerns and risks

- **The recursion is the sharp risk.** A generator that writes a flat top-level remapper will pass on
  the current fixture if it happens to fully cover the top level, but is wrong the moment a token nests
  deeper. The prompt, the contract doc, and the evaluator all pin the nested-token (block-12
  `embeddedCta`) check as the discriminating test — the evaluator greps the stored `_sek_data` for
  residual `@@…` tokens at any depth.
- **Live-site fixture isolation.** The import writes real `_sek_data` to a free-site page; the evaluator
  must remove the seeded content afterward so iterations do not contaminate each other
  (`fixture-isolation-for-round-trip-tests`, browser-path clause). Flagged in the evaluator prompt.
- **Placement ambiguity vs the plan.** The plan's Files line said "theme fixtures"; this task places the
  importer plugin-side. The divergence is deliberate and human-confirmed; the documentation step should
  record it as a pre-approved design decision, not a silent departure.
- **skt-7-2 coupling.** skt-7-1 must expose the exact `import()`/`remove()`/`isImported()` surface and
  the `_sek_demo_content` marker key that skt-7-2 hooks onto; the generator is told to surface these as
  a carry-forward so skt-7-2's prompt (already authored) matches the real signatures at runtime.
