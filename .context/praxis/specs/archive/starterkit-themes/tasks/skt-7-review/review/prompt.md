# Review — skt-7-review: Phase 7 (demo-content importer)

You are conducting the single-phase code review for Phase 7 of the `starterkit-themes` spec. Follow
`.context/praxis/templates/review/phase-review.md` as your methodology and output-format contract —
read it in full and produce the report exactly to its structure. This prompt supplies the placeholder
substitutions and the Phase-7-specific focus areas; it does NOT restate the base template's methodology
or output format.

**Phase 7 is a routine phase-boundary review, NOT one of the spec's named Review Triggers.** The spec's
Review Triggers name "after Phase 3", "after Phase 6", "when 3+ tasks deviate", the full-spec review at
close, and user request. Phase 7 (the optional importer) has its own `requires_human_review: true`
phase-boundary review — review it as a phase-boundary gate. Note that the "3+ tasks deviate" trigger may
independently apply (the importer is design-heavy). The next AND final spec-designated trigger is the
full-spec review at close (`skt-review-full`, Phase 999).

## Placeholder substitutions

- `{{spec_name}}` = `starterkit-themes`
- `{{phase_number}}` = `7`
- `{{phase_title}}` = `Demo-content importer (optional)`
- `{{spec_path}}` = `.context/praxis/specs/starterkit-themes`
- Save the report to `.context/praxis/specs/starterkit-themes/reviews/phase-7-review.md` (or
  `phase-7-re-review.md` if a prior Phase 7 review exists).

## The spine is non-negotiable

Produce the three-section spine verbatim per the base template: `## Section 1: Code Findings`,
`## Section 2: Lesson Recommendations`, `## Section 3: Template Catalogue Recommendations`, plus the
pre-spine headers (`## Summary`, `## Changes Overview`, `## Validation Results`, `## What's Good`) and
the sub-headers inside Sections 2 and 3. The Phase-7 focus areas below are NOT spine peers — each folds
into Section 1 as a finding (or subsection) if it produces a deliverable-level finding, or routes to
Section 2/3 if lesson- or template-flavoured.

**Phase-specific appendix (permitted).** Phase 7 warrants ONE phase-specific analysis rendered as a
`## Phase 7-Specific Analyses` appendix AFTER Section 3 and before the Recommendation: an **Importer
Correctness table**. Rows are the token classes the importer seeds and remaps (`@@att:`, `@@post:`,
`@@term:`, `@@user:`, `@@menu:`); columns are: remap correct (no residual token, incl. at nested depth) /
seeded entity carries the `_sek_demo_content` marker + `_source_url` / removed by the remove action /
renders correctly with both themes active. **Scope the "both themes" column to structural + A3 evidence,
not live dual-theme screenshots.** No Phase-7 evaluator drives a live render under BOTH starter-kit
themes — skt-7-1/skt-7-2 run agent-browser on the free site with a single active theme. The
both-themes-render claim is a legitimate transitive argument: the importer is plugin-side and
theme-agnostic (it seeds theme-neutral `_sek_data`), and A3 (`spec.md`, Confirmed at skt-6-review) already
certifies the two engines render the twelve sections byte-symmetrically. Populate the column from that
structural inference + the single-theme live render the Phase-7 evaluators DID produce; a Phase-7 finding
here would only be a genuine importer defect (a theme-coupled seed, a token that resolves differently by
engine), not the absence of a dual-theme screenshot. Add a short second block beneath it for the
security-and-idempotency audit (capability + nonce present on each of the two state-changing handlers;
re-import creates no duplicates; remove is opt-in and marker-scoped) and a one-line note on static-map
no-key parity (A4) surviving the seed. The table makes the importer's correctness legible at a glance;
the per-item findings still live in Section 1. Do not let the appendix absorb spine content. (Phase 4's
appendix is the worked-example pattern.)

## Tasks in scope

- **skt-7-1** — the `\SEK\DemoImporter` service + placeholder-token `_sek_data` fixtures + the
  self-contained demo image copy + media sideload + the token→ID remap and single canonical write.
  `[php-test, browser]`.
- **skt-7-2** — the admin button (capability + nonce), idempotency markers/state, and the opt-in remove
  action wiring the service to the operator surface. `[php-test, browser]`.

Load their task-creation-result handoffs, generator/evaluator/documentation handoffs, progress
sessions, manifests, and process reflections per the base template's Context Loading Procedure. Run the
open-coordination-note sweep across the Phase 6 / 6.5 / 7 progress sessions
(`rg 'COORDINATION-NOTE \(open\)'`) and disposition each, carrying forward any still-open notes.

## Phase-7-specific focus areas (fold into the spine)

Validate each against the deliverables and the live tree; each becomes a Section 1 finding at the
appropriate severity if it fails, or a "What's Good" note if it holds:

1. **Recursive-descent remap correctness — the sharpest check
   (`section-callsites-must-mirror-reconciliations-recursive-descent`, weight 5).** Read skt-7-1's remap
   walker. Confirm it RECURSES the `_sek_data` tree by the same discriminators `descendFields` uses
   (`sections`/`children`/`tabs`) and acts on token-bearing leaves at every nesting level — NOT a flat
   top-level scan, NOT a find-paths-then-loop walker. Verify against the seeded output: grep the written
   `_sek_data` for residual tokens (`@@att:|@@post:|@@term:|@@user:|@@menu:`) at ANY depth and expect
   zero, and specifically confirm a **nested** token (block-12 `embeddedCta[0].values.*`) was remapped.
   A flat/non-recursive walker is a **High** finding even if the current fixture happens to remap fully,
   because it silently drops tokens the moment content nests deeper.

2. **The single canonical write.** Confirm the importer writes `_sek_data` **once**, mirroring
   `PostMeta` line 47: `update_post_meta($id, '_sek_data', wp_slash(wp_json_encode(...)))` — a JSON
   string, `wp_slash`-wrapped. A missing `wp_slash` (backslash loss → malformed re-read), a per-entity
   write loop, or a stored PHP array (not JSON string) is a High finding. Confirm the handoff records
   that `PostMeta::save()` is NOT reusable (the resolved open question), rather than silently omitting
   the rationale.

3. **Security — capability + nonce on every state-changing handler.** Both `sek_import_demo` and
   `sek_remove_demo` (skt-7-2) MUST verify a nonce AND enforce a capability before acting. A handler
   missing either guard is a **High** finding (a state-changing or destructive admin action reachable
   without authorization). Confirm the PHPUnit rejection-path coverage exists and is green, and that the
   capability is applied consistently across both handlers.

4. **The remove action — opt-in and marker-scoped.** Confirm `remove()` fires only from the explicit
   admin action (never on theme switch / deactivation / uninstall) and deletes ONLY
   `_sek_demo_content`-marked entities, clearing the seeded page's `_sek_data`. An auto-remove hook, or a
   delete that could reach unmarked content, is a High finding.

5. **Idempotency + media determinism.** A re-import creates no duplicate attachments/terms/menus (slug
   lookups before create; version option / marker guard; `isImported()` truthful). Media is sideloaded
   from the plugin's OWN bundled `demo-content/images/` copy (deterministic Picsum set) — a runtime
   dependency on the spec-assets path (`.context/praxis/…/assets/demo-images/`) is a finding (it does not
   exist in a real install). Every created entity carries `_sek_demo_content` + `_source_url`.

6. **Both-themes render + fixtures faithful to the vocabulary doc.** The seeded showcase renders
   correctly whichever starter-kit theme is active (the importer is plugin-side / theme-agnostic) —
   assessed via the structural + A3 argument above, not a dual-theme screenshot the Phase-7 evaluators
   do not produce. The
   token fixtures reproduce the vocabulary doc's demo content and the `{page_tabs:{content_tab:{content:
   […]}}}` envelope; block-12 uses `handle: 'cta'` (the skt-5-6 correction), values nested under
   `values`. Static-map no-key parity (A4) survives the seed — grep the seeded `find-us` render for
   `maps.googleapis.com` / `google.maps`, expect zero.

7. **Validations correctness + the browser-scope design.** Confirm each task's `validations` matches what
   it touched: both are `[php-test, browser]`. php-test runs BOTH suites (`premium-suite-default-test`);
   browser is agent-browser on the free site (skt-7-1 drives the seed via `wp eval`; skt-7-2 drives the
   real admin button round-trip) — NOT Playwright
   (`live-user-reproductions-belong-to-agent-browser-not-playwright`). Confirm no red gate was passed
   through (`test-failures-never-out-of-scope`), and that no TypeScript checks were spuriously added
   (the phase is PHP-only) and no `lint-config` was added (no theme YAML). Confirm the live import/remove
   round-trips left the site as found (fixture isolation).

## Lesson alignment

Run the three-step lesson-alignment verification (prescribed vs self-reported vs deliverable evidence):
- **skt-7-1** prescribes `section-callsites-must-mirror-reconciliations-recursive-descent` (w5) and
  `handoff-runtime-read` (w5) — verify the remap recursion per focus area 1, and that skt-7-1 read the
  skt-4-3/skt-5-6/skt-6-5 handoffs (images-location + `cta` correction) per its process reflection's
  `predecessor_reads`.
- **skt-7-2** has an empty `lessons` array — note that; do not invent alignment findings for it, but
  confirm the `handoff-runtime-read` discipline was applied to read skt-7-1's service signatures (it is
  named in skt-7-2's prompt though not in its prescribed array).
skt-7-review's own `lessons` array is empty — note that and do not invent alignment findings for the
review task itself.

## Recommendation

Close with `APPROVE | REQUEST_CHANGES | BLOCK` per the base template's decision criteria. Note that
Phase 7 closes no new Assumption Validation Log row (A1–A9 are all Confirmed), but resolves the spec's
open "canonical validated `_sek_data` writer?" question (no reusable programmatic writer; the importer
mirrors `PostMeta`'s write shape). Name the full-spec review (`skt-review-full`) as the next — and final
— spec-designated trigger, and note the spec is at closure.
