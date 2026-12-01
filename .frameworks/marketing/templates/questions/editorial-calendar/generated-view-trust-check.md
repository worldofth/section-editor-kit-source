# If you looked at your calendar's grid or list view right now, would you trust it to be accurate — or does it lag behind what's actually been entered?

## Purpose

This question opens the `generated-views-only` lens by testing the convention's most important structural guarantee: that any grid or list view is generated from the individual piece files, never hand-maintained separately. A view that's drifted out of sync signals either a broken generation step or a hand-edit that snuck in — both worth catching before the drift compounds.

## Expectation

A generative answer checks a specific view against a specific recent piece file and confirms — or honestly reports a mismatch. A shallow answer assumes the view is accurate without checking, or reveals under questioning that the view has been edited directly rather than regenerated.

## Deployment hints

Deploy as a light system-integrity check, not a deep audit — a quick spot-check against one or two recent entries is usually enough to surface whether the discipline is holding. If a mismatch turns up, name it plainly as a process gap rather than a one-off mistake, since a hand-edited view will drift again the next time it happens.

## History

- source: authored for the seed corpus, 2026-07-21
- weight history: [initial: 3 at 2026-07-21]
