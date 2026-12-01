# Task Creation Result: ce-1-3

## Task overview

Task ce-1-3 creates `ConfigFormHandler`, the PHP class that processes form submissions from the config editor's edit and create pages. It handles the server-side write path: receiving POST data, verifying nonce and capability, validating JSON input, and delegating file operations to `ConfigFileManager`. It depends on ce-1-1 (ConfigFileManager) for all file writes. Together with ce-1-2 (AdminPages), it completes the Phase 1 PHP infrastructure — after this task, the admin pages exist, file operations work, and form submissions are processed. Phase 2 then wires the React editor into the edit pages that AdminPages renders.

## Template catalogue patterns referenced

The generator prompt adapts `generator/general.md` for PHP form handling. The task is essentially a WordPress `admin_post_{action}` handler with security verification — a well-established pattern that the plugin already implements in `PostMeta.php`. The prompt makes `PostMeta.php` the explicit model to follow, with line references for the three-step security gate. The general template provides the structural backbone (role, context, boundaries, output).

The evaluator adapts `evaluator/prompt.md` identically to ce-1-1 and ce-1-2: strip TypeScript checks, keep `php-test`, tune qualitative review. For this task the review section focuses on security pattern fidelity (does the handler match PostMeta.php's gate exactly?), input handling safety, exception handling, and redirect correctness.

Documentation uses `documentation/standard.md`. The handler follows a well-established pattern with tight constraints, so deviation is unlikely. This task has the `architecture/crud-operations.md` diagram for evaluation — the form handler adds the server-side CRUD write path alongside the existing React data layer path.

## Validations rationale

The validations array contains only `php-test`. Same rationale as ce-1-1 and ce-1-2: PHP-only task, no TypeScript files modified, no browser UI to test. The form handler will be tested end-to-end via browser in Phase 2 when the React editor mounts.

## Prompt design choices

The prompt is optimised for security correctness above all else. The form handler is the write path — it accepts user input (POST data) and writes files to disk. Getting the security gate wrong means unauthenticated file writes.

The prompt references `PostMeta.php` lines 19-48 as the exact pattern to replicate, not just a general reference. This is the most important design choice: the agent has a concrete, working example of the same three-step security gate (nonce → capability → input validation) already in the codebase, and the prompt instructs it to follow that pattern exactly.

The prompt explicitly notes that `wp-component-editor.php` will have already been modified by ce-1-2 (AdminPages), and instructs the agent to read the current file state before making integration edits. This prevents a common failure mode where the agent assumes the original file content and overwrites ce-1-2's additions.

The `acceptance-criteria` lesson is embedded as a specific instruction about test quality: tests must verify actual security rejection, not just that verification methods are called. This targets the specific pitfall where a security test asserts "nonce function was called" rather than "request was rejected when nonce is invalid."

No static context files are provided — the prompt references five source files for the agent to read directly.

## Concerns and risks

The primary risk is the plugin integration edit to `wp-component-editor.php`. This is the third modification to this file across Phase 1 (ce-1-2 adds AdminPages, ce-1-3 adds ConfigFormHandler). The prompt warns the agent about this, but merge conflicts or accidental overwrites remain possible if the agent doesn't read the current file state carefully.

Testing WordPress form submission handling in PHPUnit can be awkward. The `$_POST` superglobal needs to be populated manually, `wp_verify_nonce()` needs a valid nonce to pass, and `wp_safe_redirect()` + `exit` need to be handled (the `exit` call would kill the test runner). The prompt doesn't prescribe solutions for these testing challenges, trusting the agent to examine `PostMetaTest.php` for the patterns used there. If the existing tests don't cover redirect testing, the agent may need to use PHPUnit's `@runInSeparateProcess` or mock the redirect function.

The redirect URL construction must correctly route back to sections vs content types based on the `wce_config_type` input. This is simple logic but easy to get wrong if the page slugs don't match what ce-1-2 registered. The evaluator's qualitative review checks for this.
