# SD-2b — verbatim extract from findings.md

This file extracts the finding this task addresses from `.claude/specs/config-editor-fixes/findings.md`.

---

## SD-2b: Serialiser emits `{  }` for genuinely-empty arrays (independent edge case)

**Pre-save:** N/A — not observed in the showcase fixture, but inferable from the serialiser behaviour exhibited in SD-2a.

**Post-save:** A repeater with genuinely zero nested fields would still serialise its `fields` key as `{  }` (empty inline mapping) rather than `[]` (empty sequence) or having the key omitted entirely.

**What changed:** YAML distinguishes between an empty sequence and an empty mapping. A `fields` key that should hold a sequence of field objects must never serialise as a mapping, even when empty. This is the Symfony YAML serialiser's default rendering for empty PHP arrays.

**Phase 4 implication:** Independent of DL-4. Phase 4 must decide between three remediation shapes — (a) emit `[]` (empty sequence literal), (b) omit the `fields` key entirely when empty, or (c) guard at the call site so `transformFieldsToConfig([])` returns a value the serialiser renders as a sequence. The choice affects round-trip stability for any repeater that legitimately has no nested fields.

**Suspected transformer location:** `ConfigTransformer.php` — save: `buildNestedFieldsForConfig` case `'repeater'` line 591 — the Symfony YAML serialiser renders PHP `[]` as `{  }` for empty arrays. The fix location is either the serialisation call or a guard to omit the key when empty.

---

## Important context

This finding only manifests in **genuinely-empty** cases. SD-2a — which manifested in the showcase audit as `socialLinks.fields: {  }` — was a downstream effect of DL-4 (reconciliation discarding the nested fields). Once cef-4-1 fixes DL-4, the showcase fixture will no longer trigger the `{  }` rendering for `socialLinks` because the fields will be populated again.

So after cef-4-1, the showcase fixture probably does not exercise SD-2b naturally. To verify the SD-2b fix, this task must:

- Construct a synthetic test scenario (e.g., a repeater with zero nested fields), OR
- Find a fixture in the codebase that genuinely has an empty `fields` array, OR
- Add a PHPUnit test (run via `make test`) that exercises `transformFieldsToConfig([])` directly and asserts on the serialised output

The browser round-trip alone is insufficient if the showcase fixture has no genuinely-empty array.

This is the only Phase 4 finding the spec leaves an open design choice for. The three shapes have meaningfully different downstream consequences — see `generator/decision-criteria.md` for the trade-offs.
