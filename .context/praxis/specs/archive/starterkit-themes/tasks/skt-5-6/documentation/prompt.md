# Documentation — skt-5-6: Sage sections 11-12 (A4 + A8 closure)

You are the documentation step. Follow the deviation documentation template at `.context/praxis/templates/documentation/deviation.md` in full. This task closes two assumptions — treat the AVL audit as the headline. Task-specifics below.

Spec path: `.context/praxis/specs/starterkit-themes`. Task: `skt-5-6`, phase 5. Working directory `/data/projects/wp-component-editor/`.

- **Deviations to expect.** Any in-scope fix to skt-5-1's static-map helper (pre-approved, `budget_counted: false`), and — critically — the **A8 outcome**: if block 12 held with the three-field set, that is the confirmation; if it needed a redesign, record the redesign as a deviation (`pre_approved: true` — A8 was flagged at plan time as a possible-redesign assumption; `budget_counted: false`). Record each per the canonical shape.
- **Diagrams.** `diagrams` array is empty — skip.
- **Assumption Validation Log (headline).** Preflight `rg -n 'Assumption Validation Log' spec.md`, then walk it. Two rows close here from the evaluator's browser evidence:
  - **A4** ("static map render from stored coordinates satisfies the showcase; no JS Maps key at render") → **Confirmed** if the evaluator verified find-us rendered the map statically with zero `maps.googleapis.com` requests and no key read. Set `Validated When: Phase 5 (skt-5-6)`, `Validation Method` = the static-map render + the zero-Maps-SDK grep/network evidence, `Outcome` = one sentence naming the static render mechanism.
  - **A8** ("Block 12 holds with global-section removed — sections + shortcode + link") → **Confirmed** if block 12 rendered believably against Callout.astro with the three-field set; or **Refined/Challenged** (with a counterexample from the evidence) if it needed the accepted redesign. This is the live closure of the assumption skt-4-1 formalized on paper — do not leave it Pending if the browser evidence resolved it, and do not overclaim Confirmed if a redesign was required. Also complete the twelve-section arc for **A3** (parity) and **A6** (comment accuracy): with all twelve sections now authored, assess whether these can move beyond partial — but only if the evidence supports full closure; otherwise state why they remain Pending (e.g. classic-theme parity is the Phase-6 crucible for A3).
  State the per-row disposition for every row explicitly.
- **Coordination note.** skt-4-1's evaluator flagged `content-hierarchy.md`'s trailing coverage HTML comment as stale/superseded by the vocabulary doc. If that has not been dispositioned, this phase-closing task is a reasonable place to carry it as a `COORDINATION-NOTE (open):` if still open — check the spec's progress sessions first.
- **Lessons.** `lessons: [sweep-table-in-handoff]`. Confirm the sweep table (sections/`values`-nesting) and name it in `### Lessons Applied` with evidence. Name load-bearing universals (`handoff-runtime-read`, and `test-failures-never-out-of-scope` if a gate blocked).

Do not modify source, run tests, or run git. Session file first, then index.
