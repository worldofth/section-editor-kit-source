# Task Creation Result — wpi-1-2

## Task overview

`wpi-1-2` is the second task of Phase 1 of the `wordpress-integrations` spec. It documents the Bedrock composer-driven plugin install plus per-site WP-CLI activation flow that the predecessor task (`wpi-1-1`) just landed for Contact Form 7 and Yoast SEO. The deliverable is a single Markdown addition to `docker/README.md` — either a new H3 subsection appended to the existing "First-Time Database Bootstrap" section or a new H2 section immediately after it. The choice between the two anchor points is left to the generator's judgement and recorded as a deviation if Option B is chosen.

The task matters because the install pattern is non-obvious to a fresh-clone developer. WordPress plugins are conventionally installed through the admin UI; Bedrock projects install them through composer instead, and the activation is per-site because each Docker site has its own MySQL database. Without explicit documentation, a developer cloning the repo for the first time would either (a) try to install CF7/Yoast through the admin and end up with parallel un-tracked installs that don't survive `docker compose down -v`, or (b) ask, which is wasted ceremony. The docs make the pattern self-service.

## Template catalogue patterns referenced

The generator prompt adapts `templates/generator/general.md`. The task is a small documentation addition to a markdown file; `general.md`'s framing covers documentation alongside config files and shell scripts. The Sections-To-TOUCH / Sections-NOT-To-TOUCH discipline from the `skill-implementation.md` / `praxis-route-update.md` lineage is adapted here: the new subsection is the only addition; every other section of `docker/README.md` (Two-Site Architecture, Prerequisites, Bringing Sites Up, Per-Site URLs and Databases, the existing First-Time Database Bootstrap content, Test Invocations, Free-Site tmpfs Explanation, Worktree Development, Shell and WP-CLI Access) is preserved verbatim. This discipline gives the evaluator a concrete checklist for scope containment — the `git diff` should fall in exactly one contiguous addition region.

The evaluator prompt adapts `templates/evaluator/prompt-markdown-only.md`. The task's `validations` array is empty because the deliverable is documentation; no automated check applies. Phase S carries five sub-checks tuned to this task: diff scope, presence of the required identifiers in the new subsection (plugin slugs + make wp activation commands + composer install), Markdown structural integrity (heading inventory matches pre-edit + one new heading; code fence balance), and a predecessor reality cross-check that compares the docs' version constraint claims to wpi-1-1's actual lockfile output. Phase P verifies surrounding sections are byte-identical. Phase Po is skipped under the codified default-skip rationale for project-bound infrastructure (docker/README.md documents this project's specific Docker compose architecture). Phase Q covers five dimensions: substantive coverage of the six required points (declarations, install, activation, verification, volume caveat, version rationale), command shape accuracy (every command shown is runnable as-written), communication-style adherence (flowing prose over bullet soup), surrounding section invariance, and cross-reference accuracy.

The documentation prompt adapts `templates/documentation/standard.md`. No deviation is expected for a docs addition; if the generator surfaces an unexpected gap (e.g., docker/README.md already covered some of these points elsewhere), that surfaces as a deviation in the generator handoff and the documentation step records it. Step 3a (Assumption Validation Log audit) leaves every row untouched.

## Validations rationale

The task's `validations` array is `[]`. No source code, no tests, no build artefacts. The deliverable is markdown documentation.

`type-check`, `lint`, `test`, `build`, `php-test` — none apply (no TypeScript, no PHP source change, no build artifact).

`browser` — does not apply. The docs themselves are not in a browser-visible surface; their target reader is a developer reading the repo.

Verification runs through the markdown-only evaluator's phase set, with the heading-inventory comparison, the verbatim-grep checks for the required identifiers, and the predecessor cross-check as the structural backstop. The evaluator's Phase Q catches semantic gaps (missing points, inaccurate command shapes, dangling cross-references).

## Prompt design choices

The generator prompt is optimised for three failure modes:

1. **Predecessor reality drift.** wpi-1-1's actual composer.lock resolution may differ from the plan's hand-written expected versions (e.g., CF7 might resolve to 6.1.0 today and 6.1.1 tomorrow). The prompt instructs the generator to read wpi-1-1's generator-result handoff and the live `site/composer.json` to source the canonical entries, and to cite the durable version *constraint* (`^6.1`) rather than the resolved version. The evaluator's S5 sub-check verifies this — a docs claim that names a specific resolved version where it should name the caret range is flagged as a Q-phase finding (style, not structural).

2. **Anchor-point ambiguity.** The new content could land naturally in either of two places in docker/README.md (inside the existing bootstrap section as an H3, or as a new H2 after it). Rather than dictating one, the prompt names both options and asks the generator to choose with rationale recorded in the handoff. The evaluator does not penalise either choice; both are explicitly acceptable. This is the right default because the file's structure is well-organised already and either landing is a coherent read.

3. **Coverage gaps.** The new subsection has six load-bearing points (declarations, install, activation, verification, volume caveat, version rationale). Missing any one would leave a fresh-clone developer with an incomplete picture. The prompt enumerates them explicitly and the evaluator's Q1 check audits each. The version-rationale point is particularly easy to skip; the prompt names the CF7 ^6.1 / PHP 8.2 connection and the Yoast ^27.6 / Phase 4 connection by way of cementing the rationale.

The Boundaries section explicitly lists what the generator MUST NOT touch: `site/composer.json` (wpi-1-1 owns it), other sections of `docker/README.md`, plugin payload files under `site/web/app/plugins/`, any state-changing commands. The generator is allowed to run read-only verification commands like `make wp SITE=<site> plugin list --status=active` if their docs claim something about the live state that needs runtime confirmation.

The Predecessor Output section is concrete: the two composer entries with their constraints are quoted verbatim; the four WP-CLI commands wpi-1-1 ran are listed; the generator is told to read wpi-1-1's handoff for the captured output. This compensates for the fact that wpi-1-2's prompt-authoring happens before wpi-1-1 has actually run — the runtime read gives the executing agent the actual landed state.

The evaluator's Phase Po skip uses the codified default-skip rationale, with the project-bound exemption claim spelled out: docker/README.md is project-bound docs by design.

Context files placed in the task folder: none. The live `docker/README.md` and `site/composer.json` are the canonical references; embedding copies as static context would duplicate live files (drift risk). wpi-1-1's generator-result handoff is named in the prompt as a runtime read; copying it would risk drift if wpi-1-1 needed an iteration. `.context/praxis/config/commands.json` is named by path rather than copied.

## Concerns and risks

The principal risk is anchor-point inconsistency between the generator's docs and the file's existing structure. If the generator picks Option A (H3 subsection inside "First-Time Database Bootstrap") but writes content that doesn't read as a continuation of bootstrap steps (e.g., it opens with "Permanent plugin installs..." rather than "After the core install above..."), the read flow breaks. The evaluator's Q3 (communication style) and Q5 (cross-reference accuracy) catch this indirectly; an explicit Q phase check for "the heading and opening sentence match the chosen anchor" might tighten this further, but the existing Q-phase coverage is sufficient for a first pass.

A secondary risk is the volume-destruction caveat being overlooked. The point is genuinely important — `docker compose down -v` destroys the MySQL volume and the activation must be repeated — and is easy to skip if the generator focuses on the happy-path install. The prompt enumerates it explicitly in the "Six points the subsection must convey" list (point iv) and the evaluator's Q1 audits it.

A tertiary risk is the docs misquoting wpi-1-1's actual output. If wpi-1-1 ran into a composer prompt about `allow-plugins` and noted it as a deviation, but the docs are written assuming the happy path, the docs would mislead a fresh-clone developer who hits the same prompt. The prompt instructs the generator to "Verify reality before writing" with explicit greps against the live site/composer.json, and to read wpi-1-1's handoff. The evaluator's S5 cross-checks the docs against the predecessor's handoff. The combination should catch this.

Risk overall is low. The task is a docs addition with a clear anchor surface, a well-bounded predecessor, and an explicit six-point checklist. The Phase 1 review (wpi-1-review) will re-verify the docs end-to-end as part of Appendix B (Documentation verification).
