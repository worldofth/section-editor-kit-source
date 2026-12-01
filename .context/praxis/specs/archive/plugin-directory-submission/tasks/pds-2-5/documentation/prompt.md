# Documentation: pds-2-5 — First-run install admin flow

You are the documentation step for task `pds-2-5` in spec `plugin-directory-submission`, the last implementation task of Phase 2. Follow `.context/praxis/templates/documentation/deviation.md` in full. This task also carries the phase's AVL flips and authors a new architecture diagram. This prompt adds the task-specific notes.

Spec path: `.context/praxis/specs/plugin-directory-submission`. You do not modify source code, run tests, or run any state-changing git command; the orchestrator owns the commit. Read each file with the Read tool before editing it.

## What happened (for grounding)

pds-2-5 wired `StarterInstaller` (pds-2-3) and the starter `DemoDescriptor` (pds-2-4) into the free admin. It added:

- an "Install demo sections" card on the unconfigured Sections page;
- the hidden `sek-starter-install` confirmation screen, which itemises every change, offers the optional `page.php` edit only when detected, and has a remove mode;
- `admin_post_sek_install_starter` / `admin_post_sek_remove_starter` handlers (nonce, capability, install → import → `recordPageId` → redirect, with uninstall on import failure);
- read-only and block-theme degradation to the create-config form;
- a showcase-import guard while installed;
- a new `Strings` group and a regenerated `.pot`.

The evaluator drove an eight-step browser matrix across `twentytwentyone`, a read-only theme dir, `twentytwentyfive` and `starterkit-classic`. Ground the session in `git status` / `git diff --stat`, and quote the evaluator's matrix rows, Pass S line and teardown DB counts.

## Step specifics

- **Steps 1–2**: if the generator reported deviations, use session `type: deviation`; if none, use `type: standard` and leave the task's `deviations` array empty. On a retry attempt, use `retry`. `lessons_applied` names whichever of `fixture-isolation-for-round-trip-tests`, `host-vs-container-path-discipline`, `config-enablement`, `flip-avl-row-at-validating-phase-not-closure`, `handoff-runtime-read` and `plugin-main-file-is-not-global-scope` were genuinely applied. You apply the AVL lesson yourself in Step 3a.
- **Step 3**: on pass, set `pds-2-5` `status: passed`. `current_phase` stays 2. Recompute `next_task`; with pds-2-1 through pds-2-5 passed, expect `pds-2-review`. Note phase completion (all Phase 2 implementation tasks passed).
- **Step 3a (AVL), prescribed rows** (lesson `flip-avl-row-at-validating-phase-not-closure`; enumerate exactly this set and disposition each one explicitly):
  - **A2** (the custom page template is the safe default render invocation): this is its validating task. If the evaluator's matrix steps 3–5 passed on `twentytwentyone`, flip to `Confirmed`. Fill Validated When (`pds-2-5`, date), Validation Method (the agent-browser matrix on a stock classic theme: install, front-end render, live preview via the assigned template, removal), and Outcome (cite the steps). If they failed, flip to a terminal `Refuted`/`Revised` with the counter-evidence.
  - **A4** (two self-contained sections are convincing): this is its validating task. Flip to `Confirmed` on the step-3 render (both roots, hero image, no errors) and the step-4 live preview, citing the screenshot paths. If the render was broken, flip to a terminal status with the evidence. The aesthetic judgement is the maker's at the phase review; say so in Outcome.
  - **A1** (theme writes via `WP_Filesystem` are directory-acceptable): flip to `Confirmed (code-side); closed-with-deferral (human review → Phase 6)`. Validated When is `pds-2-5`. Validation Method covers WP_Filesystem-only writes, the explicit action, read-only and block-theme degradation, and full reversal. Outcome states that the wp.org human review in pds-6-3 is the remaining dimension.
  - **A3** (guarded `page.php` edit passes human review): leave it `Pending`. The edit is proven only in PHPUnit (pds-2-3), it was correctly not offered on `twentytwentyone`, and its validating step is the human review (pds-6-3). Write that deferral rationale into the row so it does not read as forgotten.
  - **A5, A6, A7**: unchanged, each with a reason.

  After editing, run `git diff -- .context/praxis/specs/plugin-directory-submission/spec.md` and quote the changed rows in the handoff. A disposition narrative claiming a row was updated must be accompanied by the corresponding `spec.md` diff; do not describe an AVL update you have not written to the file.
- **Step 3b (coordination notes)**: sweep `rg -n 'COORDINATION-NOTE \(open\): \[pds-2-[1-4] → pds-2-5\]' .context/praxis/specs/plugin-directory-submission/progress/`. For each note addressed to this task that the diff resolves, flip it in place at its source to `(closed: pds-2-5)` and record the flip. Re-carry any you cannot close. Emit new open notes for anything deferred, including, if the generator's copy references docs pages that do not exist yet, `[pds-2-5 → docs-site] first-run install docs page (what the install writes, removal, read-only degradation) (deferred: nested docs-site repo)`. Self-grep and record the count.
- **Step 4 (deviations)**: record each deviation the generator reported, per the template. The optional trailing constructor arguments, the showcase-import guard, rollback on import failure, and evaluator-only full-matrix browser testing are prompt-prescribed, not deviations.
- **Step 5 (diagram): author `.context/praxis/diagrams/architecture/first-run-install-flow.md`** (new). This is the diagram the plan assigns to this step. Use `.context/praxis/templates/diagram.md` for the frontmatter: `status: implemented`, `spec: plugin-directory-submission`, `tasks: [pds-2-1, pds-2-2, pds-2-3, pds-2-4, pds-2-5]`, and a changelog entry. Model the prose and shape on `.context/praxis/diagrams/architecture/wordpress-integration-bridge.md`. Draw one mermaid flowchart (or a flowchart plus a sequence diagram) showing:
  - the unconfigured empty state → `StarterInstaller::plan()` (items, `page.php` offer, blockers) → the confirmation screen (or the blocked branch → the create-config form);
  - Confirm → `admin_post_sek_install_starter` → `install()` (WP_Filesystem writes, `sek.yml` → `.sek.yml`, backup + optional `page.php` edit, manifest option) → `DemoImporter::import(DemoDescriptor::starter())` with the bundled `ConfigLoader(starter, 'sek.yml')` → `recordPageId()` → redirect (the ConfigLoader freshness reason);
  - the front end through `sek-starter-template.php` → `sek_render_sections()` → `SectionRenderService::renderPage()` (classic default; the wrapper and preview ids);
  - the preview through `PreviewController` honouring the assigned page template;
  - removal: `uninstall()` (hash-checked deletes, `page.php` restore) → `remove(starter)`.

  Take node names from the code as it now exists (read the handoffs and the live files); do not copy them from this list blindly. Record the new diagram in the handoff, and add it to this task's `diagrams` array in `tasks/index.yaml`.
- **Step 6**: commit type `feat`. Example: `[pds-2-5]: feat - Add the first-run install admin flow with confirmation screen and removal`. The body names the AVL flips and the new diagram.

## Output

Return the documentation-result handoff per `.context/praxis/templates/handoff/documentation-result.md`, and write a process reflection to `handoffs/process-reflection-documentation.md`.
