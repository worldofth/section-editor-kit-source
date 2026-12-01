# Is there an audience segment right now with no dedicated page or path of its own — just funnelled into the same generic destination as everyone else?

## Purpose

This question continues the `destination-mapping` lens by looking specifically for the absence of a mapping rather than confirming one that already exists. A segment with no dedicated path is easy to overlook precisely because nothing is visibly broken — traffic still lands somewhere, it just doesn't land anywhere built for that segment's specific need.

## Expectation

A generative answer names a specific segment currently funnelled into a generic page and is honest about the mismatch — "yes, actually, our newest tier just gets sent to the same page as everyone, and it doesn't really speak to their situation." A shallow answer assumes every segment is adequately served by the general site without checking each one against `segment-destination-page`'s findings.

## Deployment hints

Deploy after `segment-destination-page` has been asked for each named segment — this question is the explicit gap check across the full set, not a per-segment question in its own right. Where a gap surfaces, flag it for `friction-point-for-segment` as a concrete friction finding.

## History

- source: authored for the seed corpus, 2026-07-20
- weight history: [initial: 3 at 2026-07-20]
