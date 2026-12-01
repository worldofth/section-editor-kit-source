# Task Creation Result — skt-6.5-1

## Task overview

- **ID / title**: skt-6.5-1 — Tighten the commented-template convention (add the no-build/decision-
  narration rule + the callout comment as the anti-example).
- **Phase**: 6.5 (Teaching-voice header comments). This is the phase's foundation task: it
  establishes the razor that skt-6.5-2 … skt-6.5-6 apply when they rewrite the two themes' header
  comments from a praxis-build voice into an end-user teaching voice.
- **What it accomplishes**: Phase 6 confirmed the section comments are *accurate* (A6) but they were
  written in a build voice — they narrate task ids, iterations, source-of-truth build-verification,
  and assumption notes. The existing convention doc's terseness discipline catches verbosity but not
  build/decision narration. This task extends the doc with (a) an explicit no-build-narration rule,
  (b) a keep-vs-cut razor separating load-bearing teaching facts from build archaeology, and (c) the
  live callout comment as a worked over-narrated anti-example (a peer to the doc's existing
  *uncommented* cta-1 contrast).

## Template catalogue patterns referenced

- **Base**: `templates/base/standard-pipeline.yaml` (three-step generator/evaluator/documentation).
- **Generator**: adapts `templates/generator/general.md` — a markdown convention-edit that extends an
  existing doc rather than authoring a new file. No react/php-specific sections apply.
- **Evaluator**: `templates/evaluator/prompt-markdown-only.md` — validations `[]`, so Phase 1 is
  dropped; Phases S/P/Q are the substance and Phase Po is skipped with the codified praxis-content
  rationale. The Q phase is tuned to this deliverable: it greps the doc's anti-example quote against
  the live callout template (the quote must be real, not fabricated), cross-checks the forbidden-forms
  list against the archaeology actually present in the live comments, and audits that the keep/cut
  razor would not cut a load-bearing note.
- **Documentation**: `templates/documentation/deviation.md` — phrasing latitude is expected; records
  the explicit "A6 stays Confirmed, no row closes this phase" AVL disposition.

## Validations rationale

`validations: []`. The deliverable is a single markdown convention doc with no automated check
surface — nothing renders (no browser), it is not a section YAML (no lint-config), and it contains no
executable code. Confirmed against `.context/praxis/config/commands.json`: no command applies.

## Prompt design choices

The generator prompt is optimised for one outcome: a self-contained, quotable razor. It directs the
generator to runtime-read the live callout comment in both themes as the anti-example source (rather
than paraphrasing), enumerates the exact forbidden forms drawn from the real comments so the rule is
greppable by the downstream cluster tasks, and pins the keep-vs-cut razor with concrete KEEP/CUT
lists so a cluster author gets a determinate answer per line. It explicitly bounds the task to
editing only the convention doc — the callout templates are quoted, not edited (that is skt-6.5-5).
No static context files were created: the generator reads the live convention doc and the live
callout comments directly, which carry more signal than any restatement.

## Post-authoring-review revisions

The Phase 6.5 authoring review flagged a self-contradiction: the convention doc's OWN Hero worked
example modelled `eyebrowIcon … matches ksIcon` — a design-source cross-reference the new rule forbids.
The generator prompt now carries a one-exception instruction to scrub that clause (and any `Hero.astro`
phrasing) from both engine idioms of the preserved Hero example, replacing it with a teaching-voice
degradation note; this is the single permitted edit to pre-existing doc content. The evaluator Phase Q
gained check 6 (`rg 'matches ksIcon|Hero\.astro|ksIcon'` must return zero hits) so the canonical
exemplar cannot model a phrasing its own rule bans.

Round 2 (re-review): the check-6 grep was narrowed from `matches ksIcon|Hero\.astro|ksIcon` to
`matches ksIcon|Hero\.astro`. The bare `ksIcon` alternative over-matched the doc's legitimately-preserved
`{{ $data['ksIcon'] }}` kitchen-sink example in the pre-existing Inline-threading definition (which the
generator must NOT touch), contradicting the "zero hits" phrasing; the `matches ksIcon` alternative
already targets the Hero-example clause specifically.

## Concerns and risks

- **Razor sharpness is the whole deliverable.** If the keep/cut line is drawn vaguely, every cluster
  task re-litigates it. The evaluator's Q3 check (the razor must be operational, not vague, and must
  not cut a load-bearing note) is the guard.
- **Anti-example fidelity.** The doc must quote the *real* callout comment; a paraphrased anti-example
  would be a High finding (evaluator Q1 greps the quote against the live file).
- **Accuracy non-regression.** The doc must state that cutting voice never cuts the field/shape/
  threading facts, so no cluster task strips a real shape note as "too detailed." Evaluator Q4 guards
  this; the phase review (skt-6.5-review) re-checks A6 accuracy across all rewritten comments.
