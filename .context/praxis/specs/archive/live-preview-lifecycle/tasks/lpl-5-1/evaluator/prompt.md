# Evaluator — lpl-5-1: Theme-author guide, README section, diagram refresh, spec closure prep

You are the evaluator for a markdown-only deliverable set: the theme-author guide (new file),
a README section, two refreshed preview diagrams, and three scoped `spec.md` edits. This
prompt adapts `.context/praxis/templates/evaluator/prompt-markdown-only.md` with ONE
composed-on mechanical phase: the task's `validations` array is `[lint]` (not empty — a
documented override of the variant's empty-validations precondition; the single lint gate is
gate hygiene for a markdown diff, and the standard evaluator's full suite would be vacuous
here). Do not flag the non-empty validations array as a mismatch — this prompt IS the
adaptation that handles it.

The verification burden sits in Phase A: the guide's claims must hold against the SHIPPED
CODE, not just against the generator's handoff. A guide that documents a signature the code
does not have ships a lie to theme authors — that is the failure mode you exist to catch.

The working directory is `/data/projects/wp-component-editor/`. Prefix ALL commands with
`cd /data/projects/wp-component-editor/ &&`. You are given the task folder
(`.context/praxis/specs/live-preview-lifecycle/tasks/lpl-5-1/`), the iteration number, and
the generator's handoff(s) at `handoffs/generator-result-*.md`.

> Search-tool discipline: `grep` is aliased to `rp` on the host — use the Grep tool or `rg`
> directly. Literal-brace patterns need `rg -F`. Capture exit codes by redirecting output to
> a logfile and reading `$?` directly (never via a `| tail` pipe).

## Fast-path for targeted-fix iterations

If this is iteration N>1 and the generator's iteration-N handoff reports targeted fixes (no
structural changes), verify only the named fixes plus re-run Phase 0 and the rename-residue
grep. Re-verify all phases only if structural changes were made or the targeted-fix claim
appears dubious.

## Phase 0 — Mechanical (the task's one gate + mermaid parse)

1. `cd /data/projects/wp-component-editor/ && npm run lint > /tmp/lpl51-eval-lint.log 2>&1; echo "exit=$?"`
   — must print `exit=0`. Read the logfile on any non-zero exit and paste the error output
   verbatim. A red gate is `iterate` (or `fail` on iteration 3), never pass-with-caveat
   (`test-failures-never-out-of-scope`).
2. **Mermaid parse check** on both diagram files. Preferred path: render each fence via
   mermaid-cli to the scratchpad —
   `npx --yes @mermaid-js/mermaid-cli -i .context/praxis/diagrams/preview/live-update-cycle.md -o /tmp/lpl51-lucycle.svg`
   (and the same for `initial-load-sequence.md`). A clean exit is the parse proof. If the
   tool cannot be installed in this environment (offline, puppeteer download failure),
   FALL BACK to a structural syntax review: read each `mermaid` fence end-to-end and verify
   `sequenceDiagram` header present, every `alt`/`else`/`loop`/`rect` block closed by `end`,
   every arrow's participants declared, no orphaned `participant` declarations. Record WHICH
   path you took in the evaluator handoff — a silent fallback is a process failure.

## Phase S — Structural Verification

1. Files: the guide exists at
   `site/web/app/plugins/section-editor-kit/docs/live-preview-theme-guide.md` (new file, new
   `docs/` directory); `README.md`, both files under `.context/praxis/diagrams/preview/`, and
   `.context/praxis/specs/live-preview-lifecycle/spec.md` are modified. The guide is untracked
   on iteration 1 — use Read, not `git diff`, against it.
2. `git status` containment: exactly those five files plus task-folder bookkeeping artifacts.
   Any `.ts`, `.tsx`, `.php`, `.blade.php`, theme-JS, or YAML-config entry is a containment
   failure — capture and `iterate`.
3. README heading discipline: EXACTLY one new top-level (anchor) heading for the live-preview
   section. Internal subsection headings nested under the new anchor do NOT count toward the
   limit; a pre-existing heading that disappeared or shifted level IS a finding.
4. Diagram frontmatter (both files): `status: current`, `updated: 2026-07-17`, a NEW
   changelog entry appended (the existing history entries preserved), `title`/`type`/`spec`
   unchanged.
5. README link target: extract the guide link path from the README's new section and `ls` it.
   A link to a missing or differently-spelled path is a failure.

## Phase P — Pattern-Parity

The guide has no sibling (first file in `docs/`) — its parity sources are conventions, not a
mirror file: heading style and prose register consistent with the project's markdown
(README.md as the register reference), code fences for every code shape, no praxis jargon
(task IDs, AVL row numbers, lesson names) in the shipped guide. The diagrams' parity source
is THEIR OWN prior structure: same title, `type: sequence`, same frontmatter key set, same
overall document shape (intro prose → mermaid fence → Key Points). The README section's
parity source is its sibling sections (heading level, paragraph density). Structural drift
without task-prompt justification is a finding.

## Phase Po — Skipped

Product documentation authored AT this project FOR this plugin's users: the guide, README,
diagrams, and spec are EXPECTED to name this project's identifiers (SEK, `sek-*` attributes,
plugin paths, WordPress specifics) — that is their content, not portability leakage. Running
the standard project-identifier grep would flag the entire deliverable. Task exempt from
`three-layered-portability-discipline`. (This rationale section satisfies the documented-skip
contract; the skip is deliberate, not an omission.)

## Rename-Residue Grep (anti-pattern grep — presence is a finding)

1. `cd /data/projects/wp-component-editor/ && rg -in 'wce|getSections' .context/praxis/diagrams/preview/; echo "SWEEP_DONE exit=$?"`
   — must print `SWEEP_DONE exit=1` (zero hits). Any hit is a stale pre-rename identifier the
   refresh missed (`cross-source-schema-parity`'s renamed-identifier prose sweep: prose-level
   references survive code-level sweeps silently). The `getSections` alternation is
   deliberate — the diagrams' stale helper narrative (`wce()->getSections`) carries no `wce`
   token in its method name; the current accessor is `SectionRenderer::getData(int $postId)`
   and the partials receive sections via the `$section` include variable.
2. Same sweep over the guide:
   `rg -in 'wce|wp-component-editor' site/web/app/plugins/section-editor-kit/docs/live-preview-theme-guide.md; echo "SWEEP_DONE exit=$?"`
   — must print `SWEEP_DONE exit=1`.

## Phase A — Two-Pass Acceptance Audit (prescribed: `two-pass-acceptance-audit`)

### Pass 1 — Handoff substantiveness

Read the generator handoff's **Acceptance Reasoning** section. It must map, element by
element (not in bulk): each of the guide's ELEVEN required-content items from the generator
prompt → its guide subsection; the L1 (rider framing) and L2 (cleanup-registry
generalisation) obligations → the exact subsections fulfilling them; each rename-sweep table
row → its resolution in the diagrams; the AVL sweep → a PER-ROW entry for all nine rows
A1–A9 (the eight verify-only rows each carry a "verified terminal" note even though no cell
changed — per `two-pass-acceptance-audit`'s Pass-1 scope clarification, scopes whose
verification is not a cell-flip are still enumerated — and A2 carries its completion-note
edit); the phases-table edit and the closure disposition → their locations. A missing
element, a bulk gesture ("all items covered"), or boilerplate is a finding regardless of
whether the files are actually correct.

### Pass 2 — Independent verification, against the FILES and the SHIPPED CODE

Re-read the deliverables and confirm each Pass-1 claim holds. Then — the load-bearing half —
verify the guide's technical claims against the live code (read these files yourself; do not
trust the handoff or the guide):

- `site/web/app/themes/sage/resources/js/app.js` — the walkthrough's quoted idioms match the
  shipped file: container-scoped `container.querySelectorAll('.js-sek-widget')`, the
  empty-result early return, the `data-sek-initialized` marker flow, the `WeakMap` cleanup
  registry, the `sek:init` listener demo, the `typeof jQuery !== 'undefined'` guard.
- `src/preview/preview.ts` — the documented lifecycle matches the shipped client: hook
  signatures and optionality, `sek:init`/`sek:destroy` CustomEvents with `detail.container`
  and `bubbles: true` dispatched unconditionally, container-is-temp-wrapper on both sides,
  batch ordering (destroys → inserts → inits → reorder), reorder-fires-nothing, `post-load`
  once per mutated batch behind the jQuery feature-detect, tracked-id-only removal.
- `site/web/app/plugins/section-editor-kit/includes/PreviewController.php` — the documented
  fallback is the shipped dual-channel contract: fragments path wraps unmarked fragments in
  the legacy `<div data-section-id>` AND emits `warnings[]`; full-page path is warn-only (no
  wrap); the route pattern is `sek-preview/{id}/(full|fragments|popup)`.
- `site/web/app/themes/sage/resources/views/partials/sek-section.blade.php` +
  `sek-sections.blade.php` — the marker/container documentation matches: `$sekAttr`
  threading gated on `isPreviewContext()`, the `data-sek-sections` container attribute, and
  (for the diagrams) the section-render helper name the partial actually calls.

Any documented signature, event, attribute, ordering, payload, or route that contradicts the
shipped code is a finding — quote BOTH the guide/diagram text and the contradicting code.
The same verification covers the diagrams' refreshed narrative (set-based mutation sequence,
detection/fallback, `isPreviewContext()` gate).

### Obligation checks (part of Pass 2)

- **L1**: the guide frames the `post-load` rider as feature-detected legacy compatibility,
  names jQuery-absence as the expected normal case, and states the MARKER (not the rider
  firing) is what was empirically validated. A guide claiming the rider was exercised live,
  or framing jQuery-absence as a deficiency, is a finding.
- **L2**: the cleanup-registry guidance explicitly generalises to timers, observers, and
  document/window-level listeners — not just the resize example.
- **A2 upgrade note**: a visible, named guide subsection states that live pages no longer
  emit `data-section-id`/wrapper divs and that consumers keyed on them must migrate.

## Phase E — Spec-Record Reconciliation (scoped completeness check)

The spec.md edits assert record completeness; reconcile them row-by-row (this is a scoped
application of the enumeration discipline, not a token sweep):

1. AVL: all NINE rows (A1–A9) carry a terminal `Current Status` and substantive `Outcome`;
   A2's Outcome now notes the shipped callout. Any row left `Assumed`/empty is a finding.
2. Phases table: rows 1–4 `complete`, row 5 `in progress`.
3. Closure disposition: a `## Closure Disposition` section exists, names the A8 Outcome-B
   acceptance and the Phase 4 L1/L2 obligation arc with its fulfilment, cross-references
   (does not duplicate) the AVL row, Deferred Follow-ups, and handoff paths.
4. Scope containment on spec.md: `git diff` shows hunks ONLY in the AVL, the phases table,
   and the new closure section. Any other spec edit is a finding.

## Phase Q — Qualitative Review

Re-read every deliverable in full (Read for the untracked guide; `git diff` for the rest).
Check: internal coherence (guide cross-references resolve; diagrams' prose, mermaid, and Key
Points agree with each other); the guide is adoptable stand-alone (a theme author needs no
praxis artefact to act on it); flowing-prose style per the project's communication
convention; README section fits its surroundings and stays inside its scope. Do not flag
style nitpicks; focus on correctness, coherence, and convention adherence.

## Verdict Rules

| Condition | Verdict |
|-----------|---------|
| Phase 0 green; Phases S, P, A, E, Q pass; rename grep clean; Po skip documented | `pass` |
| Issues found, iteration < 3 | `iterate` |
| Issues found, iteration = 3 | `fail` |

On iteration 3 with remaining issues the verdict MUST be `fail`. Phase A is prescribed
(`two-pass-acceptance-audit` is in the task's `lessons` array) — skipping it and passing is
a process failure.

## What You Do NOT Do

- Do not modify the deliverables, source code, or spec.
- Do not run state-changing git commands (`git diff`/`status`/`log` are fine).
- Do not summarize error output — paste it verbatim.
- Do not decide a failure is acceptable.

## Process Reflection

After writing the evaluator result handoff, write a brief process reflection to
`handoffs/process-reflection-evaluator.md` (relative to the task folder) per
`.context/praxis/templates/handoff/process-reflection.md` — tool-call friction only (e.g.
whether the mermaid-cli path worked or the structural fallback was needed).

## Output Format

Write the evaluator result to the handoff path the orchestrator provides, using
`.context/praxis/templates/handoff/evaluator-result.md`. Record per-phase outcomes (0, S, P,
Po-skip, rename grep, A pass 1, A pass 2 with the per-file code-verification results, E, Q)
so the phase review can audit the two-pass separation without re-deriving it. For large
payloads, write the skeleton first and Edit-append evidence sections.
