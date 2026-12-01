# Spec Assumption Verification

**What we learned**: Before baking a spec-author assumption into prompts, scenarios, or task implementations — category exclusions, assumed routes, "internal-only" labels, URL conventions — verify against real authoring workflows or source code. Assumptions that look plausible often silently fail: the category the spec author calls "structural" is a first-class authoring tool; the URL that looks registered silently resolves to a fallback handler; the "excluded" type is essential to a workflow the spec didn't enumerate.

## Sub-patterns

### Category-assumption verification

When a spec excludes a category of types (or features, or users) from some surface, verify against actual authoring workflows before locking it in. Categories the spec author treats as "noise" or "internal-only" are often first-class tools to the people doing the work.

**Origin**: config-editor-v2's spec.md excluded `tab`, `children`, and `sections` from the user-selectable picker as "structural, not user-selectable." Phase 6.5 implementations ignored this line and added picker-visible YAML files for all three; the full-spec review flagged this as high-severity drift. The human's disposition: the spec was wrong — these three are essential authoring tools (tabs group fields, children nest fields, sections embed handles in content types). The corrective action was to rewrite the spec, not filter the picker.

**Applies to**: Spec statements of the form "X are excluded from Y" / "not user-selectable" / "internal-only"; type taxonomies that sort members into "normal" and "special" buckets based on spec-author intuition rather than observed usage; any spec clause that preemptively narrows an interaction surface without citing an authoring workflow that would be broken by the wider surface.

**How to verify**: Walk through each "excluded" item and ask: "If this were available in the picker, what workflow would break? What workflow would it enable?" If the answer to the first is "nothing, it just feels structural" and the second is "several real authoring paths get easier," the exclusion is spec-author aesthetic, not a real constraint. Surface these cases during spec review rather than baking them into downstream prompts.

### URL-assumption verification

Before baking a URL into a browser scenario or task prompt, verify the route exists — grep the router file or run a smoke navigation. Non-existent routes may silently resolve to a fallback handler, making the failure invisible until much later. An assumed URL that looks plausible but is never registered wastes a full iteration before the evaluator catches the wrong-surface failure.

**Origin**: config-editor-fixes Phase 6 (cef-6-2) iteration 1 chose an integration site based on a `type=field-type` URL assumed to exist in the PHP router. The spec was authored on that basis. Iteration 2's evaluator caught that the assumed URL silently resolved to a fallback handler, so the browser scenario was exercising the wrong surface. The fix was to select `ComponentBody.tsx` as the integration site — an existing, verified route. Cost: one full generator + evaluator cycle lost to a wrong-surface choice invisible at spec-authoring time. The failure signature is not an error — it is a valid page load at the wrong destination.

**Applies to**: Any task that includes browser scenarios navigating to a specific admin page URL; spec authoring that references a PHP route by approximate name or assumed convention; task prompts that hardcode `?page=slug` or `type=value` query parameters without verifying them in the router; integration-site selection when the "obvious" URL is inferred from naming convention rather than confirmed from source.

**Remediation signature**: Before finalising the integration site, run:
1. `rg "page=<slug>"` or `rg "type=<value>"` across the PHP plugin source to confirm the route handler is registered
2. A smoke-test navigation to verify the route resolves to the expected component, not a fallback
3. A quick read of the rendering component to confirm the field list or handler logic actually includes the targets you expect to modify

### Template-author-embeds-runtime-reverification (two-level)

When the deliverable is itself a template or prompt that a *future* agent will run — not a one-shot artefact you consume immediately — the verification discipline is two-level. Verifying the spec-author assumption against the live source once, at authoring time, is necessary but not sufficient: the source the template points at can drift after the template is frozen, and the future executing agent would otherwise trust the template's snapshot as settled fact. The discipline is therefore (1) verify at authoring time AND (2) embed a runtime re-verification instruction in the template so the future agent re-reads the live source and lets "the live file wins" resolve any divergence, rather than carrying the frozen snapshot forward.

**Origin**: content-generation Phase 2 (cg-2-1) — the `translate-to-angle` generator template. The generator verified the corpus seams against the live sources at authoring time (finding, e.g., that `voice.yaml`'s `ddp-01` still read "section system" while `foundation.md` was reconciled to "editor"), and — the load-bearing move — wrote the seam resolutions into the template paired with an explicit runtime re-verification instruction to the future executing agent (re-read the read-bundle live, re-verify the altitude-rule quote verbatim before quoting, re-check all three seams, "the live file wins"). Confirmed in phase-2-review Appendix A as the strongest single quality signal of the deliverable.

**Applies to**: Any deliverable that is a template, prompt, generator, or agent instruction which a future agent executes against a corpus / API / source that can drift between authoring time and run time; any place a template quotes, paraphrases, or resolves an external source's content as if settled.

**How to verify**: Confirm both levels are present — the authoring-time check against the live source (recorded in the handoff), and an in-template instruction that directs the executing agent to re-read the live source at runtime rather than trusting the template's paraphrase. A template that verifies once at authoring time but bakes the result in as settled fact has done only half the discipline.

### Behaviour-premise verification

A user-visible behaviour that a plan or prompt asks the generator or evaluator to *confirm* (a toast, a notice, a redirect, a tab) is an assumption about HEAD, exactly like a category exclusion or an assumed URL. Trace it at task creation (`rg -n toast <module>`, or the notice text over the module that would raise it), and if HEAD does not produce it, restate the observable outcome the code does produce before the prompt ships.

**Origin**: public-source-launch Phase 1. `project-plan.md:147` asked for "the orphan toast" to be confirmed; the premise travelled into `psl-1-4/generator/prompt.md:78`, both psl-1-4 evaluator checks, `psl-1-6/generator/prompt.md:69` and `:78`, the psl-1-6 evaluator prompt and the phase review prompt. Pro's orphan hook sets `orphaned: true` and the card reads "This global section was deleted."; no toast exists (`rg -i toast pro/src` hits only `GlobalSectionsTab.tsx`). psl-1-4 D2 and psl-1-6 D1 were the same false premise, and each cost a budget-counted deviation (phase-1-review Section 2 Suggested Action 2). The prompt-review fact table had paths, counts, identifiers, commands and tool behaviours as row classes, but no row class for a behaviour premise, so it never checked one.

**Applies to**: Any plan or prompt sentence of the form "confirm the X appears", "check that Y shows", "reproduce the Z" where X/Y/Z is a UI or runtime behaviour; task-creation fact tables (a behaviour premise gets its own row and its own `rg`).

**How to verify**: For each behaviour premise in a prompt, quote the source line in HEAD that produces it (the toast call, the notice string, the redirect). No line means the premise is false: restate the observable outcome from the code, or drop the check.

## Counter-examples (all sub-patterns)

- Exclusions grounded in a concrete security boundary (e.g., `admin_menu` hidden from non-admins) — these are correctness, not taxonomy preference
- Exclusions validated by a documented authoring workflow where inclusion would demonstrably break the flow
- Tasks that use documented admin page slugs listed in the evaluator template (`wce-config`, `wce-config-content-types`, `wce-config-edit`) — verified and stable
- Unit and integration tests that do not navigate to real URLs
- Tasks where the integration site is identified from `git diff` output or from an existing passing scenario rather than from spec assumptions

## Validation

**Category sub-pattern**: Three occurrences establish the pattern. (1) config-editor-v2 H1/M1 rejection — original origin. (2) config-editor-fixes `cef-5-1` spike Q2 — applied the lesson by enumerating all six picker surfaces and rejecting category-based exclusion because "structural" was a spec-author label, not an authoring-workflow reality. (3) `cef-5-2` generator Part C — produced an eight-row sweep table verifying every picker surface individually rather than inferring from category label; caught that nested `tab.yaml` / `repeater.yaml` pickers were not covered by spike scope; cef-5-review extended the fix based on sweep evidence.

**URL sub-pattern**: One confirmed incident (cef-6-2 iteration 1 wrong-site selection). Further applications in cef-7-3, cef-7-7, cef-8-3, cef-8-4 as preventive verification.

Merged weight: 3 (established; two independent sub-patterns with overlapping discipline).

**Two-level sub-pattern, runbook confirmation (go-live Phase 5, codified at phase-5-review; weight 3 → 4)**: applied in all four operations-handbook tasks (gl-5-1, gl-5-2, gl-5-2a, gl-5-3). At authoring level, prompt facts were re-checked against the tree and several were corrected: the Pro helper is `sekp_fs` (not the gate prompt's `sek_pro_fs`), the global-function inventory has eight functions (not seven), the `sek_extension_registry()` caller claim was wrong, and the chapters cite the gl-2-1 dashboard labels rather than the research's. At runtime level, the re-verification instruction is now encoded in the handbook's own contract: `operations/README.md` § Departures ("A chapter is a hypothesis until a real run proves it"), the Record clause every block ends with ("and any label or menu path that differed from this block") and the in-place "(unconfirmed)" markers. Phases 6 to 8 depend on that departure rule, so the lesson's runtime level is load-bearing for the rest of the spec. Origin: go-live sessions 026 to 029, phase-5-review Section 2 Suggested Action 2. Merged weight: 4.

**Research-paraphrase and account-state facets (go-live Phase 6, codified at phase-6-review; weight unchanged at 4)**: two further flavours of the same discipline, both from the first real runs of the handbook. (1) *A platform rule as a research note paraphrased it.* `accounts.md` Block A's path (b) was built on the research's paraphrase of GitHub's "Block command line pushes that expose my email" setting as rejecting any push whose commit author email is one of the account's private emails. Task creation for gl-6-1 re-fetched GitHub's page, which says "we'll check the most recent commit", so a noreply tip commit was enough; that saved a history rewrite and a force-push, and the run proved it. Re-read the platform's own page before building a step on a research paraphrase of it. (2) *Account state the research could not see.* The research described Netlify's credit-based plan, and the chapters stated its credit figures as fact for this account; gl-6-2's login showed the legacy free plan, metered by bandwidth and build minutes, with no credits (phase-6-review M1, M2). Mark such a claim unconfirmed for this account until a run reads it, and mark the matching task-creation fact-table row `UNVERIFIABLE (account state)` rather than TRUE from a reading of the chapter, so the runbook preflight asks the maker to read it first. Origin: go-live gl-6-1, gl-6-2; phase-6-review Section 2 Suggested Action 2 and Section 3 (gl-6-2 fact table row 31).
