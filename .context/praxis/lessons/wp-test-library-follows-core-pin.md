# WordPress's PHPUnit test library follows the core pin, and the installer can silently install the wrong one

**What we learned**: WordPress's PHPUnit test library (`tests/phpunit/includes` from `wordpress-develop`) carries no version of its own, and `install-wp-tests.sh` exits 0 in two wrong-library cases. It falls back to trunk when the tag does not download, and a two-part `x.y` version never downloads because `wordpress-develop` tags are three-part (`x.y.0`). It also copies from whichever `wordpress-develop-*` directory `ls -d … | head -1` picks first, so a stale tree left in `TMPDIR` by an earlier aborted run wins over the one just extracted. Derive the tag from the core PHPUnit actually loads, normalise it to three parts, reinstall on a missing library or a marker mismatch, fail on `trying trunk` in the install log, fail unless the log's `EXTRACTED_DIR=` line names the tag's own tree, and only then write a version marker.

**Origin story**: plugin-directory-submission pds-4-1. Task creation found that `install-wp-tests.sh … latest` had resolved a bare `7.1`, matched no tag, and installed trunk while exiting 0, so the suite had most likely been running trunk's test library against 6.9.1 core. The generator built the `Makefile` `WP_TESTS_LIB_ENSURE` recipe (core-derived tag, `x.y` → `x.y.0`, marker, trunk refusal) and proved the installer exits 0 on a trunk fallback (`7.1.99`). The pds-4-review found the recipe still trusted the installer's directory pick (L1); its review-fix added the `EXTRACTED_DIR=wordpress-develop-$TAG` assertion and proved it with a planted `wordpress-develop-0.0.0` tree (installer exit 0, no trunk line, library copied from 0.0.0, guard fires).

**When it applies**:
- Any WordPress plugin or theme suite that installs the test library with `install-wp-tests.sh` or a derivative, especially after a core bump.
- Any cached dependency with no version of its own: tie it to the version of the thing it tests, with a marker you can check.
- Any installer that exits 0 after a fallback: assert on its log, not its exit code.

**Counter-examples**:
- A test library pinned by Composer (for example `wp-phpunit/wp-phpunit` at a version matching core): the lock is the marker, so no log assertion is needed.
- The `wp-tests-config.php` the installer downloads from trunk is a config template, not library code; it does not need the tag.

**Validation**: One instance with a follow-up (plugin-directory-submission pds-4-1, pds-4-review L1). Weight 2, category platform. Lives in the root `Makefile` `WP_TESTS_LIB_ENSURE` recipe.
