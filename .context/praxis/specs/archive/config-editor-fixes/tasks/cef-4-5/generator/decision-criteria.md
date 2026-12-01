# Decision Criteria — SD-2b Remediation Shape

The findings document lists three remediation shapes for SD-2b. This file lays out the trade-offs so the agent can pick consciously rather than picking the first plausible option.

## Shape (a): Emit `[]` (empty sequence literal)

The serialiser is configured (via flag, custom dumper, or post-process) to render empty PHP arrays as `[]` (empty sequence) instead of `{  }` (empty mapping).

**Pros:**
- The `fields` key is always present — downstream consumers do not need to defensive-check for absence
- YAML readers see consistent shape: `fields` is always a sequence (populated or empty)
- Minimal change to call sites — the serialiser does the work

**Cons:**
- Symfony YAML may not have a built-in flag for this; may require subclassing the dumper or post-processing the output
- Empty sequence `[]` is still odd-looking in YAML — most authors would not write it themselves

**When to pick:** when the schema requires `fields` to be present (i.e., the consumer crashes or warns if the key is absent).

## Shape (b): Omit the `fields` key entirely when empty

Before serialising, check whether `fields` is empty; if so, do not include the key in the output array at all.

**Pros:**
- Cleanest YAML output — no empty placeholder appears
- Matches authoring convention — humans omit empty keys rather than writing `fields: []`
- No serialiser configuration needed — pure transformer logic

**Cons:**
- Requires every consumer to handle the "key absent" case alongside "key present and populated"
- May break a load path that assumes `fields` is always present
- If the load path adds an empty `fields: []` back when reading, the round-trip is asymmetric (missing on disk, present in memory)

**When to pick:** when the consumer (load path, validators, downstream serialisers) tolerates missing `fields` keys gracefully OR can be updated to do so.

## Shape (c): Guard at the call site

In `transformFieldsToConfig` (or wherever empty input is processed), add a guard so the function returns a value the serialiser renders as a sequence — for example, return `null` (and have the call site omit the key) or return a sentinel that the dumper handles correctly.

**Pros:**
- Localised fix — change is at the call site, not the serialiser
- Can be combined with shape (a) or (b) — guard returns a value that triggers the desired output

**Cons:**
- Less clean than the alternatives — adds branching at the call site
- May need to be repeated at every empty-array call site that has the same problem
- Couples the call-site logic to YAML serialiser behaviour

**When to pick:** when the empty-array case is rare and one-off, AND the serialiser is shared with paths that legitimately want `{  }` for other reasons.

## Decision Heuristic

1. **Audit other call sites first.** Grep for other `transformFieldsToConfig([])` patterns or other empty-array serialisations in `ConfigTransformer.php`. If multiple sites have the same issue, shape (a) (serialiser-level fix) is likely the right answer because it fixes them all uniformly.
2. **Check the load path.** Read `unflattenTypeOptionsToEditor` (or equivalent) to see how it handles a missing `fields` key vs an empty-array `fields` key. If the load path tolerates either, shape (b) is viable.
3. **Test the consumer expectations.** Are there places in the React editor or PHP rendering layer that would crash or behave differently if `fields` is absent? If yes, shape (b) is risky; prefer (a).
4. **Default to shape (b)** if the codebase shows authoring conventions that favour omitting empty keys (most YAML codebases do). Otherwise default to shape (a).

## What the agent does

After reading the trade-offs above and exploring the codebase:

1. Pick a shape with explicit rationale
2. Implement it
3. Audit other empty-array sites in `buildNestedFieldsForConfig` (other cases beyond `'repeater'`) — apply the same shape if they have the same issue
4. Construct a test case that genuinely triggers SD-2b — either a PHPUnit test against `transformFieldsToConfig([])` directly (run via `make test`), or a synthetic fixture exercised through the browser scenario
5. Document the decision and its scope in the handoff so the human-review step can assess it
