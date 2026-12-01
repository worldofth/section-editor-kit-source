# Generator Prompt — skt-final (Spec completion admin)

You are a generator implementing the final closure step of the `starterkit-themes` spec. The full-spec review (`skt-review-full`) has APPROVED. Your job is the mechanical bookkeeping that closes the spec: append a completion entry to `completed.yaml`, remove the entry from `active.yaml`, and write a `## Closure Disposition` section into the spec's `spec.md`. No code changes, no SKILL edits, no framework/template edits, and no diagram edits (this spec authored no prescriptive diagram — there is no status flip at any step of the closure).

Working directory: `/data/projects/wp-component-editor/`.

## Your Task

Three file edits, in this order:

1. **Append a completion entry to `.context/praxis/specs/completed.yaml`** for `starterkit-themes`, following the canonical recent-completion shape.
2. **Edit `.context/praxis/specs/active.yaml`** to remove the `starterkit-themes` entry (the entire YAML map item under `specs:`).
3. **Append a `## Closure Disposition` section to `.context/praxis/specs/starterkit-themes/spec.md`** recording the closure outcome — that all nine Assumption-Validation-Log rows A1-A9 closed Confirmed on live evidence, and that Phase 8 left two standing live deployments.

The order matters for steps 1-2: write the completion entry first, then remove from active, so the spec stays discoverable in at least one index if either step fails.

## Ground The Closure In The Review Outcome (read first)

Before editing, read these to ground both the `completed.yaml` summary and the `## Closure Disposition`:

1. `.context/praxis/specs/starterkit-themes/reviews/full-spec-review.md` — the closure review's verdict and, critically, its **Appendix F (AVL Closure Disposition)** and **Appendix C (Acceptance-Criteria Closure Re-Affirmation)**. Appendix F is the authoritative source for the closure disposition you write in step 3 — transcribe its grounded verdicts, do not invent dispositions.
2. The latest `.context/praxis/specs/starterkit-themes/progress/session-*.md` (the `skt-review-full` documentation session) — for the recorded APPROVE date, the human's three-gate decisions, the green-gate results, and how the live-regression sidebar was resolved.
3. `.context/praxis/specs/starterkit-themes/spec.md` — Problem Statement, Architecture Overview, Acceptance Criteria, the `### Assumption Validation Log` (an H3 under `## Epistemic Humility`), Review Triggers.
4. `.context/praxis/specs/starterkit-themes/tasks/index.yaml` — `meta.deviation_tracking` (`current_count`, `tasks_with_deviations`) and phase/task status.
5. `.context/praxis/specs/starterkit-themes/progress/index.yaml` — `total_sessions`.

## Step 1: Author the Completion Entry

Read `.context/praxis/specs/completed.yaml`. The file is a **flat YAML list at root level** — no top-level `specs:` key; each entry is a `- name: ...` map. (This is DISTINCT from `active.yaml`, which does carry a `specs:` key — do not assume the two files share a structure; mirror each file's observed shape.) The recent full-shape entries (near the END of the file) carry `name / path / status / completed / summary`; the older entries near the top carry only `name / path` because they were bulk-archived.

Use the **`frontend-flow-restructure` entry as the canonical reference** — it is the most recent full-shape in-place closure (the last entry in the file), and it uses the in-place `path: .context/praxis/specs/frontend-flow-restructure` convention (recent completions stay in-place; only older specs were bulk-moved to `.context/praxis/specs/archive/` in a separate housekeeping pass). Mirror its key set and `summary` shape. (If for any reason that entry is not present, fall back to the `frontend-quality-floor-and-budgets` entry — the previous full-shape sibling closure — and confirm the in-place path convention.)

The entry uses the five keys `name / path / status / completed / summary`. **The `path` field points at the in-place spec directory `.context/praxis/specs/starterkit-themes`** — NOT an archive path, and NOT `.../spec.md` (active.yaml points at the spec file, but the completed.yaml convention points at the directory). Set `status: completed` and `completed:` to the APPROVE date recorded in the `skt-review-full` documentation session (today's date if that session recorded closure today).

Compose the `summary` as a `>-` folded-block scalar (newlines collapse to spaces; blank lines separate paragraphs), matching the density of the `frontend-flow-restructure` reference entry. Ground it in the sources above and cover:

- **What the spec built**: the "kitchen-sink for humans" — two downloadable WordPress teaching themes (`starterkit`, Sage/Blade; `starterkit-classic`, plain PHP) rendering the same twelve-section "Fieldwork" showcase of SEK's field vocabulary through two engines, explicitly copy-and-own teaching artefacts, NOT a production theme. Name the enabling engineering: field re-tiering (eight clean feature-flag flips + the ported `/sek/v1/shortcodes/registered` shortcode route freeing nine field types, `global-section` staying premium); the runtime Google Maps key (editable setting -> runtime `CmsData` -> `GoogleMapsProvider`, no key ever shipped); the theme-agnostic preview seam (the `SectionRenderService::callView` classic include branch + the `PreviewController` full-page `load_template` branch + the theme-registered render-mode filter + the five-part traversal gate); the Tabler svgstore sprite + `icon()` helper; and the optional demo-content importer.
- **Phase-by-phase outcomes**: one or two sentences per phase — 1 field re-tiering; 2 runtime Maps key; 3 theme-agnostic preview; 4 canonical vocabulary + shared assets (block 12 reworked to drop `global-section`); 5 Sage/Blade starter kit (twelve sections + cta, comment convention established); 6 classic PHP starter kit (the live conformance crucible of Phase 3); 6.5 teaching-voice header comments; 7 demo-content importer; 8 live starter-kit deployment (themes renamed fieldwork->starterkit, two sites provisioned and LEFT STANDING) — naming deliverables and any significant finding.
- **The cross-engine parity contract**: one canonical vocabulary rendered twice — the two themes share identical field definitions, data-shape header comments, and Tailwind markup, differing only in render idiom; the thirteen template pairs (twelve sections + `cta`) certified byte-symmetric in field access at closure (Appendix B), the culminating instance of `cross-source-schema-parity` (weight 5).
- **Behavioural / browser validation outcomes**: the live `agent-browser` road-tests across Phases 5/6/8 (both themes render the showcase against the pinned designs; classic preview at parity with Sage; traversal vectors rejected live; static-map network-free in both engines) per `live-user-reproductions-belong-to-agent-browser-not-playwright`; and that the code gates (`make test` for BOTH PHPUnit suites, `type-check`, `lint`, `test`, `build:free`, `build:premium`, `lint:config`) were re-confirmed green at HEAD by the full-spec review.
- **Assumption Validation Log closure**: **all nine rows A1-A9 Confirmed** on live evidence (validated across Phases 2/3/5/6/8) — state this plainly as the clean-close outcome. Name a few load-bearing confirmations: A1 (theme-registered render-mode filter, Sage unregressed), A3 (two-engine parity via parallel hand-authoring), A4 (static-map no-key render), A7 (runtime Maps key), A8 (block 12 holds with `global-section` removed).
- **Quantitative deliverables**: two themes, the plugin engineering surface (field re-tiering + shortcode route + preview seam + importer), the icon build-script repoint, total sessions (read `total_sessions`), and the deviation count — report it honestly and ground it in the review's reconciled figures, NOT the raw meta field: `meta.deviation_tracking.current_count` is `0` because every recorded deviation is `budget_counted: false` (pre-approved design/infra decisions settled at task-creation time, or forced mechanical follow-on fixes), as adjudicated by the review. Do NOT quote the `tasks_with_deviations` meta list as the deviation breadth — it is stale; use the review's RECONCILED deviating-task count (the actual set of tasks with non-empty `deviations:` arrays). If the review flagged the meta-counter drift, note it was a bookkeeping observation, not a scope-integrity problem.
- **Full-spec review outcome**: the APPROVE verdict and the Appendix A-F highlights (dual-write sweep PASS across the nine phase reviews incl. 6.5; cross-engine parity + preview-seam + free-tier self-consistency PASS; Acceptance Criteria MET; rename-completeness reconcile clean with zero `fieldwork*` residue outside the fictional demo-company copy; both live deployments standing/seeded/rendering; all-A1-A9-Confirmed AVL disposition). Note there was NO diagram-status flip (the spec authored no prescriptive diagram).
- **Lessons / template impact**: any lesson or template-catalogue change the review-fix landed — read the review-fix handoff / latest session to confirm what actually landed (likely none on a clean APPROVE).

Edit `completed.yaml` to append the new entry after the last existing entry. Preserve the file's structure (a flat YAML list at root level — no top-level `specs:` key; each entry is a `- name: ...` map). Verification after writing: `rg -F 'starterkit-themes' .context/praxis/specs/completed.yaml` returns >= 1 match.

## Step 2: Remove the Entry from active.yaml

Read `.context/praxis/specs/active.yaml`. `starterkit-themes` is the ONLY entry under `specs:` (it carries `name / path / status / plan / summary`, with a multi-line folded summary). Edit the file to remove the entry entirely — every field and the whole folded summary block — leaving the file with `specs: []` (an empty list under the `specs:` key) and the top-of-file comments preserved. Do NOT delete `active.yaml` itself. Verification after editing: `rg -F 'starterkit-themes' .context/praxis/specs/active.yaml` returns 0 matches.

## Step 3: Write the Closure Disposition into spec.md

Append a new `## Closure Disposition` section to the END of `.context/praxis/specs/starterkit-themes/spec.md` (after the `## Review Triggers` section). This durable in-spec record exists because — per lesson `spec-trajectory-decisions-in-spec-durable-records` — a closure decision that lives only in a review handoff or a progress session is invisible to any future reader of `spec.md`. Draw the content from the full-spec review's Appendix F — do not invent dispositions; transcribe the review's grounded verdicts.

The section must state, in flowing prose:

- The closure date and that the spec closed following `skt-review-full`'s APPROVE verdict (cite `reviews/full-spec-review.md`).
- That the Acceptance Criteria were re-affirmed MET at closure (Appendix C), with the code gates (`make test` for both PHPUnit suites, `type-check`, `lint`, `test`, `build:free`, `build:premium`, `lint:config`) green at HEAD.
- That Phase 8 left two STANDING live deployments — the free site (`starterkit-classic`, no build) and the premium site (`starterkit` Sage, built) — each importer-seeded and rendering the twelve-section showcase, verified via `agent-browser` (Appendix E), with the fixture-isolation discipline deliberately inverted from Phases 5-7 because the standing sites ARE the deliverable.
- The AVL closure disposition: **all nine rows A1-A9 Confirmed** on genuine live evidence, validated across Phases 2/3/5/6/8 — state plainly that this spec closes with every assumption resolved (no Pending-by-design rows), and name the confirming evidence at a high level (the two-engine parity certified byte-symmetric; the render-mode filter + traversal gate exercised live; the runtime Maps key + static-map no-key render proven in both engines; block 12 viable with `global-section` removed).
- That the spec authored NO prescriptive diagram, so the closure carried no diagram-status flip.

Do NOT alter the existing Assumption Validation Log table rows (the per-phase documentation steps already set them to Confirmed); the Closure Disposition is a new prose section that *references* them, not an edit to them.

## What You Do Not Do

- Do NOT edit any product code — the plugin (`src/`, plugin `includes/`), the two themes under `site/web/app/themes/`, the build scripts, `package.json`, or `.context/praxis/config/commands.json` — the spec deliverables are frozen.
- Do NOT edit any diagram — this spec authored no prescriptive diagram and the closure has no status flip.
- Do NOT edit `tasks/index.yaml`, `progress/index.yaml`, or any session / review / handoff file — the documentation step owns those updates. (Your only `spec.md` edit is appending the `## Closure Disposition` section; do not touch the AVL table or any other section.)
- Do NOT run `git add` or `git commit` — the orchestrator handles all commits after the pipeline completes. Do NOT move the spec directory to `archive/`.

## Output Format

After completing the three edits, write a generator-result handoff to `handoffs/generator-result.md` per `.context/praxis/templates/handoff/generator-result.md`:

- **Files changed**: `completed.yaml` (one entry appended), `active.yaml` (one entry removed, left `specs: []`), `spec.md` (one `## Closure Disposition` section appended).
- **Verification commands run**: the two `rg -F 'starterkit-themes'` checks (completed >= 1, active = 0), plus a `rg -F '## Closure Disposition' .context/praxis/specs/starterkit-themes/spec.md` returning 1, plus a `git diff -- .context/praxis/specs/starterkit-themes/spec.md` confirming the AVL table rows were not touched (only the appended section shows as added lines).
- **Deviations**: empty — this is a mechanical admin task with no design latitude.
- **Lessons applied**: enumerate the task's prescribed `lessons` array (empty for skt-final — state the array is empty explicitly; the `spec-trajectory-decisions-in-spec-durable-records` discipline is embedded in Step 3's instruction, not prescribed via the array).

Then write a brief process reflection to `handoffs/process-reflection-generator.md` per `.context/praxis/templates/handoff/process-reflection.md` — tool-call friction only (e.g. any difficulty consolidating the summary or locating the canonical completed.yaml reference entry), not a description of what you wrote.
