# Evaluator Result: ffr-3-1

Deliverable: markdown/YAML-only pin-schema graph migration, landed byte-symmetric across six parity
sources plus a seventh anchor-describer file. `tasks/index.yaml` confirms `validations: []`,
`lessons: [cross-source-schema-parity, enumerate-then-reconcile-for-completeness-contracts]`. Ran
the always-on phases (S, P, Q) plus Phase E (enumerate-then-reconcile prescribed) and the
ships-across-projects Phase Po scoped to the two portable pin templates, per the task's own
evaluator prompt. Phase C and Phase A skipped — neither `spec-assumption-verification` nor
`acceptance-criteria`/`two-pass-acceptance-audit` is prescribed.

# Mechanical Results
status:
  typecheck: not-applicable
  lint: not-applicable
  test: not-applicable
  build: not-applicable
  browser: not-applicable
  overall: passed

# Phase S — Structural Verification

`git status` (working tree):

```
Changes not staged for commit:
	modified:   .context/praxis/specs/frontend-flow-restructure/spec.md
	modified:   .context/praxis/specs/frontend-flow-restructure/tasks/ffr-3-1/handoffs/index.yaml
	modified:   .context/praxis/specs/frontend-framework/spec.md
	modified:   .context/praxis/specs/frontend-quality-floor-and-budgets/spec.md
	modified:   .frameworks/frontend/routes/design/SKILL.md
	modified:   .frameworks/frontend/routes/library/SKILL.md
	modified:   .frameworks/frontend/templates/pin-meta.yaml
	modified:   .frameworks/frontend/templates/pin-rationale.md

Untracked files:
	.context/praxis/specs/frontend-flow-restructure/tasks/ffr-3-1/handoffs/generator-result-1.md
	.context/praxis/specs/frontend-flow-restructure/tasks/ffr-3-1/handoffs/process-reflection-generator.md
```

Exactly the six declared parity sources, the seventh anchor file
(`frontend-flow-restructure/spec.md`), and task-folder bookkeeping. No `.ts`/`.tsx`/`.php`/playground
file, no `composition-model.md`, no `init/SKILL.md` in the diff. `git diff --stat` confirms all seven
declared files carry non-trivial diffs (each file's diff was read in full in Phase Q below — none is
a zero-content touch). Structural check passed.

# Phase P — Pattern-Parity: six-source paired-grep re-grep (independent re-run)

Re-ran the generator's self-check independently, not trusting the handoff's counts. Verbatim output:

```
--- page ---
.frameworks/frontend/routes/library/SKILL.md:26
.frameworks/frontend/routes/design/SKILL.md:39
.frameworks/frontend/templates/pin-meta.yaml:8
.context/praxis/specs/frontend-quality-floor-and-budgets/spec.md:4
.frameworks/frontend/templates/pin-rationale.md:2
.context/praxis/specs/frontend-framework/spec.md:23
--- altitude ---
.frameworks/frontend/routes/library/SKILL.md:9
.frameworks/frontend/routes/design/SKILL.md:14
.frameworks/frontend/templates/pin-meta.yaml:7
.frameworks/frontend/templates/pin-rationale.md:1
.context/praxis/specs/frontend-framework/spec.md:9
.context/praxis/specs/frontend-quality-floor-and-budgets/spec.md:4
--- variant-basis ---
.frameworks/frontend/routes/library/SKILL.md:3
.frameworks/frontend/templates/pin-rationale.md:2
.frameworks/frontend/routes/design/SKILL.md:4
.frameworks/frontend/templates/pin-meta.yaml:1
.context/praxis/specs/frontend-quality-floor-and-budgets/spec.md:2
.context/praxis/specs/frontend-framework/spec.md:1
--- interactivity-flags ---
.frameworks/frontend/routes/library/SKILL.md:2
.frameworks/frontend/templates/pin-rationale.md:2
.frameworks/frontend/routes/design/SKILL.md:4
.context/praxis/specs/frontend-quality-floor-and-budgets/spec.md:1
.frameworks/frontend/templates/pin-meta.yaml:1
.context/praxis/specs/frontend-framework/spec.md:4
--- provenance ---
.frameworks/frontend/routes/library/SKILL.md:2
.frameworks/frontend/templates/pin-rationale.md:2
.frameworks/frontend/routes/design/SKILL.md:3
.frameworks/frontend/templates/pin-meta.yaml:1
.context/praxis/specs/frontend-quality-floor-and-budgets/spec.md:2
.context/praxis/specs/frontend-framework/spec.md:1
--- budget-profile ---
.frameworks/frontend/routes/library/SKILL.md:3
.frameworks/frontend/routes/design/SKILL.md:9
.frameworks/frontend/templates/pin-rationale.md:4
.frameworks/frontend/templates/pin-meta.yaml:2
.context/praxis/specs/frontend-quality-floor-and-budgets/spec.md:7
--- child-references ---
.frameworks/frontend/routes/library/SKILL.md:3
.frameworks/frontend/templates/pin-rationale.md:2
.frameworks/frontend/routes/design/SKILL.md:3
.frameworks/frontend/templates/pin-meta.yaml:3
--- render-link ---
.frameworks/frontend/routes/library/SKILL.md:3
.frameworks/frontend/routes/design/SKILL.md:3
.frameworks/frontend/templates/pin-rationale.md:2
.frameworks/frontend/templates/pin-meta.yaml:2
--- color-strategy ---
.frameworks/frontend/routes/library/SKILL.md:2
.frameworks/frontend/routes/design/SKILL.md:2
.frameworks/frontend/templates/pin-meta.yaml:1
.context/praxis/specs/frontend-quality-floor-and-budgets/spec.md:4
--- typographic-expression ---
.frameworks/frontend/routes/library/SKILL.md:2
.frameworks/frontend/routes/design/SKILL.md:2
.frameworks/frontend/templates/pin-meta.yaml:1
.context/praxis/specs/frontend-quality-floor-and-budgets/spec.md:3
--- depth-materiality ---
.frameworks/frontend/routes/library/SKILL.md:2
.frameworks/frontend/routes/design/SKILL.md:2
.frameworks/frontend/templates/pin-meta.yaml:1
.context/praxis/specs/frontend-quality-floor-and-budgets/spec.md:3
--- motion ---
.frameworks/frontend/routes/library/SKILL.md:2
.frameworks/frontend/routes/design/SKILL.md:9
.frameworks/frontend/templates/pin-meta.yaml:1
.context/praxis/specs/frontend-quality-floor-and-budgets/spec.md:22
--- delight ---
.frameworks/frontend/routes/library/SKILL.md:2
.frameworks/frontend/routes/design/SKILL.md:3
.frameworks/frontend/templates/pin-meta.yaml:1
.context/praxis/specs/frontend-quality-floor-and-budgets/spec.md:9
```

Independent re-run matches the generator's Acceptance Reasoning table exactly, count-for-count.

- **Byte-symmetric presence**: `page`, `altitude`, `variant-basis`, `interactivity-flags`,
  `provenance` present in all six sources. `budget-profile` present in all sources except
  `frontend-framework/spec.md` (0 lines) — the established, legitimate asymmetry. `child-references`
  and `render-link` present in the four framework sources (both templates, both SKILLs) and absent
  from both governing specs' literal-token grep (0 lines each) — mirroring the same asymmetry pattern
  for the new keys' `frontend-flow-restructure` anchor, exactly as the task prescribes. No key is
  present in some sources and absent from another where it should be symmetric.
- **Underscored-variant anti-finding**: `rg -F "child_references"` and `rg -F "render_link"` across
  all six sources both return exit 1 (zero hits). No underscored variant leaked.
- **Common-prose presence-parity**: `motion` and `delight` return ≥1 hit in every source that carries
  the axis vocabulary (both templates, both SKILLs, the quality-floor spec) — treated as
  presence-parity, not exact-count, per the prompt's own carve-out.

**Anchor-split statement check.** The prompt's suggested literal pattern
`rg -n 'anchored|any drift is a finding'` returns **zero hits in all six sources** — this is a
task-authoring grep-pattern mismatch, not a generator defect: the sources use "anchor **to**" (not
"anchor**ed**") and "any drift **across the six sources** is a finding" (not the bare "any drift is a
finding" substring). Re-ran with the broader case-insensitive `rg -ni 'anchor|drift is a finding'`
and confirmed all six sources carry the substantive statement, each naming all three anchors
(`frontend-framework` for the five originals, `frontend-quality-floor-and-budgets` for
`budget-profile`, `frontend-flow-restructure` for the two new keys), on a single physical line in
five of the six sources (the two spec prose paragraphs fold it into a longer paragraph but the clause
itself reads as one continuous sentence). No source omits the third anchor. **Not a finding** —
flagged here as a process observation for the prompt template, not against the generator.

# Phase Q — Qualitative Review

Read the full `git diff` across all seven files (all seven are tracked/modified, so `git diff` shows
full context for each).

- **Reference keys** (`child-references`): expresses the `{ altitude, id, variant }` triple as three
  unhyphenated scalar sub-fields, identically described in `pin-meta.yaml` (native YAML list-of-maps),
  `pin-rationale.md`, `design/SKILL.md` Element 4, and `library/SKILL.md` Element 3. Page pins
  reference sections, section pins reference elements, element pins carry `child-references: []` —
  stated identically in all four. Confirmed coherent and byte-identical across sources.
- **The link key** (`render-link`): a scalar path to the `.astro` render artefact, described
  identically (same wording: "the two-tree link key... binds the pin's durable `.context/` half...to
  its rendered half so a route holding either half resolves the other") across `pin-meta.yaml`,
  `pin-rationale.md`, `design/SKILL.md`, `library/SKILL.md`.
- **Altitude reconciliation**: coherent across all sources — folder vocabulary (`pages/`/`sections/`/
  `elements/`) wins; the `meta.yaml` `altitude` scalar takes the singular (`page`/`section`/
  `element`, retiring `layout`); the `pin-id` scheme `{page}-{altitude}-{nn}` uses the same singular
  token (`{page}-page-01` example updated in `design/SKILL.md`); the reference triple's own `altitude`
  sub-field draws from the same vocabulary. Identical resolution stated in the anchor spec, both
  templates, and both SKILLs. `frontend-flow-restructure/spec.md` explicitly acknowledges the
  `{page}-page-01` "two reading `page`" is coherent, not a collision.
- **Retained keys**: `page`, `variant-basis`, `interactivity-flags`, `provenance`, `budget-profile`
  (with its five sub-keys and `restrained`/`considered`/`maxed` vocabulary) unchanged in name and
  shape across all sources — confirmed via the diffs (no hunk touches these keys' shapes) and the
  YAML parse below.
- **`frontend-flow-restructure/spec.md` § Data Models**: now carries the concrete `child-references`
  list-of-triples shape, the `render-link` scalar shape, the altitude reconciliation decision, and the
  eight-key ordered list — firmed up as the canonical anchor, not deferred. Diff hunk confirmed to sit
  entirely within the `## Data Models` heading block (lines 101–115 in the pre-image; `## Architecture
  Overview` ends at 101, `## Data Models` runs 101–115).
- **`composition-model.md`** does not appear in `git status` — confirmed untouched, stays conceptual.

`pin-meta.yaml` parses as valid YAML (`python3 -c "import yaml; ..."`) with exactly eight top-level
keys in the claimed order: `page`, `altitude`, `variant-basis`, `interactivity-flags`, `provenance`,
`budget-profile`, `child-references`, `render-link`.

**Both governing-spec diffs stay inside § Data Models.** `frontend-framework/spec.md`'s hunk starts at
line 239 (heading block `## Data Models` runs 228–249, `## Architecture Overview` ends 228,
`## Testing Strategy` starts 249) — inside bounds. `frontend-quality-floor-and-budgets/spec.md`'s hunk
is at line 111 (`## Data Models` runs 105–115) — inside bounds. Both specs' pre-existing "additive
sixth `meta.yaml` key" phrasing (quality-floor spec line 109, untouched by this diff) remains
literally accurate — `budget-profile` is still the sixth key in canonical key order even though two
more keys now follow it — not a drift.

## Phase Q — the two drift fixes (verbatim checks)

1. **Five-vs-six drift.** `rg -n 'five keys|six keys|seven keys|eight keys|eight-key'
   .frameworks/frontend/routes/design/SKILL.md`:
   ```
   113: ...Populate `meta.yaml`'s eight keys (`page`, `altitude`, `variant-basis`,
        `interactivity-flags`, `provenance`, `budget-profile`, `child-references`, `render-link`)...
   156: `meta.yaml` carries exactly eight keys, in this order and with these shapes: ...
   ```
   Both lines now read "eight keys" and agree with the actual eight-key set. Resolved.
2. **Stale parity-count / audit-phase prose.**
   `rg -n 'four source|four-source|four-way|Phase 7' .frameworks/frontend/templates/pin-meta.yaml
   .frameworks/frontend/templates/pin-rationale.md .frameworks/frontend/routes/design/SKILL.md
   .frameworks/frontend/routes/library/SKILL.md` → **zero hits** (exit 1). Every source in this
   four-file set now reads "six sources" and names `frontend-flow-restructure` Phase 3
   (`ffr-3-review`) as the audit. Note: this sweep is scoped to exactly the four framework files per
   both the generator prompt's "two pre-existing drifts" item 2 and this evaluator prompt's own Phase
   Q instructions — the two governing specs retain residual "four source"/"Phase 7" prose *outside*
   § Data Models (Testing Strategy, Acceptance Criteria, Review Triggers, AVL rows), which the
   generator correctly logged as an open `COORDINATION-NOTE` rather than expanding scope, since the
   task's own boundary (and its six-source definition, which names sources 1–2 as "spec.md
   § Data Models" specifically) restricts governing-spec edits to § Data Models. Not a finding against
   this task.

Also spot-checked for residual `layout` altitude-enum tokens beyond the deliberate "retiring the
former `layout` value" note: `rg -n '\blayout\b' pin-meta.yaml design/SKILL.md library/SKILL.md`
returns only the two "retiring the former `layout` value" lines (`pin-meta.yaml:15`,
`design/SKILL.md:160`) — the deliberate reconciliation-decision prose the generator's Sweep Table
correctly kept, not a stale enum. No stray `layout` enum token survives.

**Open coordination note (documented, not blocking).** The generator flagged that
`index.html`/`.astro` rendered-half naming in the four-file pin-artefact descriptions is not yet
reconciled with `render-link`'s `.astro` target — explicitly deferred to Phase 6 (design-route rework)
per the task boundary, which reserves route *behaviour* for later phases. This is a legitimate,
documented open item, not a hidden defect.

# Phase E — Completeness-Contract Enumeration (inventory-independent)

Ran the prescribed enumeration independently (not seeded from the generator's row set):

```
$ rg -oI '[a-z][a-z-]*-[a-z][a-z-]*:' .frameworks/frontend/templates/pin-meta.yaml \
    .frameworks/frontend/routes/design/SKILL.md .frameworks/frontend/routes/library/SKILL.md \
    | tr -d ' ' | sort -u
argument-hint:
auto-dispatch:
budget-axes:
budget-profile:
child-references:
color-strategy:
depth-materiality:
in-box:
interactivity-flags:
out-of-box:
phase-gated:
prefers-reduced-motion:
render-link:
subject-scoped:
typographic-expression:
user-invocable:
variant-basis:
```

17 distinct hyphenated forms. Reconciled each against the generator handoff's per-form disposition
table — **exact match, form-for-form and disposition-for-disposition**:

| form | disposition | independently confirmed |
|---|---|---|
| `budget-profile:` | byte-symmetric schema key | ✓ (Phase P table) |
| `child-references:` | new byte-symmetric schema key | ✓ (Phase P table) |
| `render-link:` | new byte-symmetric schema key | ✓ (Phase P table) |
| `variant-basis:` | byte-symmetric schema key | ✓ |
| `interactivity-flags:` | byte-symmetric schema key | ✓ |
| `color-strategy:` | `budget-profile` sub-key | ✓ |
| `typographic-expression:` | `budget-profile` sub-key | ✓ |
| `depth-materiality:` | `budget-profile` sub-key | ✓ |
| `in-box:` / `out-of-box:` | `variant-basis` enum values | ✓ read in context |
| `budget-axes:` | design-contract block name, not a pin key | ✓ read in context |
| `argument-hint:` / `auto-dispatch:` / `phase-gated:` / `user-invocable:` | SKILL YAML frontmatter | ✓ read in context |
| `subject-scoped:` | prose adjective | ✓ read in context |
| `prefers-reduced-motion:` | CSS/motion prose | ✓ read in context |

No enumerated form is unaccounted-for; none appears in some YAML-key sources but not others where it
should be symmetric. The generator's reconcile output is genuinely present (not just "the sweep ran")
and matches independent re-derivation exactly. Completeness contract satisfied — **Phase E passed.**

# Phase Po — Portability Grep (ships-across-projects branch, scoped to the two portable templates)

```
$ rg -i "wp-component-editor|wce-config|sek\.dev|tom-hopkins|/home/[^/ ]+/" \
    .frameworks/frontend/templates/pin-meta.yaml .frameworks/frontend/templates/pin-rationale.md
```

Result: zero hits (exit 1). No project-identity leak in either portable template.
**Phase Po outcome: PASS, zero hits, recorded explicitly (not a silent skip).** The spec Data Models
edits and the two SKILL edits are project-bound framework content per the task's own framing and were
correctly not swept.

# Findings

None blocking. One Low process observation (not against the generator): the evaluator prompt's
literal suggested anchor-check grep pattern (`'anchored|any drift is a finding'`) does not match the
sources' actual phrasing ("anchor to" / "any drift across the six sources is a finding") and returns a
false zero; the broader case-insensitive re-check confirms the substantive anchor-split statement is
correctly present in all six sources. Worth correcting the pattern in the task-prompt template for
future six-source parity audits.

# Verdict
verdict: pass
iteration: 1
