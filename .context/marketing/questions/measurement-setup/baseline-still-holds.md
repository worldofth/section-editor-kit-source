# Does the baseline already on record for this KPI still hold, or has something changed since it was set that means it needs refining?

## Purpose

This question opens the `baseline-confirmation` lens by treating a recorded baseline as provisional rather than permanent. A baseline set during kpi-definition can become stale by the time measurement-setup actually wires the source — conditions change, a first real reading becomes available, or the original number turns out to have been a rough guess that a live source now corrects.

## Expectation

A generative answer checks the current baseline against what's actually knowable now and either confirms it or names a specific refinement with a reason. A shallow answer accepts the recorded baseline without checking, even when a live source now makes a more accurate number available.

## Deployment hints

Deploy once source-wiring is settled for a given KPI — a baseline is easier to confirm or refine once there's a real source to check it against. This workshop confirms or refines the baseline kpi-definition recorded; it does not redefine what the KPI measures.

## History

- source: authored for the seed corpus, 2026-07-21
- weight history: [initial: 3 at 2026-07-21]
