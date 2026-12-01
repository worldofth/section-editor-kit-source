# Task Creation Result — pds-2-review

## Task overview

pds-2-review is the single-phase review closing Phase 2 (First-run install). It reviews five tasks:

- the bundled starter tree (pds-2-1);
- the classic default render mode with the `renderPage()` primitive and the `sek_render_sections()` tag (pds-2-2);
- `StarterInstaller` (pds-2-3);
- the descriptor-driven `DemoImporter` (pds-2-4);
- the admin flow with its browser matrix (pds-2-5).

It checks them against spec Acceptance Criterion 3 and the A1–A4 assumption dispositions. On pass it advances the spec to Phase 3, whose packaging task depends on this review.

## Template catalogue patterns referenced

This uses the standard review pipeline, with `review/prompt.md` adapted from `templates/review/phase-review.md` as a spine-preserving overlay, mirroring pds-1-review. The three-section spine and output scaffold are deferred to the base template. Phase-2 focus areas sit on top, plus two appendices after Section 3, in the canonical appendix position. Appendix A is a first-run acceptance closure under the AC Domain Rule. Appendix B is a contract-parity table between `renderPage()` and the two theme loops. `review/human-decision.md` keeps the three gates and adds four sign-off points. `review/review-fix.md` keeps the scope-honouring clause and adds replace-not-workaround notes per finding class. `documentation/prompt.md` uses `documentation/review.md`.

## Validations rationale

Empty (`[]`), per the review-task convention. The reviewer independently runs the full gate set, both Playwright projects sequentially, Plugin Check Pass S, a throwaway-theme installer spot-run, and the core first-run browser steps, all as review activities.

## Prompt design choices

The phase carried five maker decisions taken at task-creation time, each correcting the plan after a live-code read. The review prompt lists them as decided scope, so the reviewer judges their implementation rather than re-litigating them. The focus areas target what a passing evaluator could still miss:

- residue of the old `sage` default outside the generator's sweep;
- `renderPage()` becoming a silent fork of the descent walker;
- containment and rollback gaps in a service that writes into a directory the plugin does not own;
- demo scoping leaks;
- the admin security surface.

The reviewer re-runs the core browser steps rather than trusting pds-2-5's matrix, because A2 and A4 were flipped on that evidence. The sign-off points surface the decisions only the maker can take: whether the sections look convincing, whether to keep the `page.php` path for submission, child-theme behaviour, and when to schedule the docs-site notes.

## Concerns and risks

The review is heavy: two Playwright projects, a browser re-run and a throwaway-theme spot-run. That is proportionate to a phase that changed every render path and writes into user themes. Coordination notes from Phase 2 do not exist at authoring time. The prompt names the expected ones but tells the reviewer to record what it actually finds (Step 3r). Phase 1's notes in `session-005.md`/`session-007.md` were re-carried as numbered list items, so the token does not begin the line. The documentation prompt asks for literal line-start tokens this time.

## Post-review revision (create-next-tasks phase review, REQUEST_CHANGES: fix all)

The pre-phase base commit is derived as the parent of the first [pds-2-*] commit instead of a placeholder (L10). Appendix B gains an empty-values-in-preview row (M4b). human-decision Decision 2 lists the identifier-not-line-number sharpening of mirror-canonical-persistence-write-not-post-coupled-saver as a candidate.

## Second post-review revision (create-next-tasks re-review, REQUEST_CHANGES: fix all)

$BASE is re-derived in every Bash call that uses it (N6).
