# Review-Fix Result — ffr-9-review (Phase 9)

Remediated the human-scoped Phase 9 review findings per `handoffs/human-decision-result-1.md`. Scope was already decided at the human-decision gate — not re-asked. All three decisions handled: Decision 1 (code: L1 fix), Decision 3 (author the diagram-authoring template); Decision 2 (lessons) was Approve-no-change.

Progress session: `progress/session-028.md` (type: review-fix), registered in `progress/index.yaml` (session 28).

## Findings Addressed

| Finding | Severity | Status | Notes |
|---------|----------|--------|-------|
| L1 — `frontend-framework/spec.md` reads the retired raw-Tailwind-HTML/Vite model as present-tense truth at lines 35, 45 (Epistemic Humility "What We Know") and 186 (Architecture Overview body) | Low | Fixed | One-clause inline reconciliation hedge added at each of the three spots, mirroring the clause already applied to the Problem Statement body (spec.md:27). Retired tokens preserved as the authoring-time snapshot they were, now explicitly framed as superseded — a hedge, not a rewrite. Data Models eight-key parity anchor block NOT touched. |

The edit is exactly three `git diff` hunks in `.context/praxis/specs/frontend-framework/spec.md`:
- Epistemic-Humility (prototype medium, ~line 35): `(not React/JSX)` → `(not React/JSX; since reconciled to Astro static output by \`frontend-flow-restructure\` — see the Architecture "Reopened by" note)`
- Epistemic-Humility (playground surface, ~line 46): `isolated Vite surface` gains `(since replaced by Astro build-then-serve by \`frontend-flow-restructure\` — see the Architecture "Reopened by" note)`
- Architecture-Overview body (~line 188): `raw Tailwind HTML in an isolated playground` gains `(reconciled to Astro static output by \`frontend-flow-restructure\` — see the "Reopened by" note below)`

Parenthetical form was chosen at each spot to avoid clashing with the existing em-dashes in the surrounding sentences.

## Deferred Findings

None. The single L1 was the entire scope; no Critical/High/Medium findings existed. L1 is now closed rather than routed forward to the full-spec review.

## Lesson Changes Applied

None (Decision 2: Approve — no new lessons, no weight changes). The review's forward-looking note (record ffr-9-2's application as a second demonstrated instance in `spec-trajectory-decisions-in-spec-durable-records`'s Validation section) is a corpus-compaction-pass item, not a review-fix edit.

## Template Catalogue Changes Applied

Decision 3 (Approve): authored a new generator template and registered it.

- **New file** `.context/praxis/templates/generator/diagram-authoring.md` — the purpose-built shape for standalone Mermaid-diagram authoring/refresh tasks (the ffr-9-1 archetype). Carries: the surgical-edit + cold-read discipline for a diagram's frontmatter/fence/reading-notes surfaces (append-only changelog, keep-status-by-default rationale, `updated:` bump); the Mermaid lexer discipline (prose-valid breakers — literal `;`, raw `<`/`>`/`/`, HTML entities — plus mirror-existing-label-style); and the load-bearing Mermaid CLI parse self-check with the `-N`-suffix / CWD-relative-output and fresh-sandbox `chrome-headless-shell` env notes (Rec 2 folded in). Deliberately omits the cross-source schema-parity greps (a diagram is not a pin-schema parity source).

- **Composition-diagram sync** (`.context/praxis/templates/composition-diagram.md`):
  - New `### generator/diagram-authoring.md` subsection under Generator Templates (what-it-contains / suited-for / examples / selection-guidance).
  - Extended the sibling `praxis-reference-or-template-authoring.md` selection-guidance line to route standalone-Mermaid-diagram deliverables onward to the new template (it previously terminated at "no Mermaid diagram" with no pointer).
  - Appended a matching one-line entry to the Generator Templates Template Reference list.
  - Generator Templates was already plural — no heading singular→plural change needed.

Composition-diagram verification: the new subsection and Template Reference entry both point at the created file (exists); every `templates/` file remains catalogued; no stale references introduced.

## Validation

Phase 9 is markdown-only (no type-check/lint/test/build surface; both Phase 9 tasks carried `validations: []`). **No diagram file was touched** (the L1 fix is spec-prose only), so the mermaid-cli parse guard correctly stood down. Closure gate = re-run of the review's Appendix-A/B greps the fix touches, all clean:

- **Data Models untouched (parity boundary held):** `git diff` on `frontend-framework/spec.md` shows exactly three hunks, all in the Epistemic-Humility bullets and Architecture-Overview body; zero hunks on the Data Models eight-key anchor block (~spec.md:248, well below the last edit at :188). PASS.
- **B.2 raw-tailwind/Vite residue (context-read):** `rg -n -i "four source|four-source|raw tailwind|\bvite\b"` across both governing specs — every surviving hit is a reconciliation clause, an AVL/Implementation-Phases history row, or one of the three now-hedged lines (each reads "since reconciled to Astro static output"). No stale present-tense assertion survives. PASS.
- **B.3 count parity:** `rg -n -i "four-source|four source|six-source|six parity|six source"` across both governing specs — zero `four-source`/`four source` hits; all counts read six-source. PASS.
- **B.3 underscored-variant anti-grep:** `rg -n "child_references|render_link" .context/praxis/specs/` — sole live-spec hit is `frontend-flow-restructure/spec.md:53` (AVL A4's own prose describing the anti-grep, backtick-quoted); all other hits are review/handoff artefacts. Zero live underscored keys. PASS.

## Re-Review Recommendation

Not warranted. The remediation was low-risk and documentation/template-only: three inline prose hedges + one new template + its catalogue registration. No source, no diagram, no parity anchor touched. The orchestrator may commit and mark `ffr-9-review` passed. The spec correctly remains active; `active→completed` migration stays `ffr-final`'s job after the full-spec review.
