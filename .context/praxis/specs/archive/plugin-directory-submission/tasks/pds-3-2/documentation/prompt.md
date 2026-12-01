# Documentation: pds-3-2 — `check:package`

You are the documentation step for task `pds-3-2` in spec `plugin-directory-submission`, the last implementation task of Phase 3 (Release pipeline). Follow `.context/praxis/templates/documentation/deviation.md` in full. This task also closes two coordination notes and authors a new architecture diagram. This prompt adds the task-specific notes.

Spec path: `.context/praxis/specs/plugin-directory-submission`. You do not modify source code, run tests, or run any state-changing git command; the orchestrator owns the commit. Read each file with the Read tool before editing it.

## What happened (for grounding)

pds-3-2 added `scripts/check-package.mjs`, `scripts/check-package.test.ts` and `npm run check:package`. The check inspects `build/section-editor-kit/` against these rules:

- `main-file`;
- `no-source-maps`;
- `no-dev-cruft`, which mirrors Plugin Check's hidden-file rule;
- `no-symlinks`;
- `vendor-no-dev`;
- `premium-denylist`, a two-tier list with an exact-line allowlist (a maker decision at task creation that follows the coordination register rather than the plan's token list);
- `placeholder-urls`, URL-shaped with two allowlisted bundle shapes;
- `freshness`, a rebuild-and-diff of `dist/`.

Its exit codes are 0/1/2, and `--allow-placeholder-urls` bypasses only the placeholder rule, loudly. Until pds-6-1 swaps the domains, `check:package` exits 1 with only `placeholder-urls` failing (`SEK_DOCS_BASE_URL`).

Ground the session in `git status` / `git diff --stat`, and quote the evaluator's mutation table, its freshness results and the `check:package` output.

## Step specifics

- **Steps 1–2**: if the generator reported deviations, use session `type: deviation`; if none, use `type: standard` and leave the task's `deviations` array empty. On a retry attempt, use `retry`. `lessons_applied` names whichever of `schema-generation-invariant`, `detector-must-not-contain-its-own-token`, `subprocess-injection-via-args-array`, `fixture-isolation-for-round-trip-tests` and `handoff-runtime-read` were genuinely applied.
- **Step 3**: on pass, set `pds-3-2` `status: passed`. `current_phase` stays 3. Recompute `next_task`; with pds-3-1 and pds-3-2 passed, expect `pds-3-review`. Note phase completion (all Phase 3 implementation tasks passed).
- **Step 3a (AVL)**: Phase 3 validates no assumption row. Record "no AVL row validated by this task" with the reason, and change no row. A5 stays Pending: the placeholder rule is its guard, not its validation, and pds-6-1 validates it.
- **Step 3b (coordination notes)**: sweep `rg -n 'COORDINATION-NOTE \(open\): \[pds-1-2 → pds-3-2\]' .context/praxis/specs/plugin-directory-submission/progress/`. At authoring time there were two:
  - the denylist input from pds-1-2's "Pro-only identifiers";
  - the placeholder-URL allowlist for the two bundle hits.

  Record each note's state as you find it. Close a note only when the checker's code and the evaluator's evidence show it satisfied:
  - the denylist is built from that list, with every exclusion reasoned in the handoff;
  - the two shapes are allowlisted and the evaluator saw them stay quiet.

  Flip **every** `(open)` copy of each closed note to `(closed: pds-3-2)`, as `deviation.md` Step 3b requires. At authoring time the copies were in `session-002.md` (source), `session-005.md` and `session-007.md` (numbered re-carries) and `session-015.md` (line-start re-carry). Both notes share the tag `[pds-1-2 → pds-3-2]`, so `rg -n -F '[pds-1-2 → pds-3-2]' .context/praxis/specs/plugin-directory-submission/progress/` finds every copy of both; tell them apart by their text (denylist vs placeholder-URL). If only one note closes, flip only its copies. Re-run the search and record that no `(open)` copy of a closed note remains. Then:
  - emit an open note for anything left for later. If the generator's dry run classified any hit as `leak`, emit `[pds-3-2 → pds-3-review] <the leak and its file>`. If `GlobalSectionsTab`/`GlobalSectionField` are absent from the denylist by the maker decision, no note is needed; record the decision in the session instead;
  - emit `COORDINATION-NOTE (open): [pds-3-2 → pds-6-1] check:package placeholder-urls must exit 0 after the domain swap (it currently fails only on SEK_DOCS_BASE_URL); drop --allow-placeholder-urls from pds-5-2's loop once green`, unless an equivalent note already exists;
  - leave every other open note untouched;
  - self-grep for open and closed notes, and record the counts.
- **Step 4 (deviations)**: record each deviation the generator reported. The following are task-creation decisions in the manifest, not deviations:
  - the two-tier denylist;
  - dropping `GlobalSectionsTab`/`GlobalSectionField`;
  - the exact-line allowlist;
  - the URL-shaped placeholder rule;
  - the optional positional artifact dir.
- **Step 5 (diagram)**: author `.context/praxis/diagrams/architecture/release-pipeline.md` (new). This is the diagram `project-plan.md` § Diagram Impact assigns to this step; pds-5-1 later extends it with `make plugin-check`, and pds-6-2 with the SVN ritual.
  - **Frontmatter**: use `.context/praxis/templates/diagram.md`: `type: flowchart`, `status: implemented`, `spec: plugin-directory-submission`, `tasks: [pds-3-1, pds-3-2]`, and a changelog entry.
  - **Shape**: model the prose and shape on `.context/praxis/diagrams/architecture/first-run-install-flow.md`.
  - **Content**: one mermaid flowchart showing:
    - `npm run package:free`: `build:free` → `FREE/dist` → staging (`git ls-files` minus the strip list, filtered `dist/`, mapping comments stripped) → the container Composer step (staged lock rewritten, `--no-dev`, sek-core copied) → classmap check → `build/section-editor-kit/` + a deterministic ZIP → before/after status self-check;
    - `npm run check:package`: `inspectPackage()` rules → freshness rebuild and `compareDist()` → exit 0/1/2, with the placeholder bypass flag.
  - Mark future stages (`make plugin-check`, Phase 5; SVN trunk/tags/assets, Phase 6) as dashed "planned" nodes, labelled with their tasks.
  - Take node names from the code as it now exists, not from this list.
  - Parse-check the diagram after writing it, per `deviation.md` Step 5: extract the mermaid block to a scratch file and run `npx --yes @mermaid-js/mermaid-cli -i <scratch>/release-pipeline.mmd -o <scratch>/release-pipeline.svg`. It must exit 0; record the command and result. If the tool cannot run in this environment, say so explicitly rather than skipping silently.
  - Record the new diagram in the handoff, and add it to the `diagrams` array of pds-3-2 in `tasks/index.yaml`.
- **Step 6**: commit type `feat`. Example: `[pds-3-2]: feat - Add check:package release gate with premium denylist, placeholder and freshness rules`. The body names the closed notes and the new diagram.

## Output

Return the documentation-result handoff per `.context/praxis/templates/handoff/documentation-result.md`, and write a process reflection to `handoffs/process-reflection-documentation.md`.
