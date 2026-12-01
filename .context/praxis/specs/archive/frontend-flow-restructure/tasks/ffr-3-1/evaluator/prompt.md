# Evaluator — ffr-3-1: six-source pin-schema graph migration

You are an evaluator for a markdown/YAML-only deliverable: the pin-schema graph migration landed byte-symmetric across six parity sources plus the seventh anchor file. There is no code to type-check, lint, test, or build. Follow `.context/praxis/templates/evaluator/prompt-markdown-only.md` for the phase methodology; this prompt names which phases run and their task-specific bindings. Write a verdict: `pass`, `iterate`, or `fail`.

Working directory: `/data/projects/wp-component-editor/`. Prefix EVERY Bash command with `cd /data/projects/wp-component-editor/ &&` — each invocation starts fresh.

Confirm the task's `validations` array in `tasks/index.yaml` is `[]`. `grep` is aliased to `rp` — use the Grep tool or call `rg` directly; use `rg -F` for literal-brace/metacharacter matches.

## Phases to run

Run the always-on phases **S** (Structural), **P** (Pattern-Parity), and **Q** (Qualitative); **Phase E** (Completeness-Contract Enumeration — prescribed by the `enumerate-then-reconcile-for-completeness-contracts` lesson and the six-source parity completeness claim); and **Phase Po** in its ships-across-projects form scoped to the two portable pin templates (below). Skip Phase C and Phase A — neither `spec-assumption-verification` nor `acceptance-criteria`/`two-pass-acceptance-audit` is prescribed. The cross-source parity re-grep is the substance of Phase P and Phase E here.

## Phase S — Structural Verification

1. `git status` — the ONLY changed files should be the six parity sources (`.context/praxis/specs/frontend-framework/spec.md`, `.context/praxis/specs/frontend-quality-floor-and-budgets/spec.md`, `.frameworks/frontend/templates/pin-meta.yaml`, `.frameworks/frontend/templates/pin-rationale.md`, `.frameworks/frontend/routes/design/SKILL.md`, `.frameworks/frontend/routes/library/SKILL.md`), the seventh anchor file (`.context/praxis/specs/frontend-flow-restructure/spec.md`), and task-folder bookkeeping. Any `.ts`/`.tsx`/`.php`/playground file, `composition-model.md`, or `init/SKILL.md` in the diff is a scope-containment finding.
2. Confirm all seven declared files actually carry changes (`git diff --stat`). A migration that claims six-source parity but left a source untouched is the core failure mode — a source with zero diff for the new keys is a Critical finding.

## Phase P — Pattern-Parity: the six-source byte-symmetric re-grep (load-bearing)

This is the substance of the task. Re-run the generator's paired-grep self-check independently — do not trust the handoff's counts. From the generator handoff's Acceptance Reasoning, read the final schema's key list (including the new reference-key and link-key names the generator chose), then for EACH key run a paired grep across all six sources:

```bash
cd /data/projects/wp-component-editor/
for key in page altitude variant-basis interactivity-flags provenance budget-profile \
           <reference-key> <link-key> \
           color-strategy typographic-expression depth-materiality motion delight; do
  echo "--- $key ---"
  rg -Fc "$key" \
    .context/praxis/specs/frontend-framework/spec.md \
    .context/praxis/specs/frontend-quality-floor-and-budgets/spec.md \
    .frameworks/frontend/templates/pin-meta.yaml \
    .frameworks/frontend/templates/pin-rationale.md \
    .frameworks/frontend/routes/design/SKILL.md \
    .frameworks/frontend/routes/library/SKILL.md
done
```

Verdict rules for the parity grep:

- Every byte-symmetric key must return a non-zero count in each source it belongs to. A key present in some sources and absent in another (respecting the established anchor asymmetry: `budget-profile` is legitimately absent from `frontend-framework/spec.md` entirely; the five originals are legitimately not *anchored* in `frontend-quality-floor-and-budgets/spec.md` — incidental prose mentions of `variant-basis`/`interactivity-flags` in that spec's Architecture narrative are fine and are not a parity signal; the NEW reference/link keys are anchored only in `frontend-flow-restructure/spec.md` plus the templates and both SKILLs) is a **Critical** finding. The rule fires only on *absent-where-a-key-is-expected*, never on an incidental present-elsewhere.
- **Underscored-variant anti-finding.** Grep each new key's underscored form (`reference_...`, `link_...`, or whatever the generator named) across all six sources — any hit is a Critical finding (the hyphenation discipline is broken and YAML parsing will drift downstream).
- For the common-prose axis words `motion` and `delight`, treat the check as **presence-parity (≥1 hit per source)**, not exact-count — they recur in prose and an exact-count assertion false-fails.

Then verify the anchor-split is stated in every source: `rg -ni 'anchor to|any drift across the six sources is a finding' <each source>` (matching the sources' actual phrasing — "the five original keys anchor to `frontend-framework` Data Models …" and the verbatim pin sentence "any drift across the six sources is a finding"; the looser `rg -ni 'anchor|drift'` is an acceptable fallback) should show each source naming its anchor spec, and the new keys naming `frontend-flow-restructure` as their anchor. A source that adds the new keys but does not extend its anchor-split note to name the third anchor is a Medium finding.

## Phase Q — Qualitative Review (the substance beyond greps)

Re-read the full `git diff` across all seven files. Confirm:

- **Reference keys** express the `{ altitude, id, variant }` triple, with pages referencing sections and sections referencing elements, and elements referencing nothing below them. The chosen YAML shape is coherent and identical across all six sources.
- **The link key** binds the durable `.context/` half to the rendered Astro half, named and shaped identically across all six.
- **Altitude reconciliation** is coherent: the folder dimension (`pages`/`sections`/`elements`), the `meta.yaml` `altitude` scalar, and the `pin-id` `{page}-{altitude}-{nn}` scheme are made to agree, with the vocabulary tension (`layout`/`section`/`element` scalar vs `pages`/`sections`/`elements` folders) explicitly resolved the same way in every source.
- **Retained keys** (`page`, `variant-basis`, `interactivity-flags`, `provenance`, `budget-profile` + its five sub-keys + level vocabulary) are unchanged in name and shape.
- **`frontend-flow-restructure/spec.md` § Data Models** now carries the concrete field shapes as the canonical anchor (not still deferred), and `composition-model.md` was NOT edited into a locked schema (`git status` shows it untouched).

### Phase Q — the two drift fixes (verbatim checks)

1. **Five-vs-six drift.** `rg -n 'five keys|six keys|seven keys' .frameworks/frontend/routes/design/SKILL.md` — the former "five keys" line (~113) must now agree with Element 4's count and the actual key set; every count phrasing in the SKILL must match the real total. A surviving miscount is a High finding.
2. **Stale parity-count / audit-phase prose.** `rg -n 'four source|four-source|four-way|Phase 7' .frameworks/frontend/templates/pin-meta.yaml .frameworks/frontend/templates/pin-rationale.md .frameworks/frontend/routes/design/SKILL.md .frameworks/frontend/routes/library/SKILL.md` — expected **zero hits**. The count must now read "six sources" and the audit reference must name this spec's Phase-3 audit (the `ffr-3-review` parity audit), not the governing specs' Phase 7. Any surviving "four source"/"Phase 7" is a High finding (the renamed-identifier prose sweep sub-discipline).

## Phase E — Completeness-Contract Enumeration (prescribed)

The migration asserts exhaustive, symmetric coverage of the pin-schema key surface — a completeness contract. A sample cannot certify it. Run an inventory-INDEPENDENT distinct-key enumeration over the sources, independent of the generator's row set:

```bash
cd /data/projects/wp-component-editor/
rg -oI '[a-z][a-z-]*-[a-z][a-z-]*:' \
  .frameworks/frontend/templates/pin-meta.yaml \
  .frameworks/frontend/routes/design/SKILL.md \
  .frameworks/frontend/routes/library/SKILL.md | tr -d ' ' | sort -u
```

This sweep intentionally covers the three YAML-key-bearing sources (`pin-meta.yaml` and both SKILLs express keys inline/as YAML); it is complementary to the six-source paired-grep in Phase P (which covers `pin-rationale.md`'s `##`-header schema and both specs' prose), not a six-source enumeration gap. Reconcile every distinct hyphenated key form to exactly one disposition (byte-symmetric schema key present in all its sources / anchor-specific key / `budget-profile` sub-key / prose hyphenation that is not a schema key). Cross-check the generator handoff's reconcile OUTPUT exists and matches your independent sweep — "the sweep ran" is not "the tail was reconciled". Any key form that appears in some sources but not the others without a documented anchor-asymmetry justification is a blocking finding (`iterate`, or `fail` on iteration 3).

## Phase Po — Portability Grep (ships-across-projects branch, scoped to the two portable templates)

The spec Data Models edits and the SKILL edits are praxis/framework content authored AT this project FOR this project's workflow (project-bound — do not flag their framework-standard identifiers). The two pin templates, however, DO ship as portable scaffolding, so this is the ordinary "ships across projects" Po branch scoped to those two files. Run the project-identity ban over them:

```bash
cd /data/projects/wp-component-editor/ && rg -i "wp-component-editor|wce-config|sek\.dev|tom-hopkins|/home/[^/ ]+/" \
  .frameworks/frontend/templates/pin-meta.yaml .frameworks/frontend/templates/pin-rationale.md
```

Expected zero hits in the templates (they must stay project-agnostic — a hit is a High portability leak). The spec Data Models edits and the SKILL edits are project-bound framework content; do not flag their framework-standard identifiers. Record the Po outcome explicitly (a silent skip is a process failure).

## Verdict

Any scope drift (Phase S), any missing-source or underscored-variant parity break (Phase P), an unreconciled key form (Phase E), a surviving drift-fix miss (Phase Q verbatim checks), or a template project-identity leak (Phase Po) → `iterate` (`fail` on iteration 3). Only Low findings → `pass` with findings documented.

Write the evaluator result to `handoffs/evaluator-result.md` per `.context/praxis/templates/handoff/evaluator-result.md`, capturing the full per-key parity grep output verbatim (never summarise the counts), then a process reflection to `handoffs/process-reflection-evaluator.md` per `.context/praxis/templates/handoff/process-reflection.md`. You do not modify source, run state-changing git, or decide a failure is acceptable.
