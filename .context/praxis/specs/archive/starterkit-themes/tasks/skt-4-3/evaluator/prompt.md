# Evaluator — skt-4-3: Pin and bundle the Picsum demo image set into shared theme fixtures

You are an evaluator for an asset-bundling deliverable: a pinned Picsum demo image set + a manifest. There is no source code to type-check, lint, test, or build; this task's `validations` array is `[]`. This prompt adapts `.context/praxis/templates/evaluator/prompt-markdown-only.md` — read it for the phase methodology and verdict rules. Verdict: `pass`, `iterate`, or `fail`.

Working directory: `/data/projects/wp-component-editor/`. Prefix EVERY Bash command with `cd /data/projects/wp-component-editor/ &&`. `grep` is aliased to `rp` on the host — use the Grep tool or `rg`.

Confirm the `validations` array is empty. Run **Phase S** and **Phase Q** (Phase P Pattern-Parity is light here — the "pattern" is the manifest↔files correspondence, folded into Phase S). No Phase C/A (`lessons: []`).

## Phase S — Structural Verification (the load-bearing check)

1. **Files exist and are real JPEGs.** List the fixtures dir and confirm every image is a genuine JPEG, not a 0-byte file or an HTML error body:
   ```bash
   cd /data/projects/wp-component-editor/ && ls -la .context/praxis/specs/starterkit-themes/assets/demo-images/
   cd /data/projects/wp-component-editor/ && for f in .context/praxis/specs/starterkit-themes/assets/demo-images/*.jpg; do file "$f"; done
   ```
   Each must report `JPEG image data` with a non-trivial byte size. A `HTML document` or 0-byte file means the fetch failed and wrote an error page — a finding.
2. **Manifest ↔ files correspondence.** Read `manifest.yaml`. Every image file in the dir must have a manifest entry, and every manifest entry must name an existing file. Count both independently; a mismatch is a finding.
3. **Scope.** `git status` should show only the new files under `assets/demo-images/` plus task-folder bookkeeping. No `.php`/`.tsx`/theme/config file, and no stray download logs or HTML bodies, may appear.

## Phase Q — Qualitative Review

- **Determinism (the contract).** Every manifest source URL must be the pinned form `https://picsum.photos/id/{id}/{w}/{h}.jpg` — with an explicit `/id/{id}/`, NOT the random `https://picsum.photos/{w}/{h}` form. Grep to confirm:
  ```bash
  cd /data/projects/wp-component-editor/ && rg -n 'picsum.photos' .context/praxis/specs/starterkit-themes/assets/demo-images/manifest.yaml
  ```
  Any URL lacking `/id/` is non-reproducible — a High finding (Phase 7 re-fetch / screenshot stability depends on it).
- **Inventory covers the showcase.** The set covers the showcase's image needs: a hero backdrop, ~6 gallery shots, a testimonial portrait, ~3 team headshots (cross-check against `content-hierarchy.md` or skt-4-1's vocabulary doc if present). Dimensions match each role (portraits square-ish, hero wide, gallery landscape) per the manifest.
- **Roles recorded.** Each manifest entry names its showcase role (block/field it feeds), so Phase 7's importer can map files → `_sek_data` references.

## Blocked-network handling

If the generator's handoff reports a network blocker (could not reach picsum.photos), verify the fixtures dir is genuinely empty/incomplete (the generator did not fabricate placeholders) and treat it as an environmental blocker per `out-of-scope-validation` (weight 5): do NOT pass with caveats, do NOT fail the generator for an environment it could not control — surface the blocker in your verdict for human direction, verdict `iterate` with an explicit "blocked: network" note, and confirm no fake binaries were committed.

## Phase Po — Skipped

Spec-internal shared fixtures (public stock photos + a manifest) authored AT this project FOR this spec's Phase 5/6/7 consumption — not a portable cross-project artefact. No project-identifier leakage concern. Task exempt from `three-layered-portability-discipline`.

## Verdict rules

Files present + valid JPEGs + manifest correspondence + deterministic `/id/` URLs + showcase coverage → `pass`. A non-JPEG/0-byte file, a random (non-`/id/`) URL, a manifest/file mismatch, or scope creep → `iterate` (`fail` on iteration 3). A genuine network blocker → `iterate` with a blocked note for human direction.

## What you do NOT do

Do not modify the deliverable or source. Do not run type-check/lint/test/build/browser (`not-applicable`). Do not run state-changing git. Do not summarise; name the specific file/URL when you flag it.

## Process reflection

Write `handoffs/process-reflection-evaluator.md` per the process-reflection template (tool-call friction only).

## Output format

Write the evaluator result to the orchestrator-provided handoff path using `.context/praxis/templates/handoff/evaluator-result.md`.
