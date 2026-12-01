# Task Creation Result — ffr-1-4

## Task overview

ffr-1-4 reworks `scripts/design-motion.mjs` — the spec's riskiest integration — for the Astro build-then-serve model from ffr-1-1, and updates `design-motion.test.ts`. The motion gate depends on a served URL mapping 1:1 onto an on-disk file for hidden dot-prefixed sibling temp-writes, plus a Vite-dev-mode CSS-fetch workaround; build-then-serve changes both. The Phase 1 boundary is the spec's go/no-go gate, so this task is `requires_human_review: true` and `default_model: opus`. Reading the live file during authoring surfaced four concrete build-vs-dev concerns that the prompt names explicitly.

## Template catalogue patterns referenced

Generator from `generator/general.md` (Node build-script rework), adapted into a self-contained prompt with an empty `context[]`, an annotated runtime-read list, and a Predecessor Output section pointing at ffr-1-1's handoff (authoritative for the built root, serve mechanism, stylesheet-link shape, and dotfile-serving behaviour). Evaluator is `evaluator/prompt.md` adapted to type-check/lint/test plus a bespoke live motion-manifest run that confirms all four risk surfaces. Documentation is `documentation/deviation.md`.

## Validations rationale

Widened from the plan's `[test]` to `[type-check, lint, test]`; all three exist in `config/commands.json`. The task edits the `.mjs` script and the `.test.ts` spec; type-check and lint are cheap insurance per `test-failures-never-out-of-scope`. The load-bearing signal, though, is the bespoke live `node scripts/design-motion.mjs <built-url>` run — the pure-function unit tests cannot exercise the URL→on-disk-sibling-write and CSS-fetch path, which is exactly the integration under risk.

## Prompt design choices

The prompt is optimised for the four risk surfaces discovered by reading the live file: (1) `urlToLocalPath`'s `PLAYGROUND_DIR` base must retarget the built tree; (2) dot-prefixed sibling temp files must be served (not filtered) by the static server; (3) the `?direct` CSS-fetch trick is a Vite-dev-mode artifact a real static `.css` no longer needs, and must be removed/gated with a re-verified assumption; (4) `STYLESHEET_LINK_RE`/`playground.css` may not match a built (possibly hashed) stylesheet link. It also names what to keep intact (`DETERMINISM_RULE_RE`/`stripDeterminismRule`, the pure Node-side functions) and the exact spec sites that hard-code the plain-Vite model (`variant-a.html` live-file drift proofs and `urlToLocalPath` assertions). It embeds `bundle-rebuild-precondition-for-typescript-regressions` by requiring the live verification to run against a freshly-built served page, and explicitly authorises surfacing a genuine blocker for the go/no-go gate rather than forcing a brittle pass. No static context staged; the file and the ffr-1-1 handoff are read live.

## Concerns and risks

This is the task most likely to iterate or to surface the go/no-go blocker. The dotfile-serving behaviour of the built-output server is not known until ffr-1-1's serve mechanism is fixed, and if dot-prefixed siblings are not served the temp-file strategy needs rethinking (named in the prompt). The `?direct` removal depends on the built server returning real `text/css` — the prompt tells the generator to re-verify rather than assume. The bespoke live run depends on a served built playground; both prompts provide a caveated Read-verify fallback but flag the reduced confidence, because this is the integration the whole Phase 1 gate turns on. If the generator cannot make the gate green at acceptable cost, that outcome must reach the ffr-1-review human-decision gate intact rather than being papered over.
