# What's the weekly time cost of the cadence you just named, and how does that compare against what's already committed elsewhere in the capacity envelope?

## Purpose

This question opens the `capacity-cost-check` lens by forcing the channel instance's proposed cadence to be costed and summed against the cycle's settled envelope, rather than accepted on the strength of sounding reasonable. It is the same envelope-arithmetic discipline `capacity-envelope.md` establishes, applied here to one specific channel's commitment rather than the whole cycle's activity mix at once.

## Expectation

A generative answer does the arithmetic explicitly — a named weekly hour cost for this channel's cadence, set against a named remaining balance in the envelope — and states plainly whether it fits. A shallow answer estimates the cost is "manageable" without naming a number, or names a number without checking it against anything.

## Deployment hints

Deploy once cadence and format are settled, before the session closes — this is the check that catches an otherwise-reasonable-looking cadence that quietly doesn't fit. When the sum exceeds what's left in the envelope, move directly to naming what comes off the table rather than letting the gap go unaddressed; reference the envelope recorded in the active cycle's capacity artefact rather than re-deriving the figures here.

## History

- source: this project's discovery research corpus on solo-practitioner marketing capacity, synthesised for the seed corpus, 2026-07-21
- weight history: [initial: 3 at 2026-07-21]
