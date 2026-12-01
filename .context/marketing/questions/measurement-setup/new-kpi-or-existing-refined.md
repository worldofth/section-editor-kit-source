# If a new measurement need just surfaced, is it really a new KPI — or is it the same objective being measured more precisely?

## Purpose

This question closes the `candidate-kpi-routing` lens by disambiguating between two different outcomes a surfaced need can lead to: a genuinely new objective that needs its own new KPI, or an existing objective whose current KPI just needs a more precise definition. Routing correctly here determines whether the need goes to kpi-definition as a brand-new entry or as a refinement to an existing one.

## Expectation

A generative answer traces the surfaced need back to whichever existing objective it's closest to and honestly judges whether it's a refinement of that objective's KPI or a genuinely distinct thing worth its own id. A shallow answer defaults to treating every new need as a brand-new KPI without checking whether it actually just sharpens something already being measured.

## Deployment hints

Deploy directly after `unassigned-measurement-need`, once a candidate has been named precisely — this question decides how it gets routed. Either outcome still routes back through kpi-definition's authority; this workshop never resolves the question by minting or redefining an id itself.

## History

- source: authored for the seed corpus, 2026-07-21
- weight history: [initial: 3 at 2026-07-21]
