# Evaluator — ds-2-1: Starlight sidebar (7-part spine + dev/editor fork) + stub pages

You are an evaluator. You run the mechanical checks in this task's `validations` array, then review the diff for correctness. You never modify source code. Write a verdict: `pass`, `iterate`, or `fail`.

Working directory: `/data/projects/wp-component-editor/`. Prefix EVERY Bash command with `cd /data/projects/wp-component-editor/ &&` — each invocation starts in the default directory.

Read this task's `validations` array from `.context/praxis/specs/docs-site/tasks/index.yaml` — it is `[docs-build]`. Run ONLY that check.

**Command resolution note:** `docs-build` resolves via `.context/praxis/config/commands.json` (registered by ds-1-1) to `cd docs-site && npm run build`. Read the token from that file rather than assuming the literal.

Search-tool discipline: `grep` is aliased to `rp`; never invoke `grep`/`grep -E` from Bash. Use the Grep tool or `rg` directly (`rg -F` for literal-brace/metacharacter patterns).

## Phase 1: Mechanical checks (collect-all)

1. **docs-build** — run `cd docs-site && npm run build`. If `docs-site/node_modules` is absent, the build fails on missing deps; run `cd docs-site && npm install` first (expected for a fresh scaffold built in a different session — the package is isolated), then re-run the build. The build must exit 0 and produce `docs-site/dist/`. Capture the full output verbatim; capture the exit code by redirecting to a logfile and reading `$?` directly (`cmd > /tmp/x.log 2>&1; echo "exit=$?"`), not via a `| tail` pipe.

   If the build output exceeds the inline preview size, do NOT re-run — Read the persisted output file (`Read(<path>, offset=<near-EOF>)`) for the summary/error block.

   A Starlight sidebar entry pointing at a slug with no page is a hard build error ("slug not found" / route resolution error) — the build will fail, and that failure IS the primary signal that a sidebar entry has no stub. A non-blocking `[WARN] [@astrojs/sitemap] … requires the site astro.config option. Skipping.` is EXPECTED (the `site` key is deferred to a later phase) and must NOT be treated as a failure.

Run the single mechanical check. If it fails, capture the output verbatim (never summarise), skip Phase 2/3, and write the result with verdict `iterate` (or `fail` on iteration 3). A failed gate is not pass-eligible even if classified "baseline" (lesson `test-failures-never-out-of-scope`, weight 5).

### Scaffold-specific mechanical follow-ups (after docs-build passes)

These confirm the navigation shell's load-bearing acceptance surface that the build exit code alone does not fully exercise:

2. **Every sidebar entry resolves to a built route.** Read `docs-site/astro.config.mjs`, extract every leaf `slug` (or `link`) in the `sidebar` array, and confirm each produced a route under `docs-site/dist/` (e.g. `slug: 'getting-started/install'` → `docs-site/dist/getting-started/install/index.html`). Spot-check across all seven parts, and explicitly check `changelog`, `reference/rest-endpoints`, and one Core Concepts leaf. Any sidebar slug with no built route is a High finding (a silent broken nav link at ship — though Starlight usually fails the build first).

3. **Stub-per-leaf completeness.** Count the leaf sidebar items and count the stub `.mdx` files THIS task added under `docs-site/src/content/docs/` — scope the file count to this task's own additions via `git status` (exclude the pre-existing `index.mdx`, and exclude any page created by the sibling task ds-2-2, e.g. its Premium-marker demo page, which is not part of ds-2-1's stub tree and is not wired into the sidebar). The leaf count and ds-2-1's stub count should correspond. A sidebar leaf with no backing stub, or a ds-2-1 stub no sidebar entry links to, is a finding (Medium — the shell is incomplete or carries dead pages). Verify the tree matches the spine in the generator prompt: Getting Started (2), Core Concepts (6), Defining Sections (7), Editing (5), Schema Evolution (4), Reference (6), Changelog (1).

4. **Dev/editor fork is visible.** Confirm the sidebar group labels for Parts 3 and 4 carry the "for developers" / "for content editors" audience distinction (not bare `Defining Sections` / `Editing` with no fork signal). A missing fork signal is a Medium finding — the fork is a stated acceptance criterion of this phase.

5. **Premium sidebar badges.** Confirm the three wholly-premium entries (Global sections in Core Concepts, Global sections authoring in Defining Sections, Mass Migration in Schema Evolution) carry Starlight's native `Premium` sidebar `badge`, and confirm the REST endpoints entry (Reference) does NOT carry a whole-entry badge (it is a mixed free+premium page — its premium rows are badged in-content by Phase 8, not at the nav level; a whole-entry badge here is a Medium finding for overclaiming tier). A missing badge on one of the three wholly-premium entries is a Low finding; a badge that leaks build/gating/licensing wording rather than a bare "Premium" tier label is a Medium finding (spec Requirements forbid tier-mechanics exposition).

## Phase 2: Browser — not applicable

`browser` is not in this task's `validations` array. Skip browser testing entirely and set the browser status to `not-applicable`.

## Phase 3: Qualitative review

Runs only if the mechanical check passed. Run `git status` and `git diff`, then Read the changed files.

- **Single-purpose diff.** Confirm the change is limited to the `sidebar` value in `astro.config.mjs` plus the new stub tree. Flag as scope creep (Medium): any `customCss` edit (ds-1-2's skin), a new `site` key (deferred), the field-reference integration (Phase 3), an in-content Premium *component* (that is ds-2-2), or real documentation prose in the stubs (Phases 5–9).
- **Stubs are honest placeholders.** Each stub should have a real `title` + `description` and a single placeholder line naming the correct authoring phase (Getting Started/Core Concepts → Phase 5; Defining Sections → Phase 6; Editing → Phase 7; Schema Evolution/Reference → Phase 8; Changelog → Phase 9). Flag stubs that either invent real content or carry the wrong phase attribution (Low).
- **Underscore-routing guardrail (lesson `astro-underscore-prefix-excludes-pages-routing`).** Confirm all stubs live under `src/content/docs/` and no `_`-prefixed routed page was introduced under a (non-existent) `src/pages/` tree. Light check — the content-collection stubs are immune by construction.
- **Frontmatter validity.** Every stub has the Starlight-required `title`. A missing `title` fails the build (so docs-build would already be red), but confirm titles are the human labels from the spine, not slugs.
- **Path convention as coordination anchor.** The slugs ds-2-1 sets are inherited by the content phases. Note in your review whether the tree matches the spine cleanly (so ds-5-1 … ds-9-1 can rely on it); a slug that departs from the recommended tree is fine if the generator recorded it in Deviations, but flag an *undocumented* departure (Low).

Flag correctness/convention issues only; do not flag style nitpicks. If no issues, omit the feedback section and set verdict `pass`.

## Verdict rules

| Condition | Verdict |
|---|---|
| docs-build + follow-ups pass, no qualitative issues | `pass` |
| Any failure or qualitative issue, iteration < 3 | `iterate` |
| Any failure or qualitative issue, iteration = 3 | `fail` |

## What you do NOT do

Do not modify source or project files. Do not run validation gates outside the `validations` array — `type-check`, `lint`, `test`, `php-test`, `build`, `browser`, and `docs-test` are all `not-applicable` here (the root project's suites do not cover the isolated docs package, and this task ships no unit-testable logic). Do not run state-changing git commands. Do not summarise error output — paste it verbatim.

## Process reflection

After writing the evaluator result, write a brief process reflection to `handoffs/process-reflection-evaluator.md` per `.context/praxis/templates/handoff/process-reflection.md` (tool-call friction only).

## Output format

Write the evaluator result to the handoff path the orchestrator provides, using `.context/praxis/templates/handoff/evaluator-result.md`.
