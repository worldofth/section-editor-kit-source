# Task Creation Result — ds-9.5-3

## Task overview

ds-9.5-3 introduces Starlight's synced `<Tabs syncKey="theme-lang">` / `<TabItem>`
pattern so that section-template examples shown in plain-PHP or Blade become a single
synced pair, and the reader's template-language choice persists site-wide via
localStorage. The one genuine inline pair today is in `handles-and-blade.mdx` (a `php`
block under "Plain PHP" and a `blade` block under "Blade"), merged into one tab set;
`your-first-section.mdx` Step 2 shows only the PHP `promo` template, so its twin Blade
form is authored as the second tab. Pages that merely discuss classic-vs-Blade in prose
(render-pipeline.mdx) get no tabs. The gap it fills: the docs currently present PHP and
Blade as parallel headings with no way for a Sage-theme reader to pin the Blade view,
and the render contract is duplicated rather than tabbed.

## Template catalogue patterns referenced

Backbone: `generator/general.md` adapted as a **Starlight-component-integration +
product-docs** task. Two disciplines are load-bearing:

- `verify-framework-specifics-against-installed-source` (prescribed): the `<Tabs>` API,
  the `@astrojs/starlight/components` import specifier, the `syncKey`→localStorage
  persistence (key `starlight-synced-tabs__<syncKey>`), and the sync-matches-by-label
  behaviour were verified at authoring time against
  `node_modules/@astrojs/starlight/dist/user-components/Tabs.astro`, and the prompt
  embeds a runtime re-verification instruction (two-level sub-pattern).
- The product-docs truthfulness pin for the authored Blade twins — they must be
  faithful translations of the shown PHP, mirroring the reference Blade example already
  in `handles-and-blade.mdx`.

`spec-assumption-verification` governs scope: the generator enumerates the real
template blocks (grep) and reconciles each, rather than trusting the task's named-page
list — the render-pipeline "pair" the premise assumed does not exist as code.

## Validations rationale

`validations: [docs-build, browser]`. `docs-build` catches MDX mis-nesting of the tab
components and is the build gate (root tokens N/A per Isolated Sub-Package Profile). The
`browser` gate is the actual acceptance surface for this task — synced-tab rendering and
site-wide localStorage persistence are runtime behaviours invisible to a static build.
It is realised as a generator-recorded `agent-browser` road-test (determinism, the
localStorage key on switch, cross-page sync) that the evaluator VERIFIES rather than
re-runs, per `capture-evidence-verified-not-re-run-for-asset-gates` — a dispatched
subagent auto-denies `agent-browser`, so re-execution isn't available to the evaluator.

## Prompt design choices

The prompt defines "section-template example" precisely (a `$data`/`$sekAttr` render
block with a natural PHP↔Blade duality) so the generator tabs the right blocks and
leaves YAML/bash/js/filter blocks alone — this is the operationalisation of the user's
rule "only ones that currently have one or another [template form]". It front-loads the
installed-source Tabs verification and pins the uniform `syncKey="theme-lang"` +
`PHP`/`Blade` labels, because the cross-page sync silently fails if labels drift
(Starlight matches synced tabs by label text). It reconciles a completeness enumeration
(grep every `php`/`blade` fence, classify each) so no template block is missed and none
is fabricated. Context is declined (empty `context[]`) — the pages and the component
source are read live. The your-first-section.mdx coordination with ds-9.5-2 (which edits
the same file) is now an explicit dependency edge — ds-9.5-3 `depends on ds-9.5-2` (added
at phase-review remediation, M1) — so the scope-hygiene edits are guaranteed present when
the tabs conversion runs; the generator still reads the live post-9.5-2 state and does not
revert it.

## Concerns and risks

- MDX + Blade interaction: Blade's `{{ }}` / `{!! !!}` inside a fenced code block within
  a `<TabItem>` is literal (fences are not JSX-parsed), and the existing `handles-and-
  blade.mdx` Blade fence already builds — but the generator must keep blank lines around
  fences inside `<TabItem>` or the build fails. docs-build catches this.
- The browser gate depends on the agent-browser road-test running on the MAIN thread
  (subagent auto-deny). The prompt states this explicitly and routes the gate to
  evidence-verification; if the orchestrator cannot run agent-browser on the main
  thread, the browser leg must be produced there before the evaluator can verify it.
- Authored Blade twins are net-new content under a truthfulness pin; the reference form
  in `handles-and-blade.mdx` bounds the risk, and the evaluator cross-checks the twin
  against it.
