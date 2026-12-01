---
id: ti-3.5-4
title: Extract shared utilities and fix minor issues
phase: 3.5
status: passed
complexity: 30min
dependencies: [ti-3.5-1]
validations: []
requires_human_review: false
failure_count: 0
last_failure_reason: 
---

Address the remaining medium and low severity findings from the Phase 3 review by extracting shared code and fixing minor behavioral issues.

### What to do

**M2 fix — Extract parseSectionsFlag()**:

Create `cli/lib/args.js` with the shared `parseSectionsFlag()` function. Update both `cli/commands/add-type.js` and `cli/commands/edit-type.js` to import from `../lib/args.js` instead of defining it inline.

**L1 fix — Exit code for unimplemented commands**:

In `cli/bin.js`, change the exit code for `ERR_MODULE_NOT_FOUND` from `0` to `1`:
```js
if (err.code === 'ERR_MODULE_NOT_FOUND') {
  console.log(`Command "${command}" is not implemented yet.`);
  process.exit(1);  // was: process.exit(0)
}
```

**L3 fix — edit-type preserves non-sections keys**:

In `cli/commands/edit-type.js`, instead of constructing `{ sections: selectedHandles }`, spread the existing config and override just the `sections` key:
```js
const postTypeConfig = { ...existingConfig, sections: selectedHandles };
```

**L4 fix — Handle validation**:

Add a `validateHandle()` function to `cli/lib/args.js` that checks the handle/name argument:
- Must be lowercase
- Only alphanumeric characters and hyphens
- Must not start or end with a hyphen
- Must not be empty

Use this in `add-section`, `add-type`, and `edit-type` before proceeding with file operations.

### Files to examine
- `cli/commands/add-type.js:23-34` (parseSectionsFlag to extract)
- `cli/commands/edit-type.js:23-34` (same duplicate)
- `cli/bin.js:36` (exit code)
- `cli/commands/edit-type.js:84` (config overwrite)

### Testing considerations
- Run `add-section UPPER-case` — should reject invalid handle
- Run `add-type test --sections hero` then `edit-type test --sections hero,cta` — verify non-sections keys preserved
- Run `node cli/bin.js nonexistent-cmd` — should exit with code 1
