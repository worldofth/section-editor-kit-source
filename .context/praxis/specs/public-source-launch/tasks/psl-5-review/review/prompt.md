# Review: psl-5-review — Phase 5 (Sites ready for launch)

**Shell hazards: read `.context/praxis/templates/shared/shell-hazards.md` with the Read tool (not `cat` in a Bash call) before your first Bash call.**

You are conducting the single-phase code review of Phase 5 of the `public-source-launch` spec.

- Spec name: `public-source-launch`
- Spec path: `.context/praxis/specs/public-source-launch`
- Phase number: `5`
- Phase title: Sites ready for launch
- Task-ID prefix for commit sweeps: `psl`
- Report output path: `.context/praxis/specs/public-source-launch/reviews/phase-5-review.md` (or `phase-5-re-review.md` if a prior report exists).
- Working directory for all commands: `/data/projects/wp-component-editor/`. Shorthands: `FREE` = `site/web/app/plugins/section-editor-kit`, `PRO` = `site/web/app/plugins/section-editor-kit-pro`, `MKT` = `marketing-site`, `DOCS` = `docs-site` (both nested repos).

The phase goal (`project-plan.md` § Phase 5): "Both sites reflect the renamed API, link to the source repo, redirect their `*.netlify.app` hosts, and are deployed." This phase put the rename on the public docs and readied both sites for Phase 6's launch blocks (`operations/launch.md` Block B needs both platform hosts redirecting first).

The tasks, as planned (verify each as found; do not assume it happened as planned):

- **psl-5-1** renamed the old-form names on docs-site pages (73 hits in 16 files at task creation), tracing each to the plugin the page documents; rewrote the download page's update section for the 1.0.1 updater; refreshed the docs-site schema copy from free's and regenerated the field reference (removing the `global-section` fragment and fixing its consumers: the catalogue entry, `generate.test.ts`, the `PREMIUM_ALLOWLIST` comment); proved by a route-list diff whether any slug changed; closed the docs stratum (`check:prefix -- --include-docs` exit 0).
- **psl-5-2** added a "Source on GitHub" link to each site's footer (the repo URL), `public/_redirects` in each site with `launch.md` Block B's 301 rule, and `actions/checkout`/`actions/setup-node` `@v5` in the marketing purge workflow, with built-output tests proved by mutants. Maker decision at task creation: no analytics or privacy-copy change (a source-link click fires `outbound_plugin_click`).
- **psl-5-3** deployed both sites through `operations/site-deploys.md` Blocks A, B, C, D and D2 (rule (i) runbook plus read-only verifier), with a pre-approved Block B step 2 variant for already-committed changes, and a verifier that read served bytes.

## Methodology and output format: follow the base template

Read `.context/praxis/templates/review/phase-review.md` and follow it in full as your methodology and output-format contract. Honour these verbatim:

- The **three-section spine**: `## Section 1: Code Findings`, `## Section 2: Lesson Recommendations`, `## Section 3: Template Catalogue Recommendations`, in that order, each equally prominent.
- The **pre-spine headers** (`## Summary`, `## Changes Overview`, `## Validation Results`, `## What's Good`) and the severity-prefixed finding IDs (`C1`, `H1`, `M1`, `L1`), with items that need no change under `### Observations (no action)`.
- The sub-headers inside Sections 2 and 3.
- The Context Loading Procedure, including the out-of-pipeline-commit sweep with prefix `psl` in the monorepo **and in both nested repos** (`git -C marketing-site log` and `git -C docs-site log`; Phase 5 commits there), the open coordination-note sweep, the AVL terminal-state checkpoint, and each task folder's task-creation-review files.
- The Lesson Alignment Verification, the AC Domain Rule, and the closing `## Recommendation: APPROVE | REQUEST_CHANGES | BLOCK (review-fix: N items, ~size)`.

Do not re-state the base template's output scaffold here. The sections below add Phase 5 focus areas on top of the spine.

Load each task's `handoffs/task-creation-result.md`, every `task-creation-review-<n>.md`, `manifest.yaml`, every generator, evaluator, runbook, verify and documentation handoff and process reflection, and its progress session.

## Decided scope: judge these as decisions, not gaps

1. Spec D5 and D6 (the mapping, the allowlist), D16 (launch scope, L-1 first); plan P8 (theme helpers take the theme's prefix); the psl-1-review M1 decision (the free-schema loss of `global-section` accepted, no Pro-side schema extension; `global-sections-authoring.mdx` documents the type in prose).
2. Task-creation decisions (maker, 2026-12-01, in the manifests): psl-5-1's scope widened to the catalogue entry, `generate.test.ts` and the `PREMIUM_ALLOWLIST` comment (consequences of the schema refresh), and `docs-check-field-reference` added; psl-5-2 links the repo URL, not the snapshot commit, adds no header social link, and changes no analytics or privacy copy (source-link clicks fire `outbound_plugin_click`, the github.com breadth accepted at go-live gl-4-1); `check-prefix` joined psl-5-2 and psl-5-3 (Phase 3 Rec 4); psl-5-3 includes Block D2 and runs Block B step 2 in a branch-only variant for already-committed changes, recorded as a pre-approved `D{n}` per site and added to the chapter.
3. The changelog's pre-rename pair stays (allowlist rule `rename-notice-old-calls`).
4. Noindex stays on through Phase 5 (`launch.md` Block B is psl-6-1's).

A decision implemented as decided is not a finding. A decision implemented wrongly or incompletely is.

**Out of scope:** noindex off, Search Console, share previews, DMARC (Phase 6); the closure re-export (psl-6-5); the free plugin's next release (follow-up.md, psl-6-4).

**Shell facts for every command below:**

- **Secrets:** never read or print the root `.env`, `site/.env` or either site's env files; never put a `.env`-touching command in a Bash call with another check; never write a value anywhere (lesson `secret-value-checks-run-in-process`). Your own sweeps use self-match-proof patterns with a run-time positive control, including webmail shapes (`evaluator/prompt.md` § Bespoke Executable Phase "Secret checks").
- The nested repos need an explicit path; hidden trees need `rg --hidden`. One scratch dir from `mktemp -d`, printed, its literal path reused. Write every downloaded body to a file before reading it (never `curl -D - … | head`).
- Live hosts: read-only GETs only. No push, deploy, workflow dispatch or account action. GitHub: anonymous reads of public repos only (`gh` is not installed here, and the two site repos are private, so their Actions runs are not readable by an agent; never a token write).

## Phase 5 focus areas (fold into Section 1 findings and the appendix)

- **Every gate, re-run independently.** In each site: `npm run type-check`, `NO_COLOR=1 npm test`, `npm run build` (docs also `npm run check:field-reference`); at the root: `npm run check:docs-links`, `npm run check:prefix -- --include-docs`, `npm run check:prefix`, `NO_COLOR=1 npx vitest run scripts/check-prefix-sweep.test.ts`. Compare with the evaluators' and verifier's recorded values. After the builds, each site's `git status --porcelain` is empty (the kit ZIP and `_generated/` fragments fresh; prove the ZIP by content with `KIT_ZIP_OUT_DIR`, never by overwriting it).
- **The docs rename is true** (lesson `trace-docs-claims-per-execution-path`, facets (a) and (d)). Independently of psl-5-1's tables: list every distinct renamed identifier on docs-site (`git -C docs-site diff <docs_head_before>..origin/main -U0`, with `<docs_head_before>` from psl-5-1's generator-result header, `4854cb1` at authoring; extract names with the regex psl-5-1's evaluator prompt uses, which also matches `_sekeditor_data`, `sekeditor()` and `SEKEditorPro\`), find each one's executing definition where its `mapping.yaml` row says (free-row names in `FREE`, Pro-row names in `PRO`, theme helpers in the theme's `helpers.php`, REST routes via `register_rest_route`), and record the count defined. A name with no definition is High. The prefix follows the mapping row, not the page (a Pro page may name free's `_sekeditor_data`); for REST routes only, a route a Pro page documents must be one Pro registers, and the reverse, else High. Re-trace the download page's update section along the reader's steps against `FREE/includes/Updater/GitHubUpdater.php`. The `demo-sections.mdx` quote equals `StarterInstaller::PAGE_PHP_REPLACEMENT`.
- **The schema copy and the field reference.** `cmp` the docs-site copy with free's committed schema (0); no fragment, import or anchor names `global-section` except the catalogue's prose entry and `global-sections-authoring.mdx`; the catalogue entry obeys the tier-badge discipline (`generator/product-docs-content.md` Discipline 4); the replacement test in `generate.test.ts` is proved by one mutant per attribute (lesson `one-mutant-per-asserted-attribute`).
- **The slug answer.** Re-derive the route lists (a build of docs-site at `<docs_head_before>` and at `origin/main`, each in a scratch copy made with `git -C docs-site archive <commit> | tar -x -C <dir>` plus a copied `node_modules`) and `diff` them; any changed route has a working redirect on the live host (first hop `301`, final `200`). Record the spec open question's answer with this evidence.
- **The source links and L-1, live.** Run `operations/launch.md` Block B's precondition fence verbatim from a file (`bash <file>`): it must end `PRECONDITION: both platform hosts redirect`. Follow a deep path on each platform host (`:splat` kept, final `200`). On each host, walk the served `/` and two inner pages: the footer region (quote-tolerant; Netlify re-quotes attributes, lesson `deployed-html-is-the-hosts-rewrite`) holds exactly one link to `https://github.com/worldofth/section-editor-kit-source`, which answers `200`. The purge workflow's runs are not readable by an agent (the repo is private, `gh` absent): quote psl-5-3's `mkt_purge_workflow_last_run` record line, confirm the deployed workflow names `@v5` for both actions (`git -C marketing-site show origin/main:.github/workflows/purge-form-submissions.yml | rg -n 'uses:'`), and, if no `@v5` run is recorded yet, ask for the maker's read at the human-decision gate (a sign-off point below); none yet is an observation, not a finding.
- **Committed equals live, both sites** (lesson `live-checks-read-served-bytes`; `evaluator/prompt.md` § Live served-bytes comparison). Each host serves `origin/main` of its repo: the stripped text of the home page and the pages Phase 5 changed (marketing `/` and `/privacy/`; docs `/`, `/changelog/`, `/getting-started/download/`, `/reference/field-types-catalogue/` and every psl-5-1 rename page) equals a fresh local build, `diff` exit 0. The live kit ZIP's sha256 equals the committed file's. Both custom domains still send `x-robots-tag: noindex`.
- **The analytics breadth and the privacy wording.** Read both analytics listeners and `MKT/src/pages/privacy.astro`. State whether each privacy sentence about GitHub clicks and github.com cookies is true for the source link as served, and whether the event counts in the analytics are now ambiguous between downloads and source visits. This is a sign-off point (below), not a finding, unless a served sentence is false.
- **The chapter** (lesson `runbook-corrections-follow-the-record`). `operations/site-deploys.md` as psl-5-3's documentation step left it: every `## Chapter corrections` line and `D{n}` in psl-5-3's runbook-results is applied (compare the record's lines with the chapter's current text); the Block B step 2 variant fence equals the fence the runbook-result quotes as run; `unrun_blocks` lists only blocks whose current text has not been followed; the `operations/README.md` row equals the frontmatter; the block contract holds (`evaluator/prompt-markdown-only.md` § Phase Rb: extraction, `bash -n` with placeholders swapped, the irreversible-verb sweep, no early-exit reader).
- **Repo state and authorship.** Both site repos on `main` = `origin/main`, no stray branch locally or on `origin`, clean trees; every non-merge commit deployed in Phase 5 carries the noreply author and committer (`git -C <site> log --no-merges --format='%ae%n%ce' <origin_main_before>..origin/main`, with psl-5-3's `mkt_origin_main_before` and `docs_origin_main_before`; count by domain only; print no address; a route-1 merge commit is GitHub's and excluded by `--no-merges`). The deployed range includes earlier tasks' commits (psl-2-5, psl-2-6, psl-3-5, gl-review-full); check the `[psl-5-<n>]` subject prefix only on the commits Phase 5 tasks wrote (psl-5-1's and psl-5-2's).
- **Nothing private.** A self-match-proof shape sweep (tokens, `@tom[-]hopkins`, webmail shapes) with a planted control over every Phase 5 task folder, the progress sessions Phase 5 wrote, `operations/site-deploys.md`, the Phase 5 diffs of both site repos, and the served text you fetched. A hit in a published page is Critical (presented first at the gate).
- **AVL** (lesson `flip-avl-row-at-validating-phase-not-closure`). No row was planned to flip in Phase 5. Confirm A1 to A8 unchanged by Phase 5 (`git log -p` over `spec.md` for Phase 5 commits), and state whether the docs stratum reading clean adds evidence A3's row should cite (a Low at most; A3 is terminal).
- **Coordination notes.** When this review was authored (2026-12-01) the newest register (`progress/session-033.md`) held open notes addressed to psl-5-1 (five: the download page, the schema copy, the six old-name pages, the old REST namespace, the docs stratum) and psl-5-2 (one: the source repo URL), plus notes to psl-6-4 (follow-up.md), psl-6-5 and the maker (a diagram render). Phase 5 may add notes to psl-5-review and psl-6-1. Sweep `rg -n 'COORDINATION-NOTE \((open|closed)' <the newest session file> .context/praxis/specs/public-source-launch/spec.md` (find the newest in `progress/index.yaml`; sweep older sessions only to resolve a citation) and record each note's disposition as found, without assuming a state. Confirm every note addressed to a Phase 5 task is closed or explicitly re-carried, and disposition any note addressed to this review.
- **Deviation budget.** Reconcile `meta.deviation_tracking` in `tasks/index.yaml` against every Phase 5 task's `deviations` (the two psl-5-3 variant lines pre-approved, `budget_counted: false`). State whether the review trigger "three or more tasks deviate from plan" fired in this phase.

## Phase 5-Specific Analyses (appendix: after Section 3, before the Recommendation)

Add this under a single `## Phase 5-Specific Analyses` header, per the base template's appendix pattern. The three-section spine stays dominant.

### Appendix A: Phase 5 closure under the AC Domain Rule

Give MET, UNMET or MET-PROVISIONALLY for each, enumerating the domain from the live tree or the served hosts, with the command and member count beside each verdict:

- **(a) The Phase 5 goal**, clause by clause.
- **(b) Spec § Requirements → "Sites and launch"**, bullets 1 to 3 ("Docs-site reflects the renamed API; any changed page slug redirects; `check:docs-links` and docs-site's own tests pass"; "Both sites link to the source repo, and the README links back"; "Both `*.netlify.app` hosts redirect to the custom domains"). Bullet 4 is Phase 6's: name it as out of phase.
- **(c) Spec acceptance criterion 3** ("The rename sweep returns zero hits outside the allowlist, …"), now with docs-site included, judged at the deployed commits; and the Phase 5 clauses of criterion 6 ("link to the source repo, redirect their `*.netlify.app` hosts"), the remaining clauses named as Phase 6's.
- **(d) Spec Testing Strategy items for Phase 5**: the `check:docs-links` gate, and "Live checks for … each launch block, reading served bytes" as applied to the deploys. Name the handoffs that prove each.
- **(e) The spec's open question** "Whether any docs-site page slug changes with the rename and so needs a redirect": answered, with the evidence. Recording the answer in `spec.md` (the What We Don't Know bullet) is a review-fix item: list it as a Low finding with the exact wording to add, so review-fix applies it.

### Appendix B: The live sites, read from served bytes

A table of every public fact Phase 5 changed (each host's deployed commit, the footer link on each page you read, each platform host's 301 and `location`, the kit ZIP's digest, the noindex header, the purge workflow's latest run as psl-5-3 recorded it), each with the probe you ran today (or the record line, for the workflow run) and its result, so Phase 6 and the full-spec review have one place to read them.

## Recommendation

Close with the base template's `## Recommendation` and its rationale. Each of the following is REQUEST_CHANGES-or-BLOCK material, not a deferrable Low:

- a secret or personal value on a live page or in a committed Phase 5 record;
- a docs page naming an identifier the plugin it documents does not define;
- a changed slug without a working redirect;
- `launch.md` Block B's precondition script not ending `PRECONDITION: both platform hosts redirect` (Phase 6 cannot start);
- a live page whose stripped text differs from its committed build without an explanation;
- a chapter correction or `D{n}` from psl-5-3's run left unapplied.

A fix to a live site is a new site change plus a deploy (a task-creating answer: an `<id>a` change and an `<id>b` deploy, rule (i)'s pair shape), never a direct edit on a host.

Record these under a `### Sign-off points for the human-decision gate` sub-heading at the end of the Recommendation, as matters for the human rather than code findings:

- **The analytics breadth and the privacy wording** (psl-5-2's `For psl-5-review:` line): accept as is (record-only), or route an analytics or privacy-copy change (task-creating, with a rule (h) copy gate).
- **Screenshots showing pre-rename names** (psl-5-1's capture list, if any): accept (record-only), or route a reshoot (task-creating).
- **The purge workflow's first `@v5` run** (only the maker can read it, in the Actions tab): read now at the gate and record it, or carry the read to psl-6-1 or follow-up.md (a note).
- **Readiness for Phase 6.** psl-6-1 depends on this review and on Block B's precondition. State whether anything must land first; a hold is a task-creating answer (a fractional phase 5.5 with its own review, which psl-6-1 then depends on).

## Section 2 and Section 3 considerations

Weigh these; recommend only those the phase's evidence supports, and add others you find:

- **Lesson candidates** (Section 2): whether "a regenerated artefact's removed output breaks its consumers" (the schema refresh deleting a fragment an `.mdx` imports) is a facet of `schema-generation-invariant`; whether "a deploy runbook must allow changes already committed by earlier tasks" generalises beyond `site-deploys.md`; whether the github.com click breadth (an analytics event whose host match outgrows its name) deserves a lesson.
- **Template catalogue candidates** (Section 3): whether `generator/product-docs-content.md`'s line-edit adaptation should name a **rename-pass** shape (sweep-driven, per-plugin facet (a), route-list slug proof); whether `human-gate-pipeline.yaml` rule (i) should name the stacked-commits deploy as a variant; whether create-next-tasks should probe each nested repo's unpushed commits when it authors a deploy task.

Save the report to the output path above.
