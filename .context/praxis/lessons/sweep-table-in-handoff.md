# Sweep Table in Handoff

**What we learned**: When applying `fix-all-errors`, embed a sweep table in the generator handoff enumerating every candidate site and the disposition for each. Columns: candidate-site, decision (fix / skip / already-guarded), reason. This makes sweep discipline auditable by structure rather than by careful reading, and prevents post-hoc "I checked, trust me" claims.

**Stored-shape confirmation (Phase 7 refinement)**: For `@foreach` loops over field values or list-of-objects Blade expressions, confirm the stored shape by reading the source-of-truth React field component (e.g., `SectionsField.tsx`, `ChildrenField.tsx`) before classifying the loop variable as safe. Blade static analysis alone is insufficient. cef-7-4's sweep classified `ksSections`' `@foreach ... as $sectionHandle` row as "array of strings; safe" based on Blade analysis alone; the actual stored shape was `[{id, handle, templatePath, values, order}]` — identical to the children field shape two rows down in the same Blade. The miss caused cef-7-7's verification pass to crash at that block. A single read of `SectionsField.tsx` (or an `rg "type SectionsFieldValue"` check) would have caught it. For any field-type loop body, the React field component is the source of truth for the stored value shape; Blade is a downstream consumer.

**Canonical table header (pinned — use verbatim)**: Emit the sweep table with exactly this header row, unchanged, in every handoff so cross-task parity audits (and any later mirror/port phase) read by structure, not by careful re-reading:

```
| Loop / access pattern | Candidate shape | Source-of-truth checked | Decision | Reason |
```

The header wording is not optional or paraphrasable — pin it verbatim. The substance (candidate → source-of-truth → decision → reason) is the same regardless of column names, but the header drifted across starterkit-themes skt-5-3/5-4/5-5/5-6 (three distinct column schemes: `Field/handle | React component verified | Confirmed shape | Access pattern used`; a 4-column `Candidate | Stored shape | Decision | Reason`; and the full form), which made the cross-task parity read (and the Phase 6 mirror) harder than it should be at zero correctness cost. A generator prompt that prescribes this lesson should quote this header literally and instruct the generator to reproduce it.

**Origin story**: Phase 4's cef-4-4 and cef-4-5 tasks both produced explicit sweep tables in their generator-result handoffs. cef-4-4's table catalogued every sibling `select`-adjacent case (`radio`, `checkbox`, `button-group`, `color`, `icon`, `block-padding`, `link`) and documented why only `select` needed the key-order fix. cef-4-5's table enumerated all five empty-array sites in `buildNestedFieldsForConfig` and confirmed `tab`/`sections`/`children` were already guarded before committing to the serialiser-level fix. Both tables made review verification trivial. cef-4-1's sweep was narrated in prose and would have been crisper as a table.

**Disposition classes (sek-brand-application Phase 7 note)**: a sweep table's disposition column carries first-class *exemption* classes alongside `fix` / `skip` / `already-guarded`. `exempt-code-surface` (a hit inside a React component identifier, module header, or comment rather than a returned user-facing literal) and `exempt-wire-contract` (a hit that is a byte-frozen scope-kind discriminator, REST route, response key, query param, CSS class fragment, or menu slug that must stay unchanged) are both valid dispositions, not omissions. sba-7-1's four-family vocabulary sweep used both classes cleanly with a named code-surface stop-line held byte-for-byte; sba-2's rename ledger carried the sibling `keep-forever` shape. Naming the exemption class explicitly in the row (not silently skipping the hit) is what keeps the sweep auditable.

**When it applies**:
- Any task where `fix-all-errors` is a prescribed lesson
- Coordinated multi-finding tasks where multiple candidate sites share a root cause
- Ordering, renaming, or pattern-sweeping tasks where siblings could also need the same change
- Tasks where a round-trip or save-path fix could have multiple eligible call sites

**Counter-examples**:
- Single-site fixes with no plausible siblings (a unique bug in a unique location)
- Tasks where the scope is narrowly defined as a single specific change and sibling evaluation would overstep

**Validation**: Promoted to weight 2. Demonstrated in cef-4-4, cef-4-5, and again in cef-5-2 (per the full-spec review's Section 2 prescribed-vs-applied table) — three confirmed uses. Both cef-4 reviews relied on the table for fast verification. Candidate for promotion to a composable sub-pattern of `fix-all-errors` rather than a standalone lesson if the pattern continues.
