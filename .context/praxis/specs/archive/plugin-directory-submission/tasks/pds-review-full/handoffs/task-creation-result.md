# Task Creation Result — pds-review-full

## Task overview

- **ID:** pds-review-full
- **Title:** Full-spec review
- **Phase:** 999 (spec closure)
- **Type:** review task (review-pipeline shape)
- **Dependencies:** pds-1-review, pds-1.5-review, pds-2-review, pds-2.5-review, pds-3-review, pds-4-review, pds-4.5-review, pds-4.5-re-review, pds-4.5-re-review-2, pds-5-review

This is the holistic closure gate for `plugin-directory-submission`. It covers Phases 1–5 plus the 1.5, 2.5 and 4.5 review-fix phases. Phase 6 was superseded on 2026-10-13 by the `go-live` spec and is reviewed only for the integrity of its supersession. On pass the review hands off to `pds-final`, which moves the spec to `completed.yaml`; this task does not close the spec itself. The dependency list was corrected at authoring with the human's approval: `pds-6-review` (superseded) was dropped, and `pds-2.5-review`, which the original list omitted (as recorded at the pds-5-review gate), was added.

## Template catalogue patterns referenced

- **Base pipeline:** `templates/base/review-pipeline.yaml`.
- **review/prompt.md** adapts `templates/review/full-spec-review.md`. The approach is adapting, with `ms-review-full` (marketing-site, revised through three review gates) as the structural model. The spine and pre-spine headers are deferred to the base template. Context Loading step 6 is replaced by a two-repository enumeration (monorepo plus the docs-site slice) with per-repo out-of-pipeline sweeps. The appendix carries eight subsections (A–H). H, supersession integrity, is new relative to the precedent.
- **review/human-decision.md** adapts `templates/review/human-decision.md`, with the three gates intact and seven closure sign-offs (six at first authoring; unrun-gate resolution was added at the review gate). The live-regression sidebar is adapted to this spec's browser evidence (the Phase 2 install matrix and the Phase 4.5 live saves) and to the pds-5-2 change that postdates it.
- **review/review-fix.md** adapts `templates/review/review-fix.md` with the two-repository commit model, the closure register model, the phase-998 Task Creation Path for non-trivial fix-now notes, and a self-run gate set for product changes.
- **documentation/prompt.md** adapts `templates/documentation/review.md`.

## Validations rationale

`validations: []`. This is a review task, and its gates run inside the review prompt (appendix G) and, if product files change, inside review-fix. That matches every prior review task in this spec and the closure precedents.

## Prompt design choices

The prompt is optimised for one risk the precedents did not have: a superseded phase that owned real work. Every Phase 6 item must leave closure with a live owner. Eleven of the 18 live notes (`session-032.md:107-117`) name pds-6-* owners that no longer exist, and the AVL rows A1, A3, A5 and A7 point at Phase 6. The review therefore verifies go-live's absorption against go-live's own task index and plan rather than trusting the mapping, and proposes a per-successor-owner merge so that note bodies are never rewritten. Items that go to the not-yet-created wp.org-submission spec have no home other than this spec's `follow-up.md`, which is why appendix F is load-bearing here.

The seven notes addressed to this review (`session-032.md:118-124`) each get a close, defer or fix-now recommendation and a human sign-off. Fix-now beyond a trivial edit creates a phase-998 closure-fix task, rather than letting review-fix patch the config editor's transform pair unreviewed (the Phase 4.5 history shows why).

The re-proof list copies the exact commands and expected values from `reviews/phase-5-review.md` § Validation Results, so a regression since Phase 5 is visible row by row. The flag-free `check:package` red is pre-classified as expected and owned, conditional on appendix H confirming gl-1-2 owns it.

No static context files were created. The prompt names every file and command it relies on, with runtime-read instructions.

## Concerns and risks

- **Stack availability.** The re-proof needs the Docker stack. The prompt requires unrun gates to be marked, not faked. A down stack weakens the closure certification.
- **Register size.** Eighteen live notes, plus many superseded copies in older sessions, make appendix D and the review-fix flips the largest part of the work. The merge model reduces the new tokens to roughly two, but the flip count stays high.
- **Cross-spec edit.** Sign-off 4 may add one entry to go-live's `spec.md`, which belongs to another active spec. The edit is scoped to one new entry, following the precedent of ms-review-full editing this spec's inbound section.
- **AVL honesty.** A3 has PHPUnit-only evidence and A5 has none in this spec. The terminal text is a judgement call, deliberately left to the reviewer's proposal and the human's sign-off. The prompt lists candidate shapes, not a prescription.
- **Path preflight.** Every repo path the prompts reference was checked at authoring with `ls`: `scripts/check-package.mjs`, `scripts/package-free.mjs`, `scripts/plugin-check.sh`, `FREE/includes/AdminPages.php`, `StarterInstaller.php`, `ConfigFileManager.php`, `FREE/readme.txt`, `section-editor-kit.php`, `tests/e2e/fixtures/sections/kitchen-sink-free.yaml`, `build/section-editor-kit.zip`, both precedent `follow-up.md` files, and both architecture diagrams. The go-live task ids gl-1-2, gl-4-5 and gl-7-3 were checked as well.

## Revision 1 (create-next-tasks review gate, human: fix all until APPROVE)

The phase review returned "minor issues" (M1–M8, L1–L12; no High), and all of them were applied.

The largest design change is the register model. The first draft let review-addressed notes that the human deferred stay `(open)` at `session-032.md` under the tag `→ pds-review-full`. That task will have passed by then, and the review prompt itself calls a dead-owner note a finding. Every live note now ends either closed or re-addressed into a closure token. There are up to three tokens, one per successor owner (go-live, the future wp.org-submission spec and the product backlog), plus one per phase-998 task. Every re-addressed copy flips to the single merge text. The `[ms-6-2]` inbound anchor flips by default, because kept `(open)` it would name a closed spec. Copies are now found per note, by tag plus a body keyword, because three tags each cover two notes. `[ms-6-2]` is searched by its bare id, because its older copies use shorter tags.

A7's `Outcome` cell embeds a token citation. That citation stays byte-for-byte while the surrounding prose is reworded, and the documentation step's "no Phase 6 target" check exempts it. Gates the review itself could not run are now marked `UNRUN`, block an APPROVE recommendation, and get their own sign-off (7). The documentation step fails the task if one stays unresolved. The browser spot-check was corrected for the free dev site, where the empty state never renders: it checks the starter screen by direct URL, and the config-editor check is load-only. The prescribed AVL lesson is now cited where its split-evidence pitfall arises, and the stale `meta.notes` entry in `tasks/index.yaml` was updated.

The Lows tightened facts and wording:

- the token-pointer claim and the out-of-pipeline sweep's expected `[ce]` commits;
- the removed drift sentence;
- commit subjects within 72 characters;
- the APPROVE sentence;
- the sweep labels;
- the Phase 5 baselines and the `/tmp/pcp-sek-core-check` teardown control;
- the re-derive clause if go-live product commits land first;
- named template paths;
- the phase-998 bookkeeping (a `meta.phases` entry, `total_tasks`, and a re-proof in `pds-998-review`);
- a Spec Fidelity check of the phases table's Status column.

## Revision 2 (second review gate, human: fix all until APPROVE)

The second review returned REQUEST_CHANGES (M1–M4 plus Lows; no High).

The most important correction reverses part of revision 1. `spec.md:184` quotes the `[ms-6-2]` token as the location of marketing-site's live copy, so it is a citation of another spec's register, not this spec's anchor. Flipping it would make `spec.md` false. It is now kept byte-for-byte, with an approved ownership sentence appended. Teardown checks now run through the free-site containers, where the harness's `/tmp` paths and database actually live. A retry after the unrun-gates path verifies the existing closure tokens instead of redoing the register.

The Lows tighten wording and coverage:

- `b2f1d58`'s characterisation;
- list-embedded older copies;
- widened product-path checks;
- gl-5-2 as a candidate owner;
- red main-thread re-runs;
- durable waiver records;
- BLOCK routing per the pipeline YAML;
- the ledger-facet lesson citation;
- a `project-plan.md` banner assessment;
- diagram paths.

## Revision 3 (third review gate, human: fix all until APPROVE)

The third review found no High and asked for changes in two places. The first was the retry path that revision 2 added. Every step now reads the highest-numbered handoff of each step and writes its own iteration number. A retry cites the session that already holds the closure tokens. The canonical report stays complete rather than gates-only. Appendix G records the HEAD it ran against, so a retry knows whether a full re-proof is needed. The second was a false claim: go-live's gl-final is planned to write a follow-up stub for the future wp.org-submission spec. The review now weighs gl-final as the actor for that closure token and connects the two records.

The Lows:

- remove the last "inbound anchor" wording;
- split review-fix's register handoff into a counted `### Tokens` sub-section and an expected-sweep sub-section;
- have a phase-998 task close the token naming it;
- give waivers a fallback home;
- treat concurrent go-live edits as an environment signal;
- classify later `[ce]`/`[gl-*]` commits;
- polish the plugin-check exit codes, the baseline column, the 998 `next_task` route and the "fix all" provenance.

## Revision 4 (fourth review gate: review recommended APPROVE, human: fix all Lows)

All twelve optional Lows were applied. Four tighten the retry path:

- **Attempt matching:** a review-fix handoff counts only if it belongs to the current attempt, by its position in `handoffs/index.yaml`.
- **Empty unrun section:** an "Unrun closure gates" heading with nothing under it no longer fails the task.
- **Re-proof trigger:** the retry decides on a full re-proof by comparing product content, not HEAD (which always moves because the orchestrator commits on failure).
- **Retry detection:** it needs an earlier review-fix handoff, and reads the session number from the merge flip text.

The rest:

- one handoff-numbering rule;
- a documentation BLOCK path that expects the pre-closure state;
- spot-check option (c) reworded so it no longer collides with Decision 1 BLOCK;
- the gl-final line in review-fix's go-live pointer;
- product-path sweeps that cover every non-`.context` path;
- appendix F's session reference computed rather than hard-coded;
- small text fixes;
- a requirement that each closure token names who closes it once its work lands.

## Revision 5 (fifth review gate, human: fix all)

The fifth review found one regression from revision 4. The monorepo out-of-pipeline sweep combined `. ':!.context'` with the spec-tree path in one pathspec. Git applies a `:!` exclude after every positive match, so the spec tree silently dropped out. That was verified live: the combined command printed nothing, while the spec-tree path alone printed `31a93f9d` and the five `[ce]` commits. The sweep is now two commands, the spec-tree one with its own positive control, and the prompt warns against combining them.

The Lows:

- the BLOCK documentation path sets `next_task: pds-review-full` explicitly;
- the retry session lookup uses `rg --no-filename`;
- the retry sweep compares against the current attempt's appendix D;
- the lesson facet is cited by its real name (the ds-9-review sharpening).

## Revision 6 (sixth review gate: review recommended APPROVE, human: fix all Lows)

The documentation step's commit body now states the real `next_task` outcome on every path. The BLOCK sweep baseline (the pre-closure register) moved into step 3, so a BLOCK that coincides with an unresolved gate no longer reports the 18 open notes as gaps. The go-live-landed check also looks at docs-site, where go-live will change the docs-gate baselines. The re-proof section points at the retry paragraph before any gate runs. The product diff size is stated accurately.

## Revision 7 (seventh review gate: review recommended APPROVE, human: fix all Lows)

The out-of-pipeline section no longer calls `b2f1d58` and the Phase 2–5 `[ce]` commits unreviewed. pds-4-review's own sweep had already reviewed `b2f1d58`, so the closure check on it is drift-only, and the commits no review has seen are `31a93f9d` and `54182e62`. The BLOCK expectation for the AVL check moved into documentation step 6, matching the revision 6 sweep-baseline move. Both shorthand `config/commands.json` references now use the full path.
