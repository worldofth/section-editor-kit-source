# A "new paths fail closed" claim needs a baseline

**What we learned**: A classification manifest whose include rules are directory prefixes fails closed only on paths outside every rule. A new file under an included directory takes that rule's class without a stop, so it ships unclassified by any person. A guarantee that "a path added since the last run fails closed until classified" therefore needs a baseline: a diff of the path set against the last published path set, either read by a human at a gate or refused by the script. Prove the claim with a planted new file under an included directory, not only with a new top-level path.

**Origin story**: public-source-launch Phase 4. Spec D15 says paths added since the last export run fail closed until classified. psl-4-1 built `scripts/export-source.mjs` with exactly-one-rule classification, and the manifest, `operations/publish-source.md` and `commands.json` all repeated D15's claim. Its tests and evaluator mutants proved that an unclassified path stops the run, using new top-level paths. psl-4-review planted mutants against the real manifest with the expectations written first. A new `newtop/new-file.md` gave `unclassified 1`, as claimed. A new `scripts/package-pro-v2.mjs`, a new file under `src/` and a new archived spec were each classified `include` and would have shipped silently (mutants C2 to C4). The privacy scan backstops only listed values, so a new Pro-only script or personal note under `scripts/`, `src/`, `plans/` or `.context/praxis/specs/` would reach the public repo at the next re-export. The review-fix took option (A): the three statements now say what the code does, and `publish-source.md` Block B (against the source working copy's `HEAD`) and Block D step 2 (`git diff --cached --no-renames --diff-filter=A`) list the added paths for the maker to read before the push. `--no-renames` matters: by default git shows a moved file as a rename, and an added-only filter drops it.

**When it applies**:
- Any manifest, allowlist or keep-list that classifies paths by directory prefix and claims to catch additions (an export, a packager keep list, a sweep's scan roots).
- Writing a test or evaluator mutant for a fail-closed classification: plant one new file outside every rule and one under each kind of include rule, and record which fails closed.
- Writing a runbook step for a repeated publish: list what the run adds against the last published state, and make a person read it before the irreversible step.

**Counter-examples**:
- A manifest made only of exact paths (no directory prefixes) does fail closed on every addition; the unclassified-path check is the baseline.
- A packager whose classification is per top-level entry, with every entry named (`classifyTrackedPaths()` in the free packager), fails closed on a new entry; additions inside a kept entry are that entry's content by design, and the gate reviews the entry, not each file.

**Validation**: One phase (public-source-launch Phase 4: psl-4-1 built the gate, psl-4-review H1 proved the gap with mutants C1 to C4). Weight 2, category architecture.
