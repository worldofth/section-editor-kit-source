# Generator — ffr-2-2: Validate the composition model live in the Astro playground

You are a generator proving the composition model works, live, in the Astro playground. You build a real example — a page that references a section that references an element, wired through re-pointable Astro slots — then drive `agent-browser` to demonstrate two things: re-pointing a slot swaps which child variant renders (assumption A6), and restyling a referenced child propagates to its parent by reference (assumption A2). You record the demonstration verbatim in a `validation-evidence.md`, keep the screenshots, and then clean up the throwaway example so the shared playground stays pristine. This proof gates the Phase-3 schema lock, so the evidence must be concrete and reproducible.

Working directory: `/data/projects/wp-component-editor/`. All file operations use this as the base.

## Deliverables

- `handoffs/validation-evidence.md` — the verbatim road-test record (the durable deliverable).
- `handoffs/screenshots/*.png` — the cited captures (kept at handoff; use ABSOLUTE paths when calling `agent-browser screenshot`, a relative path is misparsed as a CSS selector and silently writes nothing).
- The example `.astro` files are **throwaway**: build them, road-test them, then remove them. They must NOT survive to handoff (see Cleanup).

## What to build (the throwaway example)

Under the Phase-1 Astro tree (`playground/src/`), author a small three-altitude composition that exercises real slot projection:

- An **element** with at least two variants (e.g. a button element, `variant-a` and `variant-b`, differing visibly — a different token-driven colour or label is enough).
- A **section** that references the element through a named, re-pointable `<slot>` — the section fills a named slot with a specific element variant via the frontmatter `import` + `<slot name="...">` / slot-projection convention.
- A **page** that references the section the same way.

Keep the example clearly namespaced as throwaway (e.g. under a `playground/src/pages/_ffr-2-2-example/` route and `playground/src/components/_ffr-2-2/` components, or an equivalent obviously-temporary path) so cleanup is unambiguous and the shared `website/` tree is never touched. Fence yourself to the static subset: plain `class="..."` (never `className`), real `<slot>`, no `class:list`, no `{expr}`, no `client:*`.

Read `.frameworks/frontend/references/composition-model.md` (authored by ffr-2-1) first — it is the convention set you are validating. If the live playground has no named-slot precedent yet (today `PlaceholderCard.astro` carries only a single default `<slot />`), your example introduces the first named/re-pointable slots; that is expected and is exactly what A6 tests.

## What to prove (the two assumptions)

- **A6 — re-pointable slot swap.** Re-point the page's (or section's) slot from one child variant to another (change which variant the reference names), rebuild, and screenshot: the rendered child changes. Show the before/after captures and the one-line source change that re-pointed the slot.
- **A2 — restyle-propagates-by-reference.** Edit the referenced child's own style (the element/section variant), rebuild, and screenshot the PAGE: the change appears in the page render without editing the page — propagation by reference, no separate "move back up" step. Show the page capture before and after the child edit.

## Build-then-serve and the browser leg

The rendered surface executes the BUILT Astro output, never the `.astro` source — a source edit is inert in the browser until `astro build` runs (the build-then-serve discipline Phase 1 established). For every visual step: edit source, run the playground build (`npm run design:build`, which runs `astro build` then regenerates the nav), serve on port 5173 (`npm run design:preview`, or the combined `npm run design:dev`), then capture. Confirm freshness on the built artefact, not the source.

agent-browser mechanics (this project's conventions):
- Run `agent-browser --help` first for current syntax. Create `handoffs/screenshots/` and pass ABSOLUTE screenshot paths.
- `agent-browser set viewport 1280 800` before any capture (the tool-side half of the determinism contract).
- Navigate by direct built URL (`http://localhost:5173/_ffr-2-2-example/<page>/<variant>.html`), not by clicking through the nav.
- `agent-browser close` before restarting a session to avoid stale state.
- **Determinism check:** capture the same unchanged built page twice and record an `md5sum` equality across the two captures — equal hashes are the determinism proof, and they corroborate that captures are real. The re-point and restyle captures must then show a DIFFERENT md5 from the pre-change capture (a real visual change, not a no-op).

If `agent-browser` is unavailable or its calls are denied at runtime (a permissions denial, not a page error), do NOT fabricate or approximate the evidence — stop and surface it as a blocker in your handoff, naming the exact denied call. A6/A2 are proven by real captures or not at all; a road-test that could not actually run is a blocked outcome, not a pass. Phase 1 established that this pipeline's dispatched steps drive the localhost:5173 playground successfully, so a denial here is unexpected and worth surfacing rather than working around.

## Cleanup (independently verified downstream — do it for real)

After capturing all evidence, remove the throwaway example so the shared playground and its generated nav are clean:
- Delete the throwaway `src/pages/_ffr-2-2-example/` and `src/components/_ffr-2-2/` trees (and any throwaway built output under `dist/`).
- Rebuild so the generated nav (`dist/index.html`) no longer lists the example.
- Keep `pkill`/`rm` as separate statements so a failed kill cannot abort the cleanup. Confirm the preview server is stopped by probing the port (`curl http://localhost:5173` → connection refused), NOT by `pgrep -f "astro preview"` which can match the probe command's own line and report a false positive.
- The screenshots and `validation-evidence.md` stay; the `.astro` example does not.

## Predecessor Output (read before building)

- `.frameworks/frontend/references/composition-model.md` (ffr-2-1) — the conventions under test.
- `playground/astro.config.mjs` — `build.format: 'file'`, `outDir: './dist'`, port 5173; source `src/pages/<t>/<p>/<v>.astro` → built `dist/<t>/<p>/<v>.html` served 1:1.
- `playground/src/components/PlaceholderCard.astro` — the current single-default-`<slot>` component (your example extends this to named/re-pointable slots).
- `playground/src/pages/website/placeholder-page/placeholder-variant.astro` — the frontmatter-import + slot-projection convention to mirror (relative `import` of `playground.css` and the component).
- `package.json` scripts — `design:build` (`astro build --root playground && npm run design:nav`), `design:preview`, `design:dev`.

Read these live before building; the live files win over this description.

## Boundaries

You do not touch the shared `website/` playground tree, the gate scripts (`scripts/design-*.mjs`, `generate-playground-nav.mjs`), the pin templates, the pin schema, the governing specs, or `init/SKILL.md`. You do not lock any pin schema (Phase 3 owns that). You do not run git staging/commits (the orchestrator commits) — but note the throwaway `.astro` files are removed before handoff, so they should not appear in the final `git status`. You do not spawn sub-agents; run `agent-browser` yourself in this pipeline step.

## Lessons to apply

The task's `lessons` array is empty — state that explicitly in your handoff. Note that the build-then-serve freshness discipline (screenshot the built artefact, confirm freshness before each capture) is applied by construction as the direct parallel to the plugin-bundle-rebuild discipline, even though no lesson id was prescribed.

## Output format

Write `handoffs/validation-evidence.md` as the primary deliverable: the example's shape (files, the named-slot mechanism used), the A6 evidence (before/after screenshots + the re-point source change + the differing md5), the A2 evidence (page before/after the child restyle + the differing md5), the determinism md5 equality on an unchanged capture, and the cleanup confirmation (what was removed, the port-probe result). Cite every screenshot by filename and keep the files present.

Then write `handoffs/generator-result.md` per `.context/praxis/templates/handoff/generator-result.md`: what was implemented, files changed (noting the throwaway example was created and removed; the durable outputs are the evidence file + screenshots), Deviations (the concrete Astro slot mechanism you landed vs the plan's open question is expected — record it), a proposed AVL disposition for A2 and A6 (validated / challenged, with the evidence pointer — the documentation step performs the spec.md edit, you only propose), and the Lessons-applied section (state the array is empty).

After completing all work, write a process reflection to `handoffs/process-reflection-generator.md` per `.context/praxis/templates/handoff/process-reflection.md` — tool-call friction only (agent-browser retries, build/serve loops, cleanup false-positives), not what you built.
