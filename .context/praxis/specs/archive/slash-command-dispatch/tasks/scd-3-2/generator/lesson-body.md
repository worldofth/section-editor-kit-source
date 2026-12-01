# Lesson Body — deterministic-dispatch-vs-dynamic-execution

The lesson body below is sourced verbatim from the spec's Lesson Recommendations section (`.context/praxis/specs/slash-command-dispatch/spec.md`). Author the lesson detail file at `.context/praxis/lessons/deterministic-dispatch-vs-dynamic-execution.md` following the structure in `.context/praxis/templates/lesson-detail.md`. The spec body below is the source of truth for the core insight, origin story, and validation framing; structure it into the lesson-detail template's section shape (What we learned / Origin story / When it applies / Counter-examples / Validation).

## Lesson Identity

- **id**: `deterministic-dispatch-vs-dynamic-execution`
- **weight**: `3` (established — codified the first time on this spec, but the meta-realisation has surfaced repeatedly across praxis and discovery framework infrastructure work)
- **category**: `platform`
- **file**: `deterministic-dispatch-vs-dynamic-execution.md`

## Spec source (verbatim)

> Slash-command dispatch is deterministic; route execution is dynamic. AI-inference dispatch layers (like the deleted routing protocol prose) muddle the boundary and produce felt friction at the dispatch moment. When designing framework infrastructure, separate deterministic dispatch (slash commands, name resolution, arg parsing) from dynamic execution (the route's contemplative or autonomous logic). The protocol prose was making AI do dispatch through inference — wrong tool-fit. Generalises beyond this spec: the discipline applies to any framework surface where the user names the operation explicitly and the system needs to invoke it without re-inferring intent.

## Structure to Follow

Use the lesson-detail template's section order. Each section's content guidance:

### What we learned

One or two sentences capturing the core insight. The spec source's first three sentences are the natural distillation: "Slash-command dispatch is deterministic; route execution is dynamic. AI-inference dispatch layers muddle the boundary and produce felt friction at the dispatch moment. When designing framework infrastructure, separate deterministic dispatch (slash commands, name resolution, arg parsing) from dynamic execution (the route's contemplative or autonomous logic)."

### Origin story

Describe the slash-command-dispatch spec's two failure modes and the resolution. Specifically: (1) the `.frameworks/README.md` routing-protocol prose was treating dispatch as an inference task ("framework signal present/absent" crossed with "operation signal present/absent" four-case logic), which produced felt friction at the dispatch moment (clarifying questions or invalid colon-form routes like `/praxis:work-next`); (2) the inference layer's framework signal was too weak to override the louder praxis surface, so discovery requests routinely mis-routed through praxis. The spec replaced the protocol prose with two thin slash-command skills (`/praxis <route>`, `/discovery <route>`), collapsing dispatch into the slash syntax itself. Name the spec id (`slash-command-dispatch`) and reference Phase 1 (skill authoring), Phase 2 (protocol deletion), and Phase 3 (stale-reference sweep) as the implementation arc.

### When it applies

Bullet list. Candidate situations (adapt to the lesson detail):

- Any framework surface where the user can name an operation explicitly and the system would otherwise have to infer the operation from natural-language signal
- Cross-framework dispatch where N frameworks coexist and the dispatcher would otherwise have to disambiguate framework signal from operation signal
- Replacing a markdown-prose dispatch protocol with a CLI / slash-command / button surface
- Framework infrastructure design where the "AI does dispatch through inference" pattern is being considered as the default

### Counter-examples

Bullet list. Candidate situations where the lesson does NOT apply:

- Dispatch surfaces that genuinely require natural-language understanding of intent (e.g., "what should I work on next?" — the user has not named the operation; inference IS the right tool-fit)
- Single-framework projects where there is no framework signal to disambiguate
- Workflows where the dispatch layer is also doing substantive work that needs context loading (the dispatch is not actually thin — extract the thin part separately if applicable)

### Validation

Cite this spec's three phases as the validating evidence. Note that the lesson is being authored at Phase 3 of slash-command-dispatch as the canonical first instance. Weight 3 is justified because the meta-realisation has surfaced repeatedly across praxis and discovery framework infrastructure work (the spec's Problem Statement and Architecture Overview describe the recurring failure mode); the lesson is "established" at first authoring rather than "emerging" because the discipline named is broader than a single observation.

## Index Entry

After writing the detail file, append the following entry to `.context/praxis/lessons/index.yaml` under the `lessons:` array (append at the end, since chronological-by-recurrence is the existing convention):

```yaml
  - id: deterministic-dispatch-vs-dynamic-execution
    weight: 3
    category: platform
    summary: "Slash-command dispatch is deterministic; route execution is dynamic. Use the slash-command surface for dispatch and reserve route-file logic for dynamic execution."
    file: deterministic-dispatch-vs-dynamic-execution.md
```

Then increment `total_lessons` from 57 to 58. Both edits are required by the lessons schema.
