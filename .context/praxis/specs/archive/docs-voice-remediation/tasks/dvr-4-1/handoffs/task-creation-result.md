# Task Creation Result: dvr-4-1

## Task overview

- ID: `dvr-4-1`
- Title: Add vitest em-dash + banned-term detection gate across content and generated trees
- Phase: 4 (Detection gate)
- What it accomplishes: creates the durable, inventory-independent mechanism that fails the docs-site test suite if any em dash (U+2014) or scoped banned term reappears in the docs content or generated field-reference trees. It is the downstream *detection* half of the spec's defense-in-depth pair (the upstream *prevention* half is Phase 1's template wiring). It lands last so it is green on arrival: Phases 2 (generator fix) and 3 (content remediation) have already emptied both trees.

## Template catalogue patterns referenced

Adapting `generator/general.md` as a TypeScript vitest-check-module brief for the `docs-site` sub-package. This is a deliberate reuse of the shape proven by the phase's twin standard task `dvr-2-1` (also a JS/TS change in `docs-site`, also `docs-test`/`docs-build` validations, also empty `context[]` + a live runtime-read list per general.md's Mode-B canonical-project-files variant). Evaluator adapts `evaluator/prompt.md` under the Isolated Sub-Package Phase Profile (root tokens N/A, no browser, run the two docs-site tokens from inside the package). Documentation uses `deviation.md` because the allowlist is spec assumption A2 (MEDIUM confidence) and a surfaced-then-resolved false positive should be recorded as expected signal, not a failure. No new catalogue pattern proposed — the general.md-as-docs-site-TS-module adaptation is now used twice in this phase (dvr-2-1, dvr-4-1); if a third docs-site TS task appears it may be worth a `generator/docs-site-check.md` note, flagged here for the phase review to weigh.

## Validations rationale

`[docs-test, docs-build, docs-type-check]`, all three confirmed present in `.context/praxis/config/commands.json` (`docs-test` = `cd docs-site && npm test`; `docs-build` = `cd docs-site && npm run build`; `docs-type-check` = `cd docs-site && npm run type-check`). The gate is a vitest test, so it rides `docs-test` by auto-discovery — no new token is added (deliberate, per plan). `docs-build` is included because a stray test-only import or a top-level fs read at import time could break the astro build; the gate must not regress it. `docs-type-check` was added during the phase review (finding M2): the deliverable is a new `.ts` module and neither `docs-test` (vitest via esbuild) nor `docs-build` (astro) type-checks a `.test.ts` file, so a type error would otherwise ship uncaught. No `docs-check-field-reference` (the gate does not touch the generator or fragments) and no browser (no UI flow).

## Prompt design choices

The generator prompt is optimised against the single failure mode that matters for a detection gate: a gate that passes vacuously. It therefore mandates a mutation self-test (plant a U+2014 in a throwaway content file, confirm red, remove, confirm green) in the generator AND re-mandates it independently in the evaluator (the evaluator does not trust the handoff's claim). Three authoring-time discoveries are pre-solved in the prompt so the generator does not burn runtime rediscovering them:

- The `src/content` tree is nested and `check-field-reference.mjs` only reads a flat dir, so the walk must recurse — called out explicitly.
- `generate.mjs` exports `OUT_DIR`; import it rather than hardcode the generated path.
- The em-dash-glyph self-trip: dvr-2-1's recorded deviation (its first-draft regex pasted the literal glyph and reintroduced a real em dash into the test source); the prompt mandates the JavaScript Unicode escape (described in words, and by pointing at `generate.test.ts`'s correct matcher, rather than a pasted glyph) plus a codepoint-based self-sweep.

The banned-term allowlist is fully pre-solved from verified tree evidence: `\bsolution\b` (bare substring self-trips on `resolution` — two verified hits), `\bcomponent\b` singular (auto-skips the plural `components/` import paths, leaving two A5 code-surface prose files — two files but three token occurrences, since `config-and-yaml.mdx:140` carries two on one line — allowlisted per `(file, line)` so both occurrences on that line are exempted while a `component` on any other line is still caught), and the four-term scope (NOT the full 19 — `block` and the hype words are excluded for false-positive risk, a decision recorded so the generator does not widen it). No static context files were created: every reference is a canonical project file the generator reads live (smoke.test.ts, check-field-reference.mjs, generate.mjs, package.json, voice-rulebook.md/voice.yaml), matching dvr-2-1's Mode-B pattern; a frozen snapshot would risk drift against the live source the gate must actually match.

## Concerns and risks

- The allowlist is the one genuinely novel surface (A2). It is pre-solved against today's tree, but if content shifts before the task runs, a third singular-`component` prose site or a new `resolution`-like word could appear; the prompt instructs the generator to re-verify the two A5 files (three occurrences) are still the only singular hits at runtime rather than trusting the count, so this is contained.
- Recursion is the classic scope trap. Both the generator prompt and the evaluator emphasise dual-tree coverage, and the evaluator's mutation test is instructed to plant into a `src/content` SUBDIRECTORY specifically, to prove the walk descends rather than only reading the top level.
- Node `readdirSync(dir, { recursive: true })` requires Node 20+; it is available in this environment. If the generator prefers a manual recursive helper, that is equally acceptable and noted as such.
- Predecessor alignment: both trees are verified clean (dvr-3-review's independent re-run: `rg -c '\x{2014}'` = 0 across `src/content`, `_generated`, and `docs/` excluding node_modules; `content type` = 0 in prose), so the gate lands green. The four gated terms are confirmed still on the rulebook's banned list (dvr-1-2). No blocking predecessor deviations.
