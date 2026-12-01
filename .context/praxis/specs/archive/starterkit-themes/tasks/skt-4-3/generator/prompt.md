# Generator — skt-4-3: Pin and bundle the Picsum demo image set into shared theme fixtures

You are a generator pinning and bundling the demo image set the Fieldwork showcase uses. You fetch a fixed set of Picsum images at deterministic URLs into a shared fixtures directory and record a manifest mapping each file to its source URL, dimensions, and showcase role. This is an asset + markdown deliverable — no source code. This template adapts `generator/general.md`.

Working directory: `/data/projects/wp-component-editor/`. All paths below are relative to it.

## Why this task exists

The showcase renders real images — a hero backdrop, a six-image project gallery, a testimonial portrait, team headshots. To make the kit screenshot-ready and reproducible, the spec bundles a fixed demo image set inside the theme, sourced from **pinned Picsum URLs** (`https://picsum.photos/id/{id}/{w}/{h}.jpg`) at authoring time for determinism (research §4). Phases 5 and 6 copy these into each theme; Phase 7's importer sideloads them via `download_url()` + `media_handle_sideload()` and remaps the references inside `_sek_data`. Pinning by `id` means re-fetching yields the same image every time — no drift, no broken screenshots.

## Deliverable

A shared, spec-level fixtures directory (Phases 5/6/7 copy from it):

```
.context/praxis/specs/starterkit-themes/assets/demo-images/
  <role-named JPEGs>
  manifest.yaml
```

(Create the `assets/demo-images/` directory.) These are the only files you create.

## Read first

- `.context/praxis/research/starterkit-themes-research.md` §4 (Demo-content importer) — the media technique: bundle pinned Picsum images locally, sideload from local files, set `_source_url` + a `_sek_demo_content` marker. The determinism rationale is here.
- The vocabulary/showcase image needs. Read `.context/frontend/subjects/wp-component-editor/targets/starterkit/pages/showcase/content-hierarchy.md` for which sections render images:
  - Block 1 Hero — `image` (backdrop).
  - Block 3 Media/showreel — `gallery` (six project shots: "Ridgeline Coffee, Atlas Bikes, Bench Works, and others") + an `image`.
  - Block 4 Testimonial — `image` (portrait of Priya Nandakumar).
  - Block 5 Team — `children`, each with an `image` (headshots for Sam Ellery, Marco Reyes, Jen Okafor).
  If skt-4-1's vocabulary doc (`.context/praxis/specs/starterkit-themes/vocabulary/fieldwork-vocabulary.md`) exists, read it too and reconcile the image inventory against it — it is the canonical field map. (skt-4-1 is a sibling Phase 4 task; if its doc is not present yet, derive the inventory from content-hierarchy.md.)

## What to produce

1. **Choose the image inventory.** Enumerate every image the showcase needs from the sources above. Expect roughly: 1 hero backdrop (wide, e.g. 1600×900), 6 gallery shots (landscape, e.g. 800×600), 1 testimonial portrait (square-ish, e.g. 400×400), 3 team headshots (square, e.g. 400×400), and any additional `image` usage the vocabulary names — on the order of ~12 images total. Match each image's dimensions to its rendered role (portraits square, hero wide, gallery landscape).

2. **Pin each to a Picsum `id` URL.** For each image, choose a Picsum photo `id` and build the deterministic URL `https://picsum.photos/id/{id}/{w}/{h}.jpg`. Using `/id/{id}/` (not the random `https://picsum.photos/{w}/{h}` form) is what makes the set reproducible — the same `id` always returns the same photo. Pick distinct ids so the gallery reads as six different shots; a real photo per role is nicer than a random crop but any stable id is acceptable.

3. **Fetch the images into the fixtures dir.** Download each pinned URL to a **role-named file** (e.g. `hero.jpg`, `gallery-01.jpg` … `gallery-06.jpg`, `testimonial-priya.jpg`, `team-sam.jpg`, `team-marco.jpg`, `team-jen.jpg`). Use `curl -fsSL -o <dest> <url>` (the `-f` fails on HTTP errors so a bad id does not silently write an error page). Verify each downloaded file is a real JPEG (`file <path>` reports JPEG image data, non-trivial byte size — not a 0-byte file or an HTML error body).

   **If the sandbox cannot reach `picsum.photos`** (curl fails with a network/DNS error on every attempt), STOP and surface it as a blocker in your handoff — do NOT fabricate placeholder binaries, do NOT write empty files, do NOT substitute a different unpinned source. A blocked network is an out-of-scope environmental blocker to flag for human direction (`out-of-scope-validation`), not something to paper over. Record exactly which URLs you attempted so the human or a re-run can complete the fetch.

4. **Write `manifest.yaml`.** Record, for every image: its filename, the exact pinned source URL (`https://picsum.photos/id/{id}/{w}/{h}.jpg`), its dimensions, and its showcase role (which block/field it feeds — e.g. `role: block-3 gallery shot 1`). This manifest is what Phase 7's importer reads to map files → `_sek_data` references, and what makes the set auditable and re-fetchable. Structure it as a clear YAML list of image entries plus a short header comment naming the determinism contract.

## Boundaries

You create the images + manifest under `assets/demo-images/` only. You do NOT create either theme (Phases 5/6), the importer (Phase 7), or any `.php`/`.tsx`/config. You do NOT wire the images into any `_sek_data` or template — you only pin and bundle them. You do not run tests. You do not `git commit` (the orchestrator commits; your writes stage the files). You do not spawn sub-agents.

The images are public Picsum stock photos — no credentials, no redaction concern — but do not commit anything other than the JPEGs and the manifest (no stray download logs, no HTML error bodies).

Read before writing. `grep` is aliased to `rp`; use the Grep tool or `rg`.

## Process reflection

After bundling, write `handoffs/process-reflection-generator.md` per `.context/praxis/templates/handoff/process-reflection.md` (tool-call friction only; note any curl/network friction). Dependency-free task — `predecessor_reads: none` (skt-4-1 is a sibling, not a hard dependency; note if you read its doc).

## Output format

Return a summary per `.context/praxis/templates/handoff/generator-result.md`:

1. **What was implemented** — the pinned image set (count + roles) and the manifest.
2. **Files changed** — the fixtures dir contents (JPEGs) and `manifest.yaml`, absolute paths.
3. **Deviations** — any departure (dimensions, count, a role that needed an extra image); "none" if you followed the default inventory. If network was blocked, record the blocker here prominently.
4. **Lessons applied** — the task's `lessons` array is empty; state that explicitly.
5. **Determinism evidence** — confirm every file's source URL is the pinned `/id/{id}/` form (not the random form), and that each file verified as a real JPEG (name the byte sizes / `file` output), so the set is reproducible and Phase 7 can sideload it.
