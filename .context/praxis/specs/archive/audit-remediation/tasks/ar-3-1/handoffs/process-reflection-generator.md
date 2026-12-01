agent_step: generator
predecessor_reads: []
tool_friction:
  - pattern: "Type-check surfaced an unsurveyed consumer of the extended interface"
    detail: >
      The first `npm run type-check` failed (TS2739) because `MassMigrationPage.test.tsx`
      constructs a `PreviewFailure` fixture that now requires the three new fields. I had
      swept `src/` for `sectionPath: Path` failure-shape sites but had not pre-swept for
      `PreviewFailure` object literals before editing the interface. A pre-edit
      `rg -l "PreviewFailure" src/` (run as a batched read before the interface edit) would
      have surfaced the test fixture as a consumer up front, avoiding the type-check → fix → re-run loop.
    count: 1
clean_runs:
  - "Batched the initial context reads (templates + all 11 live source files) across two parallel Read groups — no re-reads needed."
  - "The rename sweep (`rg sectionPath:\\s*Path`) and field-address-consumer confirmation ran first-try and cleanly disambiguated the one coincidental useFieldVisibility match."
  - "Docker `make up SITE=free` / `make up SITE=premium` and `make test` ran first-try; both suites green including the new case 15 under PHPUnit assertSame."
  - "All Edit calls landed first-try (files were Read in the same session before editing)."
suggestions:
  - >
    For interface-extension refactors, the prompt could add a one-line directive: before editing a
    shared interface, run `rg -l "<InterfaceName>" src/` to enumerate every object-literal consumer
    (production AND test fixtures) so the type-check fixup set is known before the first edit rather
    than discovered by a failing gate. This generalises the refactor.md "deletion list as
    authorisation contract" sweep to interface-extension changes.
