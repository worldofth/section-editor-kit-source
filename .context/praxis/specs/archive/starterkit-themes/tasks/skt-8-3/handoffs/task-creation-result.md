# Task Creation Result — skt-8-3

## Task overview

skt-8-3 — "Provision the premium site — fresh DB, starterkit (Sage) theme build + activate, run demo
importer, verify live render", phase 8. It stands up the second live deployment: a real, standing,
screenshot-ready showcase of the flagship Sage kit (`starterkit`) on the premium dev site
(`sek.dev.tom-hopkins.com`, free + pro). It mirrors skt-8-2's free-site runbook (fresh dedicated DB
`wordpress_premium_showcase`, gitignored `.env` repoint, container recreate, `wp core install`, activate,
permalinks, importer, verify, leave running) with one decisive addition: the Sage theme requires a BUILD
(composer + `npm run build`) before it renders styled. It depends on skt-8-1 (rename → the theme slug it
activates + the page slug the importer creates) and skt-8-2 (the proven provisioning runbook it mirrors).
With skt-8-3 done, all three Phase 8 implementation tasks are complete and skt-8-review is next.

## Template catalogue patterns referenced

Base `templates/base/standard-pipeline.yaml`. The generator DEPARTS from `templates/generator/general.md`
toward an ops/runbook shape, the same departure as skt-8-2, plus a Sage build leg. Two provisioning-runbook
tasks in one phase (skt-8-2 no-build, skt-8-3 with-build) is a strong signal to propose a
`generator/provisioning-runbook.md` catalogue pattern — flagged for the phase review. The evaluator adapts
`templates/evaluator/prompt.md` to browser-only (agent-browser, no source checks) with an added
build-freshness check; documentation uses `templates/documentation/deviation.md`.

## Validations rationale

`[browser]` (unchanged from the tasks index). The deliverable is a live standing STYLED deployment, verified
end-to-end through the real front end via agent-browser (NOT Playwright, per
`live-user-reproductions-belong-to-agent-browser-not-playwright`). No source-code validations because the
task changes no source (it provisions + repoints a gitignored `.env` + rebuilds gitignored Sage `public/`
assets). The
one premium-specific verification beyond skt-8-2 is a build-freshness check — the Sage theme's compiled
assets must exist and be fresh, or the front end renders unstyled — folded into the evaluator's browser phase
rather than a separate `build` validation (the theme's build is its own Vite pipeline, not the plugin's
`npm run build`). All commands confirmed present in `.context/praxis/config/commands.json`.

## Prompt design choices

The prompt is optimised for the one thing that makes skt-8-3 harder than skt-8-2: the **Sage build against
the renamed theme**. The plan's sharpest gotcha is that the Makefile `composer-theme`/`npm` targets are
pinned to `themes/sage` (the dev/test theme), NOT the renamed `themes/starterkit`, so a generator that reaches
for the make wrapper builds the wrong theme and the showcase renders unstyled. The prompt names this trap
explicitly and directs the build against `themes/starterkit` directly, with the evaluator's build-freshness
check as the backstop (fresh compiled assets in the theme's `public/`, styled render, no asset 404s). The
prompt otherwise mirrors skt-8-2's proven runbook rather than re-deriving it — `handoff-runtime-read` is
prescribed and reads TWO predecessors: skt-8-1 for the authoritative landed slugs and skt-8-2 for the exact
provisioning sequence that worked (the `wp core install` invocation, the `wp eval-file` importer shape, the
container-recreate order). The Docker/wp-cli gotchas from `config/commands.json` are pinned in-prompt (TLS
`wp db query` failure, bootstrap-globals invisibility inside `wp eval`, container-name resolution). The "leave
it running" acceptance criterion is stated and re-checked so the fixture-isolation muscle memory of Phases
5-7 does not tear the flagship showcase down. Context array is empty (runtime-read list): both predecessor
handoffs, the Makefile, the `.env`, commands.json, and the theme's own build tooling are all canonical/live.

## Concerns and risks

- **The build leg is the sharpest risk.** Building the wrong theme (via the sage-pinned make targets) or a
  stale/absent build silently ships an unstyled site that still "renders". The prompt's explicit
  build-against-`themes/starterkit` directive and the evaluator's build-freshness + styled-render checks are
  the paired guard, but this is the most likely iteration cause in the phase.
- **Two-predecessor coupling.** skt-8-3 keys off both skt-8-1's landed slugs and skt-8-2's proven runbook.
  `handoff-runtime-read` (reading both) is load-bearing; a drift in either predecessor propagates here.
- **Pro plugin active.** Both free + pro are activated, but the showcase uses only free-plugin vocabulary, so
  the pro plugin's presence should not change the render. If a pro-only surface leaks into the showcase, that
  is a finding worth surfacing (not expected).
- **Durable side effects, all local/gitignored.** The deployment leaves a new DB, a repointed gitignored
  `.env`, and rebuilt Sage `public/` assets that are ALSO gitignored (the Sage theme's `.gitignore`
  blanket-excludes `/public/*`; A5's committed-assets decision covers only the classic theme). None land in
  the commit. The documentation step is told to split the Files-Changed audit so both the `.env` and the
  `public/` build are named in the session prose even though `git log` shows neither — a correction of an
  earlier draft that wrongly called the Sage `public/` assets git-tracked (Phase 8 review M1).
- **Live-ops fragility** carries over from skt-8-2 (container recreate to pick up DB_NAME, permalink flush,
  the eval-file importer invocation) — the gotchas are pre-named to cut re-derivation.
