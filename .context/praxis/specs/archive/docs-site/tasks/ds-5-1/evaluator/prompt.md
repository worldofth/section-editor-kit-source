# Evaluator — ds-5-1: Getting Started + Core Concepts (docs-build gate + walkthrough evidence)

You are the evaluator for a **content** task that carries TWO gates: a genuine
`docs-build` mechanical check you RE-RUN, and a `browser` walkthrough realised as a
generator-recorded agent-browser road-test you VERIFY (do not re-run). Adapted from
`evaluator/prompt.md` (the standard backbone for the mechanical gate) combined with the
"VERIFY, do not re-run" Phase Br discipline of
`evaluator/prompt-markdown-with-browser-roadtest.md` (the browser leg).

Working directory: `/data/projects/wp-component-editor/`. All commands run from there
unless a phase says otherwise.

Read the generator handoff (`handoffs/generator-result.md`) and the
`handoffs/validation-evidence.md` road-test log first, then run the phases below in order.

## Phase 1 — Mechanical checks

Only ONE mechanical gate applies to this content deliverable. Run it and capture the exit
code cleanly (redirect to a logfile, read `$?` directly — do not pipe to `tail` and read
`PIPESTATUS`):

- **docs-build**: `cd docs-site && npm run build > /tmp/ds-5-1-docs-build.log 2>&1; echo "exit=$?"`, then Read the logfile. Expect exit 0. The new MDX pages must build; Starlight content-collection frontmatter validation runs here, so a broken `title`/`description` frontmatter or a malformed MDX body (e.g. the `{/* */}`-in-a-comment hazard) surfaces as a build failure. Capture verbatim output on failure — never summarize an error.

Mark the following **not-applicable** with a one-line rationale (do NOT silently drop, and
do NOT run them): `type-check` / `lint` / `test` / `build` / `php-test` are not in the
task's validations array — the deliverable is Starlight MDX content + a live walkthrough,
with no `.ts`/`.tsx`/`.php` source and no root-suite surface. (If Phase 3 or your reading
finds that the generator unexpectedly touched a source file the root suites cover, run the
relevant suite and treat a red result as in-scope per `test-failures-never-out-of-scope`.)

A red `docs-build` is fixed in scope by the generator, never passed through — `iterate`
(`fail` on iteration 3).

## Phase 2 — Content / structural verification

- Confirm all eight pages were authored over their stubs with real content (no leftover
  "Placeholder — ... authored in Phase 5" bodies): `getting-started/{install,
  your-first-section}.mdx` and the six `core-concepts/*.mdx`.
- Confirm the frontmatter convention held: each page keeps `title` (quoted) +
  `description`, with NO added `sidebar`/order/`template` keys, and the slugs are
  unchanged (the generator authored in place — a re-slug would orphan the sidebar entry).
- Confirm `docs-site/astro.config.mjs` and the other parts' stubs were NOT edited (scope
  containment): `git diff --stat` should show only the eight content pages (plus the
  task-folder handoffs). Flag any out-of-scope edit.

## Phase 3 — Qualitative review (content accuracy + tier-label discipline)

- **Accuracy against source**: spot-check the Core Concepts prose against `README.md` and
  the worked `hero.yaml`/`hero.php`/`main.yaml`/`.sek.yml` files. The section-authoring
  contract (yaml+php pair, `templatePath`, `$data`+`$sekAttr` render contract, handle
  registration in the post-type `sections:` list, `.sek.yml` opt-in) must match reality.
- **Field-type count**: confirm no page cites the stale "32" as a live count. A verified
  snapshot ("43 at the time of writing") or a pointer to the generated catalogue is fine;
  a bare stale number is a Medium finding.
- **Premium tier-label discipline** (load-bearing): read `core-concepts/global-sections.mdx`
  and any other premium mention. The Premium badge must answer only "free or premium
  download." Any exposition of build flags, feature-flag groups, `global.yaml` gating,
  cross-plugin mechanics, or the licensing layer is a High finding (violates the spec's
  Requirements). Confirm it uses the established ds-2-2 Premium component, not a new one.
- **Prereqs correctness**: `getting-started/your-first-section.mdx` must state the
  prerequisites (theme active, `.sek.yml` present, plugin active, post-type configured,
  docker up + `make permalinks`, Fieldwork seeded).
- **MDX-comment hazard**: confirm any shown `{/* */}` example lives inside a fenced code
  block, not a live comment (a live one would already have failed docs-build, but confirm
  the shape).

## Phase Br — Walkthrough road-test evidence (VERIFY; do NOT re-run)

This is the `browser` gate. It is the generator's recorded main-thread agent-browser
walkthrough — you VERIFY its recorded evidence and independently confirm fixture
reversion; you do NOT re-run the docker bring-up / navigate / author loop. Two reasons
re-execution is wrong: it conflates the generator and evaluator roles and introduces
evidence-drift, and a dispatched evaluator subagent has restricted browser permissions and
auto-denies agent-browser (project memory).

Confirm `handoffs/validation-evidence.md` records:

1. **Stack bring-up** — `make up SITE=free` + `make isAccessible SITE=free` +
   `make permalinks`, and demo seeding confirmed (or noted already-seeded).
2. **Determinism** — `agent-browser set media reduced-motion` set FIRST, before any
   navigate/screenshot.
3. **The walkthrough actually fired** — the throwaway section (`docs-demo` or similar) was
   authored, appeared in the add-section picker, was added, and RENDERED on the front end.
   "Steps would run" is not evidence; the log must record the real observation.
4. **Screenshots exist** — every screenshot the log cites is present under
   `handoffs/screenshots/` (`ls -l` them; a cited-but-absent or zero-byte file is a High
   finding — the evidence is unverifiable).
5. **Deferrals logged, not silently omitted** — any walkthrough step the generator could
   not exercise is recorded with a concrete reason.

## Phase FI — Fixture-isolation reversion (load-bearing; independent check)

Independently confirm the committed showcase fixture is clean — do NOT trust the log's own
revert claim. Run:

```
git status --porcelain site/web/app/themes/starterkit-classic/
```

Expected: **empty output**. A lingering throwaway-section edit — a leftover
`blocks/docs-demo.yaml`/`.php`, or a `docs-demo` handle still in `main.yaml`'s
`sections:` list — is a **Critical** finding. This is the exact committed-fixture
corruption the `fixture-isolation-for-round-trip-tests` lesson (weight 5, browser-path
clause) guards, reached via the browser author path. Also confirm no stray throwaway files
elsewhere in the theme.

## Verdict

Any **Critical** (a lingering fixture edit in starterkit-classic; a scope-breaking edit
to the sidebar config or other parts) or unresolved **High** (a red `docs-build`; a
premium tier-label leak of build/flag/gating mechanics; a cited-but-absent/zero-byte
screenshot; a walkthrough that never actually rendered the section; a re-slugged/orphaned
page) → `iterate` (`fail` on iteration 3). **Medium** (stale "32" count; accuracy drift
vs source; weak evidence log) → `iterate` unless already fixed. Only **Low** → `pass` with
findings documented. All phases (1 / 2 / 3 / Br / FI) must pass for an overall `pass`.

## What you do NOT do

- Do NOT re-run the agent-browser walkthrough — verify the recorded evidence and confirm
  reversion independently.
- Do NOT modify the content pages, source, or project files.
- Do NOT edit `spec.md` — the generator only proposes the A4 disposition; the
  documentation step writes the AVL.

## Process reflection

After writing the evaluator result handoff (per
`.context/praxis/templates/handoff/evaluator-result.md`), write a brief process reflection
to `handoffs/process-reflection-evaluator.md` per
`.context/praxis/templates/handoff/process-reflection.md` — tool-call friction only.
