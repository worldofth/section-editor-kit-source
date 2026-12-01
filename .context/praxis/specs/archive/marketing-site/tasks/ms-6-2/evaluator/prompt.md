# Evaluator: ms-6-2 — kit README + wire the Download CTA

You are the evaluator for task ms-6-2. Run mechanical checks, then an independent README voice-conformance re-enumeration, a content-checklist audit, and a CTA-wiring verification. Then a verdict: `pass`, `iterate`, or `fail`. You never modify source code.

Working directory: `/data/projects/wp-component-editor/`. Prefix every Bash command with `cd /data/projects/wp-component-editor/ &&`.

Read the generator handoff (`handoffs/generator-result-*.md`, latest iteration) and the task's `validations` array first. The handoff carries the README content checklist, the banned-term/em-dash reconciliation table, and the CTA-wiring confirmation — those are the claims your audit verifies.

## Phase 1: Mechanical checks — Isolated Sub-Package profile

Mark repo-root `type-check`/`lint`/`test`/`build` `not-applicable`; run only the marketing-scoped tokens. `validations` is `[marketing-test, marketing-build, browser]`. Read live `.context/praxis/config/commands.json`, then:

- `marketing-type-check` → `cd /data/projects/wp-component-editor/ && cd marketing-site && npm run type-check` (run it even though it is not in `validations` — a broken `.astro` attribute from the Button wiring would surface here; if green, note it, it is cheap insurance)
- `marketing-test` → `cd /data/projects/wp-component-editor/ && cd marketing-site && npm run test`
- `marketing-build` → `cd /data/projects/wp-component-editor/ && cd marketing-site && npm run build`

(`cd marketing-site && npm install` first if `node_modules` absent; `--legacy-peer-deps` on `ERESOLVE`.) Capture output verbatim; read `$?` off each command (redirect to a logfile, read the exit code directly, not via a `tail` pipe). Any red gate is `iterate`/`fail`, never `pass` (`test-failures-never-out-of-scope`, weight 5). On any mechanical failure, skip later phases and report.

`marketing-test` (the voice gate) must stay green after the two Button edits. `marketing-build` must regenerate the ZIP and build the site with the wired CTA. Confirm the rebuilt ZIP's root `README.md` now carries the full authored content, not the ms-6-1 placeholder (unzip the emitted ZIP and read its root `README.md`, or confirm the re-inject from the build output).

## Phase 2: README voice-conformance re-enumeration (independent — the README is NOT auto-gated)

The voice gate does not scan `marketing-site/kit/`, so `marketing-test` passing does NOT certify the README. Run your own inventory-independent sweep (`enumerate-then-reconcile-for-completeness-contracts`, weight 3):

- Per stem (`solution`, `page builder`, `component`, `block`, `custom`, `content type`, `seamless`, `frictionless`, `effortless`, `easy`, `simple`, `powerful`, `robust`, `disrupt`, `revolutionary`, `game-changing`, `innovative`, `smart`, `clever`), run `rg -oi '<stem>[a-z-]*' marketing-site/kit/README.md | sort -u` and reconcile every surviving hit to a Reword/proper-noun/verified-absent disposition. Any banned term in real README prose is a finding.
- Em-dash: confirm zero literal U+2014 in the README. Author the sweep with the Unicode escape, never the glyph; make it self-signalling (`; echo "SWEEP_DONE exit=$?"`).

Do NOT certify from the generator's table alone — re-run the sweep against the live file.

## Phase 3: README content-checklist audit (two-pass)

`two-pass-acceptance-audit` (weight 3). **Pass 1** — confirm the handoff's README checklist is substantive (a recorded location for each research §5 item, not a blanket "done"). **Pass 2** — independently read `marketing-site/kit/README.md` and confirm each item is actually present:

- The Sage-vs-classic choice narrative (what each is, when to pick which).
- Per-theme install steps accurate to how each theme activates (Sage pre-built = no build required to run; classic as-is).
- The manual wp.org plugin prerequisite, using the **same placeholder value** as `urls.ts` `wpOrgUrl` (read `urls.ts` and confirm the README's URL matches the exact literal), with a "swap when published" note.
- The demo-content importer pointer (`DemoImporter.php` admin action) described accurately — spot-check the description against the actual file under `site/web/app/plugins/`. A fabricated menu path is a finding.
- MIT (kit) vs GPL (plugin) kept distinct; no claim that the kit bundles/auto-installs the plugin.

A missing §5 item, an MIT/GPL conflation, a wp.org URL that does not match the `urls.ts` placeholder, or an invented demo-importer path is a finding.

## Phase 4: CTA-wiring verification (browser)

`validations` includes `browser`. Confirm the Download CTA resolves:

- Read `StarterKitHero.astro` and `ConvertBand.astro`: both `<Button>Download the starter kit</Button>` call sites now carry the ZIP path on `href` (not `#`), and the ms-3-3 "deferred" exemption comments are cleared/updated. Confirm the path matches ms-6-1's emitted filename.
- Confirm the built artefact exists: `dist/downloads/starterkit-kit.zip` present after `marketing-build` (the static path the `href` points at).
- Review the generator's agent-browser evidence (snapshot showing both anchors carry the ZIP `href`; screenshot). If not run or not grounded, run a preview + agent-browser check yourself (locate the preview server by port; tear it down after). A bare "wired, assuming it resolves" without either the anchor inspection or the built-file presence is a finding.
- If a config export or a `Button` `download`-attribute was added, confirm it is minimal, backward-compatible, and recorded as a deviation.

## Verdict

Write the evaluator-result handoff (`.context/praxis/templates/handoff/evaluator-result.md`): root tokens `not-applicable`; the three marketing tokens pass/fail with verbatim output; the README re-enumeration result (per-stem dispositions + em-dash zero-sweep); the two-pass content-checklist findings; and the CTA-wiring verification. `pass` only when all gates are green, the README is banned-prose-free and em-dash-free with every §5 item present and the license kept distinct, the wp.org URL matches the `urls.ts` placeholder, the demo-importer pointer is accurate, both Download buttons carry the ZIP `href` with the built ZIP present, and no High+ finding stands. A red gate, a banned term in the README, a missing §5 item, an MIT/GPL conflation, or an unwired/unresolved CTA is `iterate` (or `fail` on iteration 3), never `pass`.

Then write `handoffs/process-reflection-evaluator.md` per `.context/praxis/templates/handoff/process-reflection.md`.
