# Evaluator Result: ffr-2-1

Deliverable: markdown-only (new `.frameworks/frontend/references/composition-model.md` + one-line
cross-link in `.frameworks/frontend/references/context-consumption.md`). `tasks/index.yaml` confirms
`validations: []`, `lessons: []` for ffr-2-1 — ran the always-on phases (S, P, Q) plus the narrower
infra-driving Phase Po per the task prompt. No conditional lesson-phases apply (C and A skipped, as
directed).

# Mechanical Results
status:
  typecheck: not-applicable
  lint: not-applicable
  test: not-applicable
  build: not-applicable
  browser: not-applicable
  overall: passed

# Phase S — Structural Verification

- `ls .frameworks/frontend/references/composition-model.md` — exists (new, 11k).
- `ls .frameworks/frontend/references/context-consumption.md` — exists, modified.
- `git status --porcelain=v1`:
  ```
   M .context/praxis/specs/frontend-flow-restructure/tasks/ffr-2-1/handoffs/index.yaml
   M .frameworks/frontend/references/context-consumption.md
  ?? .context/praxis/specs/frontend-flow-restructure/tasks/ffr-2-1/handoffs/generator-result-1.md
  ?? .context/praxis/specs/frontend-flow-restructure/tasks/ffr-2-1/handoffs/process-reflection-generator.md
  ?? .frameworks/frontend/references/composition-model.md
  ```
  Only the declared deliverables plus task-folder bookkeeping. No `.ts`/`.tsx`/`.php`, no pin
  templates, no spec files, no `playground/` files, no `init/SKILL.md`. Structural check passed.

# Phase P — Pattern-Parity (against context-consumption.md)

- Prose form matches `communication-style.md`: flowing sentences, inline code, simple `## `
  headings, no bullet-fragmentation, no gratuitous bold/italics (spot-checked with
  `rg -n '\|.*\|'` and `rg -n '^```'` against `composition-model.md` — zero hits for tables or
  code fences; the doc carries none).
- Heading set: `composition-model.md` — Composition as the exploration mechanism / The reference
  entity / Restyle-propagates-by-reference / Altitude as a folder dimension / The two-tree split
  and its link key / The Astro static-subset conventions / **Runtime re-read instruction** /
  **What this reference does NOT do**. `context-consumption.md` closes with the identical two
  section names in the identical order. Shape-parity confirmed.
- Paragraph density comparable to the sibling (multi-sentence flowing paragraphs, similar length).
- No pattern drift found.

# Phase Q — Qualitative Review (the substance)

Read `composition-model.md` in full (untracked file, not in `git diff` — read directly per phase
instructions). Confirmed coverage of all six required elements:

1. Composition as exploration (page→section→element via re-pointable Astro slots; extraction =
   isolated variant space, not finality) — "Composition as the exploration mechanism".
2. The reference entity `{ altitude, id, variant }`, described conceptually and re-pointably —
   "The reference entity". Cross-checked against `.context/praxis/specs/frontend-flow-restructure/spec.md:104`,
   which introduces the identical triple as "the new core entity" — the doc's naming is grounded
   in the spec, not invented.
3. Restyle-propagates-by-reference as the whole recomposition story — "Restyle-propagates-by-reference".
4. Altitude as a folder dimension (`pages/`/`sections/`/`elements/` siblings; pages+sections carry
   `wireframes/`+`design/`, elements carry only `design/`) — "Altitude as a folder dimension".
5. Two-tree split (rendered `.astro` in the Astro tree; durable `content-hierarchy .md` /
   `rationale.md` / `meta.yaml` / `content.md` in `.context/`) bound by a link key — "The two-tree
   split and its link key". `pin-rationale.md` and `pin-meta.yaml` confirmed to exist as real
   templates under `.frameworks/frontend/templates/`; `content-hierarchy`/`rationale.md` vocabulary
   confirmed grounded in `library/SKILL.md`, `design/SKILL.md`, `init/SKILL.md` — not fabricated.
6. Astro static-subset conventions grounded in the real tree — verified line-for-line against the
   live files: `playground/src/pages/website/placeholder-page/placeholder-variant.astro`'s
   frontmatter imports (`import '../../../../playground.css'` and
   `import PlaceholderCard from '../../../components/PlaceholderCard.astro'`) match the doc's
   quoted imports verbatim; `playground/src/components/PlaceholderCard.astro` does carry exactly
   one default unnamed `<slot />` as claimed; `playground/astro.config.mjs` confirms
   `build.format: 'file'` and the direct-URL `.html` map. The doc correctly frames named
   re-pointable slots as the Phase-2 extension ffr-2-2 will prove, not as already present — matches
   the live tree's actual single default slot. Altitude framed as unbounded/config-driven (citing
   ffr-1-2's nav scanner recursing to arbitrary depth) rather than a fixed three-rung ladder,
   consistent with the recent commit history (ffr-1-2: "Rework nav generator for built Astro output
   and unbounded altitude nesting").

## Phase Q — Phase-3 boundary check (load-bearing)

- No enumerated/locked pin field list and no example `meta.yaml` block anywhere in the doc —
  confirmed by direct read and by `rg -n '\|.*\|'` / `rg -n '^```'` returning zero hits (no tables,
  no code fences). The `{ altitude, id, variant }` triple is named only conceptually, matching the
  spec's own Data Models framing (`frontend-flow-restructure/spec.md:104`).
- The doc explicitly defers the schema to Phase 3 in the four places the generator's handoff
  claims (opening framing paragraph, "The reference entity", "Altitude as a folder dimension", "The
  two-tree split and its link key"), reinforced by the closing "What this reference does NOT do"
  section, which names the deferral across "all six sources (both governing specs' Data Models,
  both pin templates, and the `design` and `library` SKILLs)". Confirmed both governing specs exist
  (`frontend-framework`, `frontend-quality-floor-and-budgets` — the latter is the spec
  `pin-meta.yaml`'s own header comment anchors `budget-profile` to). Deferral statement present and
  clear — no finding.
- Cross-checked against the live pin templates: `rg -n 'reference|link' .frameworks/frontend/templates/pin-meta.yaml`
  returns zero hits (exit 1) — the current template carries no reference/link keys, confirming the
  doc is right not to redraw a schema those templates don't yet carry. The doc grounds the current
  pin shape by naming exactly the keys the live template carries (`page`, `altitude`,
  `variant-basis`, `interactivity-flags`, `provenance`, `budget-profile`) — verified against the
  live `pin-meta.yaml` file, all six present and correctly named, nothing added or reshaped.
- "Runtime re-read instruction" section genuinely instructs re-reading both the live Astro tree
  (pages, components, slots, imports, served-URL map) and the live pin templates
  (`pin-meta.yaml`/`pin-rationale.md` + the specs' Data Models) at run time, naming the two-level
  discipline explicitly ("re-check the tree, and re-check the schema, every run"). Confirmed.
- `git diff .frameworks/frontend/references/context-consumption.md` shows only one clause added to
  the existing "What this reference does NOT do" paragraph (see diff below) — a light,
  non-restructuring addition, not a rewrite. Confirmed.
  ```diff
   under `.frameworks/frontend/templates/`. It does not grant or imply write access to any sibling tree;
  +under `.frameworks/frontend/templates/`, and how a route composes and re-points those pins into rendered
  +variants is documented separately in `composition-model.md`. It does not grant or imply write access to any sibling tree;
  ```
- Cross-link resolution: the added text reads "...is documented separately in `composition-model.md`."
  Both files sit in `.frameworks/frontend/references/`, so a bare same-directory filename is the
  correct relative link (no `../`, no absolute path). `ls .frameworks/frontend/references/composition-model.md`
  resolves to the new doc. Link is not dangling.

# Phase Po — Portability Grep (infra-driving narrower form)

Ran the narrower stratum-2 sweep per `prompt-markdown-only.md` § "Infra-driving-route variant" (this
task's own prompt directed this form explicitly, so it is recorded here rather than skipped):

```
rg -i "wp-component-editor|wce-config|sek\.dev|tom-hopkins|/home/[^/ ]+/" .frameworks/frontend/references/composition-model.md
```

Result: zero hits (exit 1) — no stratum-1 project-identity leak. Framework-standard infra tokens
(`playground`, `build.format`, `astro`, `.astro`, `class`, `slot`, `.context/`) are correctly present
and not flagged, per the narrower-form exemption — the doc's job is to describe that infra.
**Phase Po outcome: PASS, zero hits, recorded explicitly (not a silent skip).**

# Findings

None. No scope drift, no pattern drift, no Phase-3-boundary violation, no portability leak.

# Verdict
verdict: pass
iteration: 1
