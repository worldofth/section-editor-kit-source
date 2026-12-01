# Committed Binary Fixture Redaction Discipline

**What we learned**: Any binary fixture committed to the repository — a Playwright trace zip, a screenshot PNG, a mocked SQLite snapshot, a tar.gz of WordPress data, a captured network HAR — must pass a record-once-and-redaction-grep protocol before the commit lands. Binary fixtures are opaque to code review at PR time (a reviewer sees a size and a path, not the content), so the discipline must run at the authoring step. The protocol pre-empts credential leakage by recording the fixture from a throwaway spec that touches no authenticated endpoint, decompresses the fixture for content inspection, runs a credential keyword grep across the extracted content, targets a size cap, and verifies `git log` shows exactly one creation commit (no re-recording history that could leak credentials between commits).

**Origin story**: Phase 5 of the `automated-e2e-tests` spec needed a Playwright trace zip as a Vitest fixture for `triage-summariser.test.ts`. The task prompt pinned a Fixture Recording Protocol with the seven-keyword redaction grep (`authorization|cookie|password|token|secret|bearer|session=|wp_session_tokens`), the 200 KB size cap, and the throwaway-spec-then-delete authoring pattern. The generator constructed `sample-failure.zip` from an about:blank failure trace (no authenticated endpoint touched) and `sample-failure-with-noise.zip` from a connection-refused fetch to localhost:19999 (no real network surface). Both fixtures passed the redaction grep at authoring time and again at evaluator time. Phase 5 review confirmed the discipline held: fixture sizes 5.8 KB and 11 KB (well under cap), zero credential keyword hits in extracted content, `git log` showed one creation commit per fixture (no re-recording history). The only redaction-grep "hit" was the structural HAR `"cookies":[]` field-name with empty-array values — a known false-positive disambiguated by `rg -o` to confirm key-name-only matches with empty values.

**When it applies**:
- Playwright trace zips (`tests/<scope>/fixtures/*.zip`) used as Vitest test inputs against a wrapper module
- Mocked HTTP recordings (HAR files, MITM transcripts, polly.js cassettes) committed alongside the test that consumes them
- Database snapshots (SQLite, MySQL dumps) used as deterministic test seeds
- WordPress mocked data (tar.gz of mock-site contents, post-meta dumps) committed as test seeds
- Screenshot PNGs / JPEGs committed as visual regression baselines
- Any other compressed or binary asset that the test suite imports verbatim

**Counter-examples**:
- Source code (clear-text) — code review at PR time is sufficient
- Plain-text fixtures (YAML, JSON, CSV) — also reviewable at PR time, no redaction grep needed
- Pure synthesised binary fixtures (algorithmically generated zips with known content) — no recording protocol applies because there is no live system from which credentials could leak
- Fixtures generated at runtime by `globalSetup` and never committed — the discipline applies only to committed binaries

**Discipline (the four steps)**:

1. **Recording protocol**: construct the fixture from a throwaway spec that touches no authenticated endpoint. For Playwright trace zips, write a single-purpose `tests/<scope>/throwaway-record-fixture.spec.ts` that navigates to `about:blank` (or a mocked page on a connection-refused port) and triggers the failure shape the test needs. Run via `npx playwright test --trace=on --project=<no-auth-project>`. Copy the resulting trace.zip to the committed fixture path. Delete the throwaway spec before commit. Document the authoring method in an inline comment at the top of the test that consumes the fixture (one paragraph naming the steps the throwaway spec executed, so a maintainer can re-record).

2. **Redaction grep**: extract the fixture and grep the content for the seven credential keywords:

   ```
   mkdir -p /tmp/redact-recheck
   unzip -o <fixture-path> -d /tmp/redact-recheck
   rg -i 'authorization|cookie|password|token|secret|bearer|session=|wp_session_tokens' /tmp/redact-recheck/
   rm -rf /tmp/redact-recheck
   ```

   The expected outcome is zero credential-value hits. Structural HAR field-name hits (e.g., `"cookies":[]` — key with empty-array value, no credential value) are known false-positives — disambiguate with `rg -o` to confirm the matched substring is the key name, not a value. Other binary formats need their own extraction step (`gunzip` for `.tar.gz`, `pngcheck -7` for chunk metadata, `sqlite3 <fixture> .schema` for SQLite, etc.); apply the seven-keyword grep across whatever extracted text representation the format produces.

3. **Size cap**: target ≤200 KB for trace zips; the cap may differ for other binaries (≤500 KB for screenshot PNGs, ≤2 MB for SQLite snapshots — choose at fixture-record time and document inline). Size caps are not a security constraint per se — they are a maintainability + git-repo-bloat constraint. A fixture that exceeds the cap is a signal to reduce the trace's complexity (shorter test, fewer screenshots, smaller viewport) before re-recording.

4. **Git history discipline**: after committing, verify `git log -- <fixture-path>` shows exactly one creation commit. Re-recording (a force-push or `git commit --amend` that replaces the binary) is forbidden — it doubles the redaction surface (the credential could land in either commit's blob), and the repository's history retains both blobs in pack files. If a re-record is needed, delete the fixture in one commit and add the new fixture in the next; the deletion commit and the new-creation commit form a clean break.

**Inline-doc convention**: at the top of the test file that consumes the fixture, write a one-paragraph comment naming the recording method, the throwaway-spec name (deleted), the redaction grep that was run, and the expected hits (zero credentials; possibly some structural false-positives). The comment is itself the canonical reference for re-recording the fixture if pwtrace, Playwright, or another upstream tool changes its output format.

**Structural false-positive disambiguation**: HAR network entries always include `"cookies":[]` and `"headers":[]` fields by structural convention — the field names `cookie`, `cookies`, `header`, `headers` will hit the seven-keyword grep regardless of whether values are present. Disambiguate with `rg -o 'cookie[s]?[^"]*'` to extract the matched substring, or use `rg -B 1 -A 1` to read context around each hit. A hit on `"cookies":[]` (key followed by empty-array value) is structural and benign; a hit on `"cookie":"sessionId=abc123..."` (key followed by a real value) is a credential leak and the fixture must be re-recorded.

**Evaluator audit pattern**: at evaluator time, re-run the redaction grep against the committed fixture (not the runtime extracted form, since extraction is done from the committed file). Confirm zero credential hits and disambiguate any structural false-positives. Run `git log -- <fixture-path>` to confirm one creation commit. Confirm the fixture size is under the targeted cap. Bundle these as a single Bash invocation with `;` chaining to avoid parallel-cancellation when expected exits are non-zero.

**Validation**: Earned weight 1 (emerging) at phase-5 review of `automated-e2e-tests` after `sample-failure.zip` (5.8 KB, one creation commit) and `sample-failure-with-noise.zip` (11 KB, one creation commit) both passed the redaction grep with zero credential hits and only structural HAR `"cookies":[]` false-positives that were disambiguated cleanly. Promote when a second independent application lands — the most likely next instance is a screenshot PNG fixture (Phase 6 visual regression) or a mocked WordPress data tar.gz (Phase 7 kitchen-sink scenario).

**Relationship to sibling lessons**:
- Complementary to `subprocess-injection-via-args-array`: that lesson covers subprocess-side safety; this lesson covers fixture-side safety. Both are commonly applied together in test-infrastructure work.
- Complementary to `fixture-isolation-for-round-trip-tests` (weight 5): that lesson covers test-time mutation discipline (don't write through committed shipped fixtures); this lesson covers commit-time hygiene (don't commit credentials inside a binary). Both lessons are about preventing the test suite from corrupting either the codebase or its security perimeter.
