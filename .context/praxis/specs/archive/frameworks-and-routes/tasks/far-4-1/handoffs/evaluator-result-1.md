# Evaluator Result — far-4-1: Author the init route

```yaml
# Evaluator Result: far-4-1

# Mechanical Results
status:
  typecheck: not-applicable
  lint: not-applicable
  test: not-applicable
  build: not-applicable
  browser: not-applicable
  overall: failed

# Qualitative Feedback
feedback:
  - issue: "commands.json file heading reads 'File 12 of 12' instead of 'File 13 of 13'"
    why: >
      The generator handoff asserts "SKILL.md uses 13 consistently throughout — heading,
      file numbering (1 of 13 … 13 of 13)". This is factually incorrect. The heading
      on line 327 reads "### File 12 of 12 — `context/praxis/config/commands.json`"
      while every preceding file heading reads "N of 13". Step 3's intro ("13 files"),
      Step 4b's table (13 rows, row 13 = commands.json), and Step 5's success report
      ("13 files") are all correct. Only this one heading is wrong, but it contradicts
      the handoff's explicit assertion of consistency — a D.2 discrepancy.
    suggestion: >
      Change the heading on line 327 from
      "### File 12 of 12 — `context/praxis/config/commands.json`"
      to
      "### File 13 of 13 — `context/praxis/config/commands.json`"
    files:
      - "frameworks/praxis/routes/init/SKILL.md"

  - issue: "Refusal message refers user to 'seed-set manifest at frameworks/praxis/routes/init/' — no such standalone manifest file exists there"
    why: >
      Remedy 2 in the Step 1 refusal message says "using the seed-set manifest at
      frameworks/praxis/routes/init/ as your reference for the exact content each file
      should contain." The only file at that path is SKILL.md itself. The seed-set
      content is embedded inline in SKILL.md, not in a separately named manifest file.
      A user following this instruction would look for a file named something like
      "seed-set-manifest.md" and not find it. This is a usability issue — the user
      can find the inline payloads in SKILL.md, but the instruction as written does
      not point them there explicitly. Low severity: the content is present; only the
      pointer is ambiguous.
    suggestion: >
      Change the remedy 2 reference from:
        "using the seed-set manifest at frameworks/praxis/routes/init/ as your reference"
      to:
        "using frameworks/praxis/routes/init/SKILL.md as your reference — the inline
         code blocks in Step 3 show the exact content each file should contain."
      This makes the pointer precise and eliminates the ambiguity.
    files:
      - "frameworks/praxis/routes/init/SKILL.md"

# Verdict
verdict: iterate
iteration: 1
```

---

## Phase A — Stale-Path Sweep

**Command run:**
```
rg "\.claude/" frameworks/praxis/routes/init/SKILL.md
```

**Result:** One hit — line 429:
```
- Does not modify anything under `.claude/`.
```

**Classification:** Not a genuine leak. This is a boundary declaration in the "What This Route Does NOT Do" section, stating that init will not touch `.claude/`. It does not direct Claude to read from or write to any `.claude/...` resource. No finding.

---

## Phase B — Structural Correctness Against Seed-Set Manifest

### B.1 — Directory Creation

The manifest lists 10 subdirectories (plus `context/praxis/` itself as the root = 11 total per the generator's note). Step 2 of SKILL.md enumerates all 11 paths:

1. `context/praxis/`
2. `context/praxis/config/`
3. `context/praxis/diagrams/`
4. `context/praxis/diagrams/architecture/`
5. `context/praxis/diagrams/preview/`
6. `context/praxis/lessons/`
7. `context/praxis/research/`
8. `context/praxis/specs/`
9. `context/praxis/templates/`
10. `context/praxis/templates/generator/`
11. `context/praxis/templates/browser-testing/`

**Result:** Pass. Every directory from the manifest is present in Step 2.

### B.2 — File Authoring

The manifest's "Files to Write (12)" section lists 13 files (the heading count is the manifest's own typo, not a SKILL.md issue). Step 3 of SKILL.md instructs Claude to write 13 files with inline payloads. Checking each:

| Manifest file | SKILL.md heading | Inline content match |
|---|---|---|
| `context/praxis/lessons/index.yaml` | File 1 of 13 | Match — schema header + `lessons: []` |
| `context/praxis/specs/active.yaml` | File 2 of 13 | Match — header comment + `specs: []` |
| `context/praxis/specs/completed.yaml` | File 3 of 13 | Match — header comment + `specs: []` |
| `context/praxis/templates/lessons-index.yaml` | File 4 of 13 | Match — same shape as lessons/index.yaml |
| `context/praxis/templates/tasks-index.yaml` | File 5 of 13 | Match — schema header + example entry |
| `context/praxis/templates/progress-index.yaml` | File 6 of 13 | Match — schema header + commented example + `sessions: []` |
| `context/praxis/templates/lesson-detail.md` | File 7 of 13 | Match — skeleton with placeholder headings |
| `context/praxis/templates/session.md` | File 8 of 13 | Match — skeleton with placeholder headings |
| `context/praxis/templates/spec.md` | File 9 of 13 | Match — placeholder stub |
| `context/praxis/templates/project-plan.md` | File 10 of 13 | Match — placeholder stub |
| `context/praxis/templates/task.md` | File 11 of 13 | Match — placeholder stub |
| `context/praxis/templates/diagram.md` | File 12 of 13 | Match — placeholder stub |
| `context/praxis/config/commands.json` | **File 12 of 12** | Match — placeholder JSON with `_comment` markers |

**Finding (Low):** The `commands.json` heading reads "### File 12 of 12 —" instead of "### File 13 of 13 —". All other numbering in the file is correct (Step 3 intro says "13 files", Step 4b has 13 rows, Step 5 says "13 files"). This is a cosmetic typo that does not prevent execution — Claude reading the file sequentially will reach the commands.json instruction regardless of the heading label — but it is an internal inconsistency and the generator's handoff incorrectly asserts this numbering is consistent throughout (see Phase D.2).

All 13 file payloads match the manifest's canonical content in structure and field set. Pass (with Low finding on heading typo).

### B.3 — Idempotence Check Implementation

Step 1 of SKILL.md:

1. **Tests existence AND non-emptiness:** "If `context/praxis/` **does not exist**, or exists but **contains no entries** (is an empty directory): proceed to Step 2." — Explicitly distinguishes these two cases. Pass.

2. **Refuses with listing and safe paths:** The refusal message uses `<entries — list each top-level item found under context/praxis/>` as the slot Claude fills with the actual directory listing. Two numbered remedies are provided: delete and re-run, or write specific files by hand. Pass.

3. **Does not modify on refusal:** "Do not write or modify any file. Output the refusal message below" + "No files were written or modified." in the refusal template. Pass.

**Finding (Low):** Remedy 2 in the refusal message directs the user to "the seed-set manifest at `frameworks/praxis/routes/init/`". No standalone manifest file exists at that path — only `SKILL.md`. The inline payloads are in SKILL.md itself. A user following this instruction may look for a non-existent file. See feedback section for fix.

### B.4 — Verification Step

Step 4 is structured as four sub-steps:

- **4a:** Numbered list of all 11 directories — each confirmed individually.
- **4b:** 13-row table — one row per file, with explicit non-empty confirmation criteria.
- **4c:** Explicit YAML parse check for 6 YAML files by name; explicit JSON parse check for `commands.json`.
- **4d:** Halt instruction — "report the specific gap (exact path and what is wrong) and stop."

**Result:** Pass. The verification step is enumerated by file and directory, distinguishes content files from empty-by-design directories (not applicable here — all dirs are checked for existence, not content), and includes parse checks for YAML and JSON. Vague "verify the output" failure mode does not apply.

---

## Phase C — Idempotence + Project-Agnostic Discipline

### C.1 — Refusal Message Quality

The refusal message:
- Lists entries via `<entries>` slot (Claude fills with actual listing) — specific, not generic.
- Provides two numbered remedies with concrete commands (`rm -rf context/praxis`).
- Closes with "No files were written or modified."

**Result:** Pass with the Low finding noted in B.3 (the manifest reference).

### C.2 — Project-Agnostic Content Audit

**Command run:**
```
rg -i "wp-component-editor|wce-config|wordpress|npm run|make up|docker" frameworks/praxis/routes/init/SKILL.md
```

**Hits:**
```
"type-check": "<command to run static type checking, e.g. 'npm run type-check'>",
"lint": "<command to run linter, e.g. 'npm run lint'>",
- Does not run validation commands, build the project, or invoke Docker, npm, or any other tool.
```

**Analysis:**
- The `npm run` hits are inside `<>` placeholder strings with `e.g.` prefixes in `commands.json`. These are placeholder examples, not concrete invocations. They exactly match the manifest's canonical payload. Pass.
- The `Docker, npm` hit is in the "What This Route Does NOT Do" boundary declaration — not scaffold content. Pass.
- No `wp-component-editor`, `wce-config`, `wordpress`, `make up` hits.

**Result:** Pass. No project-specific content in scaffolded payloads.

### C.3 — Self-Containment Check

Reading SKILL.md as a cold-session document:
- All 13 file payloads are embedded as inline code blocks within Step 3.
- No instruction to read from `.claude/templates/`, `frameworks/praxis/templates/`, or any other external path.
- The idempotence check, directory creation, file writing, verification, and success report are all self-contained.
- The refusal message references `frameworks/praxis/routes/init/` — in a deployed project with the framework in place, the user can open SKILL.md at that location and find the inline content. Accessible, if somewhat ambiguous.

**Result:** Pass. Init could be executed in a fresh project (no `.claude/`, only `frameworks/praxis/routes/init/SKILL.md`) from the SKILL.md alone.

---

## Phase D — Acceptance-Criteria Lesson — Two-Pass Audit

### D.1 — Handoff Audit

The generator's "Acceptance Reasoning" section contains:
- A 11-row directory table mapping each seed-set directory to its verification check in Step 4a.
- A 13-row file table mapping each seed-set file to its file number in Step 3 and its verification row in Step 4b.
- An explicit idempotence note covering both existence AND non-emptiness, with the empty-directory case quoted verbatim.

**Result:** Pass. The section is substantive, enumerated, and matches the manifest's scope.

### D.2 — Independent Verification Pass

The generator's handoff asserts: "SKILL.md uses 13 consistently throughout — heading, file numbering (1 of 13 … 13 of 13), verification table (13 rows), and success report."

Independent re-read of SKILL.md reveals:
- Step 3 intro: "13 files" ✓
- Files 1–12: all "N of 13" ✓
- File 13 (`commands.json`): "### File **12 of 12** —" ✗ — does NOT read "13 of 13"
- Step 4b table: 13 rows ✓
- Step 5: "13 files" ✓

**Finding (Medium):** The generator's handoff explicitly and incorrectly asserts that file numbering reads "1 of 13 … 13 of 13" throughout. The actual SKILL.md has "12 of 12" for `commands.json`. This is a discrepancy between handoff assertion and file content — the exact failure mode Phase D.2 exists to catch. The handoff's claim is plausible-sounding but inaccurate.

---

## Summary of Findings

| Finding | Phase | Severity | Description |
|---|---|---|---|
| `commands.json` heading reads "12 of 12" instead of "13 of 13" | B.2, D.2 | Medium | Internal inconsistency; handoff assertion is wrong |
| Refusal remedy 2 references a non-existent standalone manifest file | B.3, C.1 | Low | Ambiguous pointer; content is in SKILL.md |

No High findings. The SKILL.md is substantially correct and complete: all 13 files are present with correct inline payloads, all 11 directories are listed, idempotence logic is sound, verification is enumerated, and the file is project-agnostic and self-contained.

**Verdict: `iterate`** — One Medium finding (handoff discrepancy + heading typo) and one Low finding (refusal message pointer). Iteration 1, iteration budget not exhausted.
