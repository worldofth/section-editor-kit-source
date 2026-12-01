# Task Creation Result — ds-9.5-2

## Task overview

ds-9.5-2 trims reference-repo dev-harness scope out of the two getting-started pages
so they read for an adopter, not a contributor. In `install.mdx` it removes the whole
"Local development with Docker" section (the `make up/isAccessible/permalinks SITE=…`
block + the `SITE=` caution), drops the Bedrock reference-environment framing from
Prerequisites, and removes the "rebuild the editor from source (see repository
README.md)" pointer (keeping the true "ships compiled into `dist/`" fact). In
`your-first-section.mdx` it removes the `make` command block and the `make permalinks`
caution — reframing the prerequisite as "pretty permalinks enabled (Settings →
Permalinks)" — and rewrites the two `site/web/app/themes/starterkit-classic/…` example
paths to the adopter-standard `wp-content/themes/…`. The gap it fills: ds-5-1 authored
these pages against the reference repo's Docker/Bedrock environment, so an adopter
following them hits `make` commands they don't have and a filesystem layout that isn't
theirs.

## Template catalogue patterns referenced

Backbone: `generator/general.md` reshaped as a **product-documentation-brief**
(composition-diagram.md line 179; the lpl-5-1 archetype). The load-bearing discipline
is the truthfulness pin re-aimed at audience scope: getting-started must be true for a
plain WordPress install, so the reference-repo-only harness is removed rather than
merely reworded. The coding/build/test disciplines of `general.md` are stripped —
there is no code surface. No catalogue departure; a considered content-only reshape of
the advisory template. (The uncatalogued `content-copy-with-path-rewrites.md` file was
considered for the path-rewrite half but has no catalogue entry and targets content
relocation, not in-place scope-trim; not used.)

## Validations rationale

`validations: [docs-build]`. `docs-build` catches MDX breakage from the removals and
confirms page count. Root tokens are N/A (Isolated Sub-Package Profile) — no code
changes. No `browser` gate; nothing renders in a way needing live capture. The
completeness of the scrub is enforced by residue anti-greps (in both the generator and
evaluator prompts) rather than an automated test, which is proportionate for a
prose-only trim.

## Prompt design choices

The prompt enumerates each removal explicitly (section, sentence, clause) and each
path rewrite by exact before/after string, so the generator does not have to interpret
"scope hygiene" — the trim is mechanical. It pairs the removals with a truthfulness
reframe for the two spots that can't just be deleted (the PHP-version prerequisite and
the reachability/permalinks prerequisite) so the pages stay complete and correct. The
`.sek.yml` reference page is on the read list (for the `wp-content/themes` convention
and cross-link consistency) but explicitly out of edit scope. Context is declined
(empty `context[]`) — the pages are short and live-readable, and a snapshot would risk
staleness against ds-9.5-1's adjacent (non-overlapping) edits. The residue self-check
(anti-grep the removed tokens + the two path forms) makes completeness mechanically
checkable in both the generator and evaluator.

## Concerns and risks

- Low risk overall — the edits are enumerated and bounded. The main judgement call is
  the reframed permalinks prerequisite: it must stay accurate (pretty permalinks are
  genuinely required for the pretty front-end URL + REST) without prescribing `make`.
  The prompt states the Settings → Permalinks reframe explicitly to remove ambiguity.
- Scope fence: `site/web/app/themes` and Docker/make leaks on OTHER pages
  (reference/*, schema-evolution/*) are ds-9.5-8's territory; the prompt fences the
  generator to the two getting-started pages and routes any adjacent leak to a
  coordination note rather than an in-scope fix.
