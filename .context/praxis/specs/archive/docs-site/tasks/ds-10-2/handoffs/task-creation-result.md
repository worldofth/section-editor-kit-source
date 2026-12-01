# Task Creation Result — ds-10-2

## Task overview

ds-10-2 makes the per-post-type opt-in explicit across the docs pages that describe how a
post type becomes SEK-managed, and reconciles prose that reads as a blanket/always-on
takeover. It is the documentation half of the correctness fix ds-10-1 shipped: ds-10-1 gated
the edit-screen takeover on `hasConfig()`, so the docs must now describe that gated reality —
a post type is taken over only when a config resolves for it (a per-type file or the
`main.yaml` catch-all), otherwise it keeps its native editor. The task depends on ds-10-1 so
the prose matches shipped behaviour.

## Template catalogue patterns referenced

`generator/general.md` reshaped as a product-docs content-edit brief (the settled docs-site
shape from Phases 5–9.5), with the enumerate-then-reconcile completeness discipline as the
structural backbone of the sweep. The evaluator is `evaluator/prompt.md` under the Isolated
Sub-Package Profile (docs-build only) with an enumerate-then-reconcile audit phase and a
truthfulness-against-predecessor phase. Documentation is `deviation.md` because
spec-assumption-verification makes finding-corrects-assumption records likely.

## Validations rationale

`[docs-build]`. The deliverable is MDX prose; the only automated gate is the Astro/Starlight
build (`cd docs-site && npm run build` per `commands.json`), which also validates internal
links so a reframed cross-link that dangles is caught. No unit surface changes (docs-test
omitted); no browser/capture work (this is prose only, no screenshots).

## Prompt design choices

The prompt is optimised for a truthful, consistent opt-in story grounded in what ds-10-1
actually shipped. Key instructions: (1) a mandatory predecessor read of ds-10-1's latest
generator-result so the prose describes the gated behaviour, not the pre-fix always-on
behaviour; (2) the two-levels distinction (theme opt-in via `.sek.yml` vs per-post-type
takeover via a resolving config) pinned as the crux, because the existing "no per-post-type
block" prose at sek-yml.mdx:25 / reference/sek-yml.mdx:20 is true of `.sek.yml` but misreads
as "no per-post-type opt-in exists"; (3) an inventory-independent sweep with a reconcile
table so completeness is auditable; (4) the correct `live-preview.mdx:7` "opt-in per post
type" sentence named as the model phrasing to mirror. Context files: none — the annotated
in-prompt sweep + runtime-read of ds-10-1's handoff is more reliable than a frozen page list.

## Concerns and risks

The subtle risk is over-correction: the "no per-post-type block" statement about `.sek.yml`
is correct and must be preserved as a fact about `.sek.yml` while its misleading framing is
fixed — a generator could wrongly delete the true statement or invent a per-post-type
`.sek.yml` key that does not exist. The evaluator's Phase 3 truthfulness check against
ds-10-1 guards this. Because the task depends on ds-10-1, if ds-10-1's shipped details differ
from the task-creation snapshot, the generator must follow the handoff; the mandatory
predecessor read handles that. Scope is bounded to prose on existing pages, so the main
failure mode is an incomplete sweep — mitigated by the reconcile-table contract.

## Post-review revision (ds-10-review REQUEST_CHANGES: fix all)

The ds-10-1 predecessor read was promoted from an inline bolded clause to a first-class
`## Predecessor Output — ds-10-1 (mandatory runtime read)` section, matching the
create-next-tasks Step-3a Predecessor Output convention so the dependency is structurally
prominent rather than instruction-buried. The review had suggested wiring the ds-10-1 handoff
as a pipeline `dynamic:` input; that is not expressible in the task-folder schema (`dynamic:
handoffs` resolves only same-task steps via `from:{step}` or `all`, not a cross-task
predecessor), so the praxis-standard mechanism — the mandatory runtime Glob of ds-10-1's
latest generator/evaluator handoffs plus the evaluator's Phase-3 truthfulness-against-ds-10-1
cross-check — is retained and the constraint is now recorded inline in the prompt so a future
reader does not re-propose the unavailable wiring.
