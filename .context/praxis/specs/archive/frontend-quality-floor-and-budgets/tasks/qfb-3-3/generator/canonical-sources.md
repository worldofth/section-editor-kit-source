# Canonical sources — the pin-schema parity surface (read live; these quotes are the anchor)

This file quotes the load-bearing anchors of each parity source **verbatim as of task-creation time**. They exist so you draft the `budget-profile` addition against the real current text, not from memory. **Live files win.** Before you edit, re-read each live file; if a quote here disagrees with the live file (a predecessor may have iterated), the live file is authoritative and this briefing has drifted — note the drift in your handoff and follow the live file.

The pin schema is governed by a weight-5 four-source byte-symmetry parity contract. For the **existing five keys** the canonical source is the *frontend-framework* spec's Data Models (the templates' schema-anchor comments name it). For the **new `budget-profile` key** the canonical source is **this** spec's (`frontend-quality-floor-and-budgets`) Data Models, per its own contract. Your job is to add `budget-profile` to the two templates and the two SKILLs in lockstep with — and byte-symmetric to — this spec's Data Models description, keeping the existing five keys untouched.

The parity surface is four sources plus the spec Data Models:

1. `.frameworks/frontend/templates/pin-meta.yaml` — the canonical byte-level shape of `meta.yaml`.
2. `.frameworks/frontend/templates/pin-rationale.md` — the canonical shape of `rationale.md`.
3. `.frameworks/frontend/routes/design/SKILL.md` **Element 4 — Pin-Artefact Format** — the route that *writes* the pin.
4. `.frameworks/frontend/routes/library/SKILL.md` **Element 3 — Pin-Schema Read Contract** — the route that *reads* the pin (a pure consumer).
5. `.context/praxis/specs/frontend-quality-floor-and-budgets/spec.md` **Data Models** — canonical for the `budget-profile` extension.

---

## Source 1 — `pin-meta.yaml` (the five current keys; the `provenance` block is where `budget-profile` lands after)

```yaml
page: "{page-id}"                        # the sitemap page (see sitemap.md) this pin belongs to
altitude: "{the design altitude this variant was pinned at — e.g. layout, section, or element}"
variant-basis: "{in-box|out-of-box}"     # in-box: stayed inside existing brand convention.
                                          # out-of-box: deliberately pushed against it.
interactivity-flags:                     # JS behaviour this pin's index.html assumes but does not
                                          # implement — flagged here to be re-authored downstream
                                          # (in the project's chosen JS layer at production-port time), never assumed to
                                          # port automatically.
  - "{behaviour name}: {one-line description of what it does and where it lives in index.html}"
provenance:                              # sibling-context artefacts that grounded this pin — cite
                                          # the real resolved path (subject substituted in), one
                                          # entry per artefact that materially shaped this decision
  - "{path to the brand/discovery/marketing artefact that grounded this pin}"
```

The file opens with a schema-anchor comment naming `.context/praxis/specs/frontend-framework/spec.md` Data Models as the canonical source and warning: "Do not add, drop, or rename a key without updating all four sources together." `budget-profile` is an *additive sixth* key placed **after** `provenance`, keeping `variant-basis` exactly where it is as the coarse in/out-of-box anchor.

## Source 2 — `pin-rationale.md` (the H1 + four `##` sections, in order)

The rationale template carries `# Pin Rationale — {pin-id}`, a schema-anchor note, then four `##` sections in this order: `## Why this one won`, `## Tokens and decisions it embodies`, `## Interactivity carried forward`, `## Provenance`. A `budget-profile` rationale section (e.g. `## Budget profile`) is warranted only if the pin needs a prose home for *why* the variant spent its budget the way it did — decide this against whether the existing `## Tokens and decisions it embodies` already covers the expressive allocation; if a dedicated section is added it belongs after `## Tokens and decisions it embodies`, and all four sources must agree on whether it exists.

## Source 3 — `design/SKILL.md` Element 4 (the meta.yaml key enumeration — verbatim)

> `meta.yaml` carries exactly five keys, in this order and with these shapes: `page` (the sitemap page id this pin belongs to — a scalar string, the load-bearing cross-reference key equal to the wireframe's `page` / `sitemap-ref` and the `sitemap.md` `page` id); `altitude` (a scalar — `layout`, `section`, or `element`); `variant-basis` (a scalar — `in-box` or `out-of-box`); `interactivity-flags` (a **list**, each entry `"{behaviour name}: {one-line description of what it does and where it lives in index.html}"`, empty when the pin has no interactive behaviour); and `provenance` (a **list** of the resolved sibling-context artefact paths, subject substituted in, one entry per artefact that materially shaped the pin). Preserve the key names, the value forms, and the list-vs-scalar shapes exactly.

This paragraph becomes "exactly six keys" with `budget-profile` added after `provenance`. Element 4 also carries the four-source parity note ("This pin schema must stay byte-symmetric across four sources … audited in Phase 7") — extend it so it acknowledges the `budget-profile` extension is anchored to this spec's Data Models, without disturbing the existing anchor for the five keys.

## Source 4 — `library/SKILL.md` Element 3 (the read contract — verbatim)

> `meta.yaml` carries exactly five keys, in this order and with these shapes:
> - `page` — a scalar string, the sitemap page id this pin belongs to; the load-bearing cross-reference key this route groups pins by.
> - `altitude` — a scalar, one of `layout`, `section`, or `element`.
> - `variant-basis` — a scalar, one of `in-box` or `out-of-box`.
> - `interactivity-flags` — a list, each entry naming a behaviour and where it lives in `index.html`; empty when the pin has no interactive behaviour.
> - `provenance` — a list of resolved sibling-context artefact paths, one entry per artefact that materially shaped the pin.

This becomes "exactly six keys" with a `budget-profile` bullet after `provenance`. Element 3 also states: "`interactivity-flags` and `variant-basis` are hyphenated exactly as shown, never rendered with an underscore in place of either hyphen" — extend that hyphenation guard to name `budget-profile` too. The `library` route is a **pure consumer**: it reads the schema, never proposes a change; so its Element 3 must mirror the templates/design-SKILL/Data-Models, never diverge.

## Source 5 — this spec's Data Models (canonical for `budget-profile` — verbatim)

> The pin schema keeps its five existing keys (`page`, `altitude`, `variant-basis`, `interactivity-flags`, `provenance`) and adds `budget-profile` as an additive key, under the weight-5 four-source byte-symmetry parity contract spanning the `design` SKILL Element 4, the `library` SKILL Element 3, the two pin templates, and this spec's Data Models. Templates and Data Models are canonical; the two SKILLs align to them. `variant-basis` stays the coarse in/out-of-box anchor; the fine-grained allocation lives in `budget-profile`.

The Data Models paragraph describes `budget-profile` in prose but does not pin its **value shape** at the byte level. The value shape is a mapping over the five expressive axes — read the live generated `design-contract.md` budget block AND the live `design/SKILL.md` Phase 2 direction-contract (authored by `qfb-3-2`) to see the exact axis names and the per-axis level vocabulary the allocation uses, and make `pin-meta.yaml`'s `budget-profile` value shape mirror that producer shape. If the Data Models prose needs a one-line value-shape clarification to stay byte-symmetric with the templates, add it — the templates and Data Models are the two canonical sources and must agree.

---

## The producer-consumer thread (read this before choosing the value shape)

`budget-profile` is the **persisted form of the same allocation** that `qfb-3-2`'s Phase 2 direction-contract declares per variant. The fan-out comment is the producer; the pin key is where the winning variant's allocation lands. So the `budget-profile` value shape (the five axis keys and their level vocabulary) must agree with:

- `qfb-3-1`'s generated `design-contract.md` budget block — the canonical axis names + level vocabulary. Read it live.
- `qfb-3-2`'s direction-contract in `design/SKILL.md` Phase 2 — the per-variant declaration shape. Read it live.

The five axis names are `color-strategy`, `typographic-expression`, `depth-materiality`, `motion`, `delight` — hyphenated, never underscored. `budget-profile` itself is hyphenated, never `budget_profile`. A de-hyphenated key or axis silently fails the parity audit and would break the `library` route's read at runtime.
