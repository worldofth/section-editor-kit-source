# Process Reflection: Evaluator (dvr-3-6, iteration 1)

1. **The per-file `rg -c '\x{2014}'` empty-output gotcha (flagged in dvr-3-5's process
   reflection as a template-fix candidate) was anticipated this run**: running the combined-file
   invocation across all four pages returned no output at all (exit 1) rather than a `0` per
   file, because ripgrep's `-c` omits zero-match files entirely instead of printing `file:0`.
   Read this as "zero matches across all four files" rather than mis-reading the empty output as
   a tool failure — consistent with dvr-3-5's iteration-1 and iteration-2 evaluators independently
   hitting and correctly interpreting the same behavior. This is now the third task in the phase
   confirming the pattern; the template-level fix suggested in dvr-3-5's reflection (loop per-file
   or document the empty-output-means-zero convention explicitly in the Phase E command example)
   remains outstanding and worth landing before a fourth evaluator re-derives it.

2. **No A5 `component`-reword hazard arose, and verifying that required no extra work beyond
   reading the generator's own reasoning.** The generator's handoff explicitly noted that
   `component` never appears in these four pages' prose (they use `sections`/`children`/`field`/
   `tabs` vocabulary). A banned-term grep independently confirmed zero `component` hits, so no
   codebase cross-check against `src/` (the kind dvr-3-5's evaluator had to run against
   `FieldRenderer.tsx` / `SectionsField.tsx` doc comments) was needed here — the hazard simply
   didn't surface in this task's source material. Recording this as a clean-run rather than a
   near-miss, since the generator's own scoping claim was independently verifiable via a single
   grep rather than requiring trust.

3. **The terminology sweep's `content type` → `post type` fix was the only prose terminology
   change in the four pages, and it sat adjacent to a genuine code identifier (`content-type`
   REST query param) and a genuine UI label (bolded **Post Type** tab name) in the same file.**
   Distinguishing "prose generic-language fix" from "code identifier, leave alone" from "UI
   label, already correctly cased" required reading all three occurrences in context rather than
   trusting a single grep count — the grep confirms *count*, not *classification*. This is the
   same discipline dvr-3-5's evaluator applied to the `component`/`FieldRenderer` collision, just
   with a clean outcome this time (all three classifications were already correct in the
   generator's edit).

## Predecessor reads

predecessor_reads:
  - task_id: "dvr-3-5"
    handoff: "handoffs/process-reflection-evaluator.md"
    notes: "source of the per-file rg -c empty-output convention and the A5 component/renderer
      collision precedent; both patterns checked against this task's material"
  - task_id: "dvr-3-6"
    handoff: "handoffs/generator-result-1.md"
    notes: "this task's generator handoff; Acceptance Reasoning section independently re-verified
      rather than trusted, per two-pass-acceptance-audit discipline even though that lesson isn't
      formally prescribed on this task"

## Clean runs

- `docs-build` exited 0 on first attempt, 32 pages built, matching the generator's claimed count.
- `git status --short` / `git diff --stat` both returned exactly the expected shape on first
  call — no rogue file changes to reconcile.
- All three Phase E sweeps (em dash, `content type`, ` -- ` substitute) returned clean on first
  run across all four files simultaneously.
- Banned-term grep and heading-policy grep both returned clean on first run.

## Suggestions

- Land the Phase E command fix in `evaluator/prompt.md` (or the shared markdown-only template)
  that either loops the `rg -c '\x{2014}'` invocation per-file or documents explicitly that empty
  combined-file output means "zero matches in every file" — this is now the third consecutive
  schema-evolution-family task (dvr-3-5 iter-1, dvr-3-5 iter-2, dvr-3-6) where the evaluator had
  to independently re-derive this reading. It's cheap to fix once at the template level.
