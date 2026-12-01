# Task Creation Result — pds-4-3

## Task overview

pds-4-3 produces the free plugin's WordPress.org directory assets: an icon (128 and 256 px) and a banner (772×250 and 1544×500), rasterised from SVG sources by a new `scripts/build-wporg-assets.mjs` with a `--check` freshness mode, plus numbered screenshots captured from the live free site to match the readme captions pds-4-2 wrote. It also carries a scope addendum from the Phase 2.5 review: one docs-sized capture of the first-run install confirmation screen, recorded in the docs site's screenshot manifest and embedded on `getting-started/demo-sections.mdx` in the nested `docs-site/` repo. That closes the `[pds-2.5-1 → pds-4-3]` register note. The assets live in a repo-root `wporg-assets/`, outside the plugin, because they go to SVN `/assets/` and never into the ZIP. They complete spec Acceptance Criterion 5's "`/assets/` carries a compliant icon, banner, and screenshots".

## Template catalogue patterns referenced

The generator uses `generator/node-build-script.md` as its backbone. It keeps Discipline 1 (an explicit source list rather than a glob), Discipline 2 (the args-array rule, if any subprocess is used) and Discipline 4 (generated, idempotent, never hand-edited artefacts). It drops Discipline 3 (no destructive build over committed sources) and Discipline 5 (no build hook). The script follows the marketing site's `build-og-images.mjs` fontconfig pattern. For the docs addendum, `generator/product-docs-content.md` contributes Discipline 2 (manifest two-way reconcile) and Discipline 5 (voice). `generator/general.md` supplies the peer-dependency preflight and shell hazards.

The evaluator composes three things: `evaluator/prompt.md` (lint and the Isolated Sub-Package profile for the docs gates); the `generative-artefact-pipeline-verification.md` overlay's Phase T, in its untracked-committed-artefact form, plus its include-render gate for the docs embed; and the prescribed lesson `capture-evidence-verified-not-re-run-for-asset-gates`, so the screenshots are verified from recorded evidence rather than re-captured. The pipeline adds a `type: human` visual-approval gate after the evaluator, as the plan's pipeline note asks. Its `decisions:` shape follows the ms-8-2 extraction gate. Documentation uses `documentation/deviation.md`.

## Validations rationale

The array is `[lint, browser, docs-build, docs-test, docs-type-check, docs-check-field-reference]`, unchanged from `tasks/index.yaml`, where the pds-2.5-review addendum had already added the docs tokens. Every token except `browser` exists under `validation` in `config/commands.json`; `browser` is the pipeline's convention for a browser phase, not a commands.json key. `lint` covers the new script. `browser` is satisfied by verifying the generator's recorded capture evidence and the free site's restored state, per the prescribed lesson. The four docs tokens gate the nested docs-site change. `type-check`, `test` and `build` are not included, because no TypeScript or plugin source changes. The new `check-wporg-assets` token, added by this task, is exercised by Phase T rather than listed, since it does not exist until the generator runs.

## Prompt design choices

Three maker decisions were taken at task creation. First, the mark is the existing `SEK` wordmark from the marketing site's header: Bitter, weight 600, `tracking-tight`. The maker suggested screenshotting it; the prompt renders the same wordmark from SVG text through the bundled Bitter font instead, which gives the identical glyphs exactly, at every size, byte-reproducibly. Second, no `icon.svg` is shipped, because a text-based SVG icon would render in the viewer's fonts on wp.org. Third, a `--check` mode makes the PNGs a generate/check pair like the schema, tokens and `.pot`.

The brand constraints are stated as hard rules the evaluator can check: every colour maps to a token, amber never appears, green appears only as identity, the type is Bitter with Manrope, and the banner keeps its lower-left clear for wp.org's title overlay. Taste is left to the maker. The generator keeps a second icon candidate under `wporg-assets/source/` so the maker can compare at the gate.

The screenshots reuse the pds-2-5 install procedure on a throwaway `twentytwentyone`, state-bracketed to `STATE-IDENTICAL`. They use reduced motion, a fixed viewport and absolute `--full` paths, as `commands.json` and the docs `RECIPE.md` require. Because a dispatched subagent can be denied `agent-browser`, the generator has a pre-approved fallback: a main-thread runbook the orchestrator executes. If a caption cannot be captured as worded, the generator records it rather than substituting a different screen, and the documentation step routes it to the Phase 4 review. No static context files are staged (Mode B).

The generator is raised to opus: it combines brand artwork, a script and a live browser capture in one session. The documentation step is sonnet, because it closes a note across three copies and writes two commit messages, one per repo.

## Concerns and risks

This is the phase's largest task, and its single session spans design iteration, a script, a live capture and a nested-repo docs edit. If the session runs long, the capture is the step most likely to need the main-thread fallback. The visual gate can loop. Each `revise` round re-runs the evaluator, which is deliberate, so the approved assets are always the verified ones. Byte-identical PNG output depends on the same sharp/libvips build; a different machine could produce different bytes. The `--check` mode would then report stale files after a dependency upgrade, which is the correct signal, and the remedy is to re-run `build:wporg-assets`. The screenshot list was fixed by pds-4-2 before anyone captured it, so a caption mismatch is a plausible deviation. The visual-approval step is a custom pipeline shape (a `type: human` gate with `revise` looping to the generator) that has no catalogue template yet. The phase review may want to record it as a catalogue note.

## Post-review revision (create-next-tasks phase review, REQUEST_CHANGES: fix all)

The revise loop is now specified (M6):

- the generator has a § Revise round limited to the maker's notes, triggered by an existing `visual-approval-result-*.md`;
- the alternative icon is kept at `wporg-assets/source/icon-alternative.svg` with a preview PNG, outside the build table and SVN;
- the evaluator checks each note was answered and that nothing else changed;
- revise-driven runs do not count toward the three-failure guardrail.

The gate's result uses `routing:` instead of `task_status_intent`, except on abort (L1). The plan put the gate "after the generator"; it sits after the evaluator, and the manifest now records that as a departure (L4).

Other fixes:

- The lockfile rule accounts for the root's existing `sharp@0.34.5` (via astro), which a `^0.35` install re-nests (M5).
- `lint` is acknowledged as a parse-only check for `.mjs`, with `node --check` added (L2).
- T3's side-effect proof re-hashes the untracked tree instead of using `git status` (L3).
- The generator simply runs `build:free` (L5).
- The documentation step cites the full diagram path, and `tasks/index.yaml` lists the diagram (L11).
- The generator creates its scratch dir (L12).
- Colours are extracted by attribute, which catches 3-digit hex, `rgb()` and named colours (L13).
- The state dump lists the throwaway theme's directory inside the container (L14).

Discipline 4's "gitignore the artefact" half is noted as inverted, because the PNGs are committed SVN assets.

## Second post-review revision (create-next-tasks re-review, REQUEST_CHANGES: fix all)

The generator now decides which pass it is running from handoff order (N5). The four passes are fresh, capture-completion, revise round, and retry after the evaluator. A revise round applies only when the newest of the evaluator and visual-approval results is a `revise` decision, so an evaluator `iterate` after a revise is an ordinary, counted retry. Only the maker's revise request itself is uncounted.

The browser is probed before the site is touched (N6). On denial, the whole state bracket, every capture and the restore go into the runbook. The generator stops with `capture: pending-main-thread`, and a capture-completion pass finishes the reconcile, the docs addendum and the gates after the orchestrator's main-thread run.

Other fixes:

- The evaluator records the full tree-hash list for revise-round comparison (N8).
- The alternative icon is rendered through the exported render function, re-rendered after a swap, and included in the brand colour check (N9).
- The brand-rule list's nesting is fixed (N14).
- The free stack is brought up before capture and before the evaluator's state check (N15).

## Third post-review revision (create-next-tasks re-review, REQUEST_CHANGES: fix all)

The lockfile check now compares the `packages` maps of HEAD and the working copy with a small `lockdiff.cjs` script given in the prompt (P1). The earlier `git diff | rg '"node_modules/'` sweep could not see an in-place version bump in a v3 lock. The script was tested read-only at authoring.

Pass detection is reworked (P2, P3, P5):

- handoffs are listed with `find … -printf '%T@ %f\n' | sort -rn` on the task's full path, because the old `ls` glob ran from the wrong directory and zsh aborts on no match;
- the rules apply in a fixed order: capture-completion, then revise round, then retry, then fresh;
- a retry after a revise carries the `## Revise round` section forward, so the maker's notes stay checked until an evaluator passes;
- the orchestrator does not dispatch the evaluator while a capture is pending, and an evaluator dispatched by mistake returns an uncounted `not-ready`.

Runbooks are numbered `capture-runbook-<n>.md`, so a revise-round fallback never overwrites the earlier evidence (P4).

Other fixes:

- The state dump and checks include the `sek_starter_install` option (P7).
- The evaluator accepts a recorded crop as well as `--full` (P8).
- The alternative icon is rendered once Step 3's script exists (P12).

## Fourth post-review revision (create-next-tasks re-review, REQUEST_CHANGES: fix all)

The fixes in this pass:

- The three-failure guardrail counts only `iterate` and `fail` verdicts, not evaluator runs, and the `index.yaml` comment says this replaces work-next's 3-call cap for this task. A maker revise round or a stray `not-ready` can no longer force a premature `fail` (Q1).
- A `not-ready` result carries no `next_step` (which would be counted), and gets a `## Routing` section instead. The visual-approval prompt says it is not a retry (Q2).
- The generator stops and reports, rather than guessing, when no pass rule matches (Q3).
- The generator and evaluator share one zsh-safe `find` listing that includes the runbooks (Q4).
- The revise-round hash allow-list covers outputs generated from a named source (Q5).
- The legibility check names the chosen icon (Q6).

## Fifth post-review revision (create-next-tasks re-review, REQUEST_CHANGES: fix all)

Every generator result now starts with one status line: `capture: complete`, `capture: pending-main-thread` or `pass: undetermined`. Pass detection, the evaluator's guard and the orchestrator note in `index.yaml` all read that first line only, which fixes a quoted mention re-triggering the completion rule (R2). They also use the newest result that is not `undetermined`, so an undetermined result can never hide a pending capture or start a loop (R1). An undetermined result is a stop-and-surface to the human, with no evaluator run and nothing counted.

The evaluator's `iteration` field is the counted-failure ordinal, which the template's `iterate`-only-below-3 rule then uses (R3). The documentation prompt has an abort branch (R4): it records the maker's abort without approval wording and keeps the docs-shot note open. It gives a bookkeeping-only commit and lists the rejected deliverables as uncommitted, for the human to decide at the Phase 4 review.

## Sixth post-review revision (create-next-tasks re-review, REQUEST_CHANGES: fix all)

The abort branch no longer routes to the Phase 4 review, which cannot run while pds-4-3 is failed. It recomputes `next_task`, addresses no note to the review, makes no diagram change, and writes a `## For the human` block that the orchestrator surfaces directly (S1). The grounding paragraph no longer presumes approval (S4).

A `not-ready` result's routing now depends on its cause: a pending capture routes to the runbook and then the capture-completion pass, and an undetermined result routes to the human (S2). Completion, revise and retry results copy the Steps 1–3 evidence forward unchanged under a `## Carried forward` heading, and the evaluator falls back to earlier results for anything missing (S3).

## Seventh post-review revision (create-next-tasks re-review, REQUEST_CHANGES: fix all)

Three single-clause fixes:

- the documentation step's Step 3 expects `pds-4-review` only on approve (T1);
- when a newest `undetermined` result and a pending effective result coincide, the evaluator's `not-ready` routing sends it to the human, matching `index.yaml` (T2);
- carried-forward evidence comes from the effective generator result (T3).
