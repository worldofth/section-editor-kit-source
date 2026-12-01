# Audit Procedure — ar-5-1: dual-build export verdict table

This is the runbook for the ar-5-1 read-only export-visibility audit. It adapts
`.context/praxis/templates/generator/audit-procedure-template.md` with the snapshot → mutate → restore
spine **stripped**: this audit mutates nothing. It reads TS source, build-profile YAML, feature-flag
definitions, and PHP; it runs LSP `findReferences` and `rg`; it writes only the deliverable. There is no
fixture to isolate and no restore cycle. Keep the read → classify → record spine intact.

## Repository-specific paths (reference directly; do not re-discover)

- **Finding source (the candidate list)** —
  `.context/praxis/audit/2026-06-12-1/syntheses/horizontal/dead-code.md` (cross-area roll-up) and
  `.context/praxis/audit/2026-06-12-1/areas/*/handoffs/verifier-dead-code.md` (per-area verified detail).
- **Build profiles** — `build-profiles/free.yaml`, `build-profiles/premium.yaml`.
- **Feature-flag tree-shaking** — `vite-plugins/feature-flags.ts`, `vite-plugins/feature-flags.d.ts`,
  `vite.config.ts` (`define` block).
- **Dynamic field registries** — `src/components/fields/FieldRenderer.tsx`
  (`EAGER_FIELD_COMPONENTS`, `LAZY_FIELD_COMPONENTS`, `ALL_KNOWN_FIELD_TYPES`).
- **The four Props candidates** — `src/components/ui/{search-combobox,time-picker,multi-select,combobox-select}.tsx`.
- **Bucket taxonomy + non-goals** — `.context/praxis/specs/audit-remediation/spec.md` § Epistemic Humility.
- **Deliverable** — `.context/praxis/specs/audit-remediation/tasks/ar-5-1/export-verdict-table.md`.

## Search-tool discipline

`grep` is aliased to `rp` in the user's zsh config — never invoke `grep`/`grep -E` from Bash; use the
Grep tool or call `rg` directly. Use `-g '*.ext'` for glob filtering (not `--include=`). Use `rg -F` for
literal braces / regex metacharacters. For TS code navigation prefer the LSP tool (go-to-definition,
find-references) over text search; fall back to `rg` for the dynamic-registry string-key greps the LSP
cannot answer, and for PHP (the LSP does not cover PHP here).

## Step 0 — Prerequisites

1. `git status` shows a clean working tree. If uncommitted changes exist, stop and surface to the human —
   you do not want to contaminate the audit's git-clean assertion with unrelated edits.
2. Record the working-tree-clean assertion in the deliverable's Header — the audit narrative is
   incomplete without it.

## Step 1 — Read the finding source and build the candidate list

Read the finding-source files above. Extract every export finding into a working candidate list: symbol
name, file path, and the audit's original note. This list is fixed — do not add findings by running a
fresh whole-codebase discovery, and do not drop findings you judge obviously intentional (every candidate
gets a row). Cross-reference the per-area `verifier-dead-code.md` detail against the horizontal roll-up so
no area's findings are missed.

## Step 2 — Read the classification inputs

Read the build profiles, the feature-flag mechanism, `FieldRenderer.tsx`'s registries, and the four Props
candidates (paths above). Read the spec's § Epistemic Humility for the seven-bucket taxonomy and the
pre-settled non-goals (vendored-shadcn keep-set, test-only exports, the accurate-comment false readings).
Hold the non-goal set in mind: a verdict that would push a declared non-goal into the actionable bucket is
a signal to surface, not to act on.

## Step 3 — Classify each finding (the multi-method sweep)

Walk the candidate list top-to-bottom. For each finding, pick the method by artefact class and record a
bucket + evidence:

- **TS export** → LSP `findReferences` on the symbol. Read the reference sites. Classify WHY the reference
  count is what it is against both build profiles:
  - references only in `*.test.ts(x)` / exported-for-testing → `test-only-consumer` (non-goal).
  - reached only via a `FIELD_COMPONENTS` string key / lazy import (confirm by Step-3 dynamic grep) →
    `runtime-intentional-dynamic` (non-goal).
  - a compile-erased `type`/`interface` export the build tree-shakes, or a value tree-shaking removes →
    `tree-shaken-costless`.
  - a `type`/`interface` exported wider than any consumer needs, live in neither profile as an import →
    `over-scoped-type-only` (**actionable** — `ar-5-2` drops its `export`, keeps the symbol).
  - a runtime value with genuinely zero references in either profile → `value-dead`.
  - vendored shadcn primitive kept for upstream re-sync → `vendored-keep` (non-goal).
  - the finding is wrong; the symbol is actually imported/used → `false-reading`.
- **Dynamic-registry suspicion** → manual string-key grep against `FieldRenderer.tsx` and lazy-import
  sites. A hit means `runtime-intentional-dynamic`; findReferences will have shown zero and been wrong.
- **PHP finding** → manual reasoning over the cited PHP. Record the reference sites you found (or their
  genuine absence) by hand.

The four Props candidates each get a row with evidence — confirm the component is imported and decide
whether the Props-interface export is itself over-scoped or genuinely referenced. Record the verdict; do
not shortcut to the spec's pre-classification without your own evidence line.

For any finding you cannot resolve, record `uncertain — to be resolved at review` with what you checked;
do not guess a bucket.

## Step 4 — Write the deliverable

Create `tasks/ar-5-1/export-verdict-table.md` with these sections:

1. **Header** — audit date, author (ar-5-1 generator), working-tree-clean assertion, inputs audited
   (finding source + read-only inputs), method summary (LSP findReferences dual-profile for TS; manual
   string-key grep for dynamic registries; manual reasoning for PHP).
2. **Summary** — count per verdict bucket, plus a one-line actionable-vs-intentional verdict (how many of
   N findings are actionable `over-scoped-type-only`/`value-dead` vs decided-to-keep), and the A1/A2
   split observation (actionable % vs the assumed ~50%).
3. **Per-finding verdict table** — one row per finding. Columns: `Symbol` | `File` | `Verdict (bucket)` |
   `Evidence (method + reference sites, or the dual-build reason for zero references)` |
   `Actionable for ar-5-2? (Y/N)`. Order by area or alphabetically — pick one and stay consistent.
4. **Findings of note** — one short subsection per finding whose classification was non-obvious, evidence
   was mixed, or that landed `uncertain`. The four Props candidates go here with their evidence.
5. **Recommendations for ar-5-2** — THE FORMAL HANDOFF: name exactly the symbols confirmed
   `over-scoped-type-only` (and any confirmed `value-dead`), with their files. This is the narrowing
   scope `ar-5-2` reads at runtime. If the actionable set is empty, say so plainly.
6. **Out-of-scope observations** — anything noticed that a human should know but is outside the sweep's
   classification scope (code untouched).
7. **Git-status confirmation** — assert `git status` shows only the deliverable (and task-folder
   artefacts); no source-code change.

## Step 5 — Self-check before handoff

- The deliverable exists and every finding from the source has exactly one table row.
- Every row cites an evidence method appropriate to its artefact class (LSP for TS, string-key grep for
  dynamic, manual for PHP) — not a bare assertion.
- The four Props candidates each have a row and an evidence line.
- The Summary counts are consistent with the table body, and the actionable set in "Recommendations for
  ar-5-2" matches the `Actionable? = Y` rows.
- No declared non-goal was pushed into the actionable bucket (or, if one was, it is surfaced as a
  finding-of-note / out-of-scope observation for the human, not silently narrowed).
- `git status` reports only the deliverable — no source file changed.

If any self-check fails, fix it — but only by editing the deliverable, never by editing source.
