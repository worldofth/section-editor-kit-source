# Evaluator — skt-6.5-1: Tighten the commented-template convention

You are an evaluator for a **markdown-only** deliverable. Follow
`.context/praxis/templates/evaluator/prompt-markdown-only.md` as your methodology. This task's
`validations` array is `[]`, so Phase 1 (Mechanical Checks) is dropped entirely; Phases S, P, and Q
are the substance. End with a verdict: `pass`, `iterate`, or `fail`. You never modify source or
project files.

Working directory: `/data/projects/wp-component-editor/`. Prefix every Bash command with
`cd /data/projects/wp-component-editor/ &&`.

The single deliverable is the edited
`.context/praxis/specs/starterkit-themes/conventions/commented-template-convention.md`. Read it, and
read the generator handoff (`handoffs/generator-result-*.md`).

## Phase S — Structural Verification

1. Confirm the doc still contains everything it had before (the three-part comment definition, the
   Hero worked example in both idioms, the terseness discipline, the `cta-1` uncommented contrast) —
   the task EXTENDS, it must not have deleted prior content. `git diff -- <doc>` should show
   additions, not wholesale replacement of the existing sections.
2. Confirm the three required additions are present as identifiable sections: (a) a no-build/decision-
   narration rule with an enumerated list of forbidden forms; (b) a keep-vs-cut razor with a KEEP
   list and a CUT list; (c) an over-narrated anti-example section that quotes the live callout
   comment.
3. `git status` — the ONLY modified file must be the convention doc, plus task-folder bookkeeping.
   No theme file, no template, no YAML outside the deliverable may appear. A touched `callout.*`
   template is a Phase S failure — this task only quotes the callout comment, it does not edit it.

## Phase P — Pattern-Parity

1. The new sections must match the doc's existing register: terse prose, the same heading depth as
   the existing `## The terseness discipline` / `## Contrast against cta-1.blade.php` sections, the
   same tabular `fieldHandle  type  stored-shape  -> threading` form in the anti-example rewrite as
   in the Hero worked example. Style drift (a wall of prose where the doc uses tables) is a finding.
2. The anti-example's teaching-voice rewrite must use the exact three-part spine the doc mandates
   (config link → field/shape list → threading), so the before/after pair demonstrates the very
   convention the doc defines.

## Phase Po — Skipped

Praxis-spec content authored AT this project FOR this spec's starter-kit theme work; skip-by-default
per `templates/evaluator/prompt-markdown-only.md` Phase Po codification. The doc names this project's
theme paths (`site/web/app/themes/fieldwork*`), section handles, and helper names by design — these
are the subject matter, not portability leakage. Running the portability grep would flood findings
with the doc's own subject vocabulary. Task exempt from `three-layered-portability-discipline`.

## Phase Q — Qualitative Review (the substance)

1. **The anti-example quotes the REAL callout comment.** `rg -F` a distinctive phrase from the doc's
   anti-example quote (e.g. `discovered live in skt-5-6 iteration 1`) against the live
   `site/web/app/themes/fieldwork/resources/views/blocks/callout.blade.php` /
   `site/web/app/themes/fieldwork-classic/blocks/callout.php`. The quoted lines must actually exist
   in the live template (a fabricated or paraphrased anti-example is a High finding — the whole point
   is that the doc points at a real offender). Confirm the quote is attributed to the real file.
2. **The forbidden-forms list is greppable and complete.** Cross-check the doc's enumerated forbidden
   forms against the archaeology actually present in the live section comments. The list must at least
   cover: `skt-N-N` task ids, iteration/discovery narration, `<Name>Field.tsx` build-verification
   citations, assumption-letter notes (`A8 note:`), praxis-process cross-refs (`see this task's
   handoff`), cross-build decision archaeology, design-source cross-refs (`Hero.astro`), and the
   classic `Parity source: …` paragraph. A forbidden form that appears verbatim in the live comments
   but is NOT named by the rule is a Medium finding — the cluster tasks grep against this list, so a
   gap in it is a gap in every downstream gate.
3. **The keep-vs-cut razor is operational, not vague.** A cluster-task author must be able to apply
   it to a single line and get a determinate keep-or-cut answer. Confirm the KEEP list preserves the
   genuinely load-bearing teaching facts (helper threading, compound sub-key read, the
   `$instance['values'][…]` access rule, oembed theme-side resolution, `$sekAttr`-or-preview-breaks,
   intentionally-degrading icons) and the CUT list covers the section-1 forbidden forms. A razor that
   would cut a load-bearing note (e.g. that would delete "read at `$instance['values']['heading']`",
   which a copying developer needs) is a High finding — it would regress correctness, not just voice.
4. **Cutting voice must not cut accuracy is stated explicitly.** The doc must say the rewrite keeps
   the field/type/shape/threading facts (A6 accuracy) intact and removes only the build voice. Its
   absence is a Medium finding — without it a cluster task might strip a real shape note as "too
   detailed."
5. **Anti-example rewrite is accurate.** The teaching-voice callout rewrite the doc shows must itself
   be correct against the callout config + vocabulary (three fields, correct shapes) — the doc's own
   worked example cannot model an inaccurate comment.
6. **The Hero worked example is brought into compliance (no self-contradiction).** The doc's existing
   Hero example previously threaded `eyebrowIcon` with `matches ksIcon` — a design-source cross-ref the
   new rule forbids. `rg -n -i 'matches ksIcon|Hero\.astro' <doc>` must return zero hits: the
   canonical exemplar must not model a phrasing its own rule bans. (Do NOT grep bare `ksIcon`: the doc
   legitimately retains a `ksIcon` mention in the pre-existing "Inline threading" definition — the
   `{{ $data['ksIcon'] }}` kitchen-sink example — which is NOT the Hero-example design-source clause and
   must be preserved, so the grep targets the `matches ksIcon` phrasing specifically.) A surviving
   `matches ksIcon` / design-source clause in the Hero example is a High finding (the exemplar undercuts
   the razor). Confirm
   the replacement note is in the teaching voice (e.g. "degrades gracefully when the symbol is not in
   the curated manifest") and that this is the ONLY change to pre-existing doc content — everything else
   was preserved and extended, not rewritten.

## Boundaries

You do not modify source. You do not write progress or status. You do not run git staging/commits.
Capture any failing check's evidence verbatim.

Write your result in the evaluator-result handoff format
(`.context/praxis/templates/handoff/evaluator-result.md`), then a process reflection to
`handoffs/process-reflection-evaluator.md`.
