agent_step: review-fix
tool_friction:
  - pattern: "Unit test initial write failed because initialValues had no 'content' key"
    detail: "First draft of the M2 sectionLists-threading test passed initialValues={} and called addSection(['content'], 'parent'). navigateFromValues threw 'field content not found' before the code path that needed sectionLists was ever reached, so the test failed for the wrong reason. Had to re-seed initialValues with { content: [] } to reach the findSectionConfigByPath branch that actually needed sectionLists. One failed test run diagnosed this."
    count: 1
  - pattern: "Counterfactual verification via sed-patch round-trip"
    detail: "To confirm the new M2 test is genuinely discriminating, I copied EditorStateContext.tsx to /tmp, used sed to strip the sectionLists argument from the addSectionWithPatches call, ran vitest against the patched file, and then restored the original. The round-trip worked cleanly in one pass — the patched file produced the expected failure ('Section config not found for handle: child-section') and the restore-from-backup kept the committed file untouched. This pattern is worth re-using whenever a new regression test needs discrimination verification."
    count: 1
clean_runs:
  - "All 9 Read calls (prompt files, existing YAMLs, test files, lesson catalogue, templates) succeeded on first attempt"
  - "All Edit calls — including the delicate multi-line replacement in add-field-type-yaml.md's Picker Visibility section — applied on first attempt because I always Read the file before editing"
  - "Full vitest suite ran once and reported 1541/1541 after the initialValues fix — no further retries"
  - "Grep audit for sections: 'fieldTypes' across field-type YAMLs returned zero additional hits, validating that tab.yaml was the only other surface (repeater.yaml uses sections: [] which is different)"
  - "npm run type-check, npm run lint, npm run lint:config:field-types all passed clean first run"
suggestions:
  - "For future M2-style 'add a regression test that would have caught the crash' tasks, include in the review-fix prompt a note: 'Tests exercising the mutation provider's addSection must seed initialValues with the target sections-field key (e.g., { content: [] }), because navigateFromValues throws before reaching the config-resolution branch if the key is absent. This applies whenever the test's goal is to exercise findSectionConfigByPath / resolveSections specifically.'"
  - "The counterfactual-verification pattern (copy-patch-test-restore via /tmp) is not documented anywhere but is cheap and effective. Consider adding it as a 'How to verify a new regression test is discriminating' note to `review/review-fix.md` or `generator/general.md` — agents adding regression tests often don't verify that their test would have failed on the original bug."
