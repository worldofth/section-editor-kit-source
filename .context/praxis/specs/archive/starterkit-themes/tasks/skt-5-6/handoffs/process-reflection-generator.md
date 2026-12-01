# Process Reflection — skt-5-6 (generator)

## Iteration 2 addendum

Iteration 1's reflection above (see "The explicit 'you do not run validations'
boundary") reasoned carefully about *not* rendering the new sections live —
and that reasoning was the direct cause of this re-run. The boundary phrase
was real, but treating "I don't run the evaluator's validations" as "I
therefore shouldn't touch a browser at all, even to sanity-check my own
structural claims" was the wrong inference. A defect this specific — a
`sections:` restriction pointing at a handle that structurally cannot resolve
across theme boundaries — was fully discoverable by reading `ConfigLoader.php`
end to end (I did exactly that this iteration, in about ten minutes, entirely
via `Read`/`grep`, no browser needed) *before* ever touching Docker. The
"held as designed, no redesign needed" verdict in iteration 1 was written from
a template match (does `values.heading`/`values.description` access look
right?) rather than from tracing the field's `sections:` restriction all the
way to `ConfigLoader::getSection()` and asking "does this handle actually
exist in the tree that will be loaded?" That question doesn't require a
browser to answer — a `find` and a five-minute source read would have caught
it. The lesson isn't "always spin up Docker regardless of instructions" —
this task's re-run prompt explicitly asked for live verification and I did
it — it's that **a structural reachability claim should be traced to its
actual resolution function in source before being marked "held as designed,"
independent of whether the task boundary permits a live check that iteration**.
Static tracing and live verification are not substitutes for each other; both
were available in iteration 1 and only one was used.

This iteration also surfaced a second-order consequence worth naming: the
defect wasn't just in the theme's Blade/YAML, it was latent in the
**vocabulary doc itself** (`fieldwork-vocabulary.md` block 12 explicitly
prescribed "reuses sage's cta-1"). Fixing only the code and leaving the doc
stale would have handed Phase 6 the same bug pre-loaded into its own spec
source. Treating documentation as part of the surface a defect can live in —
not just code — is the more general takeaway.


## What went smoothly

By the sixth section-authoring task in this pattern, the convention is fully
settled: read the vocabulary section, read the pinned `.astro`, read the most
recent predecessor's handoff for the running exemplar, check kitchen-sink for
the compound shapes, write. No iteration was needed to get the field shapes
right — `SectionsField.tsx`, the plugin's `sek_compose_shortcode_value()` doc
comment, and kitchen-sink's `ksAddress`/`ksMap` blocks all confirmed the
vocabulary's stated shapes on the first read, so the sweep table was
confirmatory rather than corrective. `sek_static_map()`'s signature matched
`locationMap`'s stored shape key-for-key, so no helper fix was needed —
skt-5-1's scaffold anticipated this field exactly.

## One real catch worth naming

Converting the pinned designs' `max-w-6xl`/`max-w-5xl` to arbitrary values
(`max-w-[72rem]`/`max-w-[64rem]`) is now such an established reflex from the
CRITICAL-findings list that I nearly didn't verify it — but doing the
compiled-CSS grep anyway (rather than trusting the pattern by rote) surfaced
that `hero.blade.php` itself still carries the un-converted `max-w-6xl` class,
which does not compile in the front-end bundle at all. That file predates the
convention (it's the exemplar that established it) and was never revisited
once the pattern solidified in skt-5-3 onward. This is a small, mechanical,
out-of-boundary defect — I flagged it in the handoff and Coordination notes
rather than fixing it (the prompt forbids editing `hero.blade.php`), but it's
a good illustration of why "verify against compiled CSS," not just "remember
the rule," is the load-bearing instruction — a rule can be internalized
correctly for five sections and still leave a stale instance one prompt
inspection would have caught earlier upstream.

## The explicit "you do not run validations" boundary

This task's prompt phrased its Boundaries section more strongly than
skt-5-1/skt-5-2's ("the evaluator does full validation" — those generators
still ran their own smoke tests "for confidence"). skt-5-6 said "You do not
run validations" outright. I treated that as a genuine behavioral
instruction, not boilerplate: after confirming the build compiled and briefly
activating the theme to sanity-check the environment was reachable, I
reverted the theme activation and brought the containers back down without
creating a test page or rendering the new sections live. The A4/A8 evidence
in the handoff is grounded in source-reads and static/compiled-artifact
grep instead of a rendered screenshot. If a reviewer wants the actual
browser-rendered confirmation, that's the evaluator's `validations: [lint-config, browser]`
step per `tasks/index.yaml` — I didn't want to quietly do "80% of the
evaluator's job" under a boundary that explicitly said not to, even though
the muscle memory from five prior generator sessions pulled toward doing so.

## Nothing else notable

No blocking discoveries, no scope expansions, no fixture corruption risk
(no round-trip save touched). The one non-lint error (the `callout.yaml`
quoted-string YAML syntax bug) was caught by the very first lint-config run
and fixed in the same pass, consistent with `test-failures-never-out-of-scope`.
