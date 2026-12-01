# Task Creation Result — skt-6.5-6

## Task overview

- **ID / title**: skt-6.5-6 — Sweep both themes' non-section comment surfaces (render loop, helpers,
  functions, envelope, yaml/config) for residual build/decision narration and rewrite to end-user
  voice or remove.
- **Phase**: 6.5. The phase's final standard task: it brings the theme *infrastructure* comments to the
  same teaching voice the section clusters (skt-6.5-2…5) applied to the twelve section templates.
- **What it accomplishes**: Rewrites/removes build/decision narration on the non-section surfaces while
  preserving the load-bearing technical contracts a copying developer needs (recursive-descent render
  loop, `$sekAttr` contract, footer `</body>` injection anchor, helper usage). Confirms the CLEAN
  surfaces (all YAML) stay comment-free.

## Template catalogue patterns referenced

- **Base**: `templates/base/standard-pipeline.yaml`.
- **Generator**: adapts `general.md` for an infra-comment sweep, driven by a static context file
  (`generator/comment-surface-map.md`) that carries the recon survey's per-file HEAVY/MILD/CLEAN
  classification so the generator sweeps the real work instead of re-deriving the tree. Emphasises the
  infra-specific razor: more technical prose here is load-bearing, so keep-and-rephrase rather than
  blanket-cut, and never comment a CLEAN file.
- **Evaluator**: adapts `prompt.md` for `[browser]`; the residual-narration grep is extended with the
  infra archaeology forms (`phase-3-preview-contract`, `weight N`, lesson-id, `discovered missing`,
  `Plain-PHP port`); Phase 2 is a full-page render-regression guard (render.php drives every page);
  Phase 3 centres on load-bearing-contract preservation + CLEAN-surfaces-untouched + only-comments-
  changed.
- **Documentation**: `templates/documentation/deviation.md` — the keep-vs-cut infra judgment is genuine
  latitude; records the "A6 stays Confirmed, phase voice pass complete" disposition.

## Validations rationale

`validations: [browser]` (narrow full-page render-regression scope — `render.php` is load-bearing for
every page), paired with the residual-narration grep gate + `php -l` parse-safety in the evaluator. No
`lint-config` (config YAMLs are verified-clean, not edited). No `php-test` (no plugin/bundle surface).
Confirmed against `commands.json`.

## Prompt design choices

The static surface-map context file is the key design choice: it turns a "go find all the narration"
task into a "verify this map and sweep the named files" task, and — critically — it names the CLEAN
surfaces so the generator does a deliberate no-op on them rather than inventing comments. Every path in
the map was verified present against the live tree at task-creation time (path-reference preflight). The
prompt's infra razor differs from the section clusters' (more prose is load-bearing here), so it is
stated explicitly rather than inherited.

## Post-authoring-review revisions

Phase 6.5 authoring-review fix: the evaluator residual-narration grep gate gained
`precedent|kitchen-sink|vocabulary|\.md` for consistency with the cluster gates (the non-section
surfaces do not carry kitchen-sink, but the tokens harmlessly extend coverage and catch any cross-file
"precedent"/vocabulary-doc reference). The browser guard already renders a full page per theme, so the
proportionality finding did not apply to this task.

## Concerns and risks

- **`render.php` is the sharp risk**: it drives every page, so a botched docblock delimiter fatals the
  whole showcase. Guarded by `php -l` + the full-page render-regression check.
- **Over-cutting a load-bearing contract** (e.g. deleting the `</body>` anchor note or the
  recursive-descent explanation) would leave a copying developer unable to safely modify the theme —
  the evaluator's load-bearing-contract-preservation check is the guard.
- **CLEAN-surface scope creep** (commenting YAML that should stay bare) — guarded by the
  CLEAN-surfaces-untouched git-diff check.
