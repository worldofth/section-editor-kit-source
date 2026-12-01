## Session 4 - 2026-02-25T13:00:00Z

### Task: wi-2-1 - Install Bedrock and configure environment
**Status**: passed
**Complexity**: 1hr

### What was done

Installed Bedrock WordPress into the `site/` directory by running `composer create-project roots/bedrock .` inside the php-cli Docker container. Bedrock's installer scaffolded the full directory structure including `site/web/wp/` (WordPress core, gitignored), `site/web/app/` (application code), `site/config/` (environment-specific PHP config), `site/composer.json`, and `site/.gitignore`. The installation pulled WordPress 6.9.1 as the current stable version.

Created `site/.env` with database credentials matching the Docker MySQL service (`DB_USER=root`, `DB_PASSWORD=mysql8`, `DB_HOST=mysql`, `DB_NAME=wordpress`), the site URL (`WP_HOME=https://wp-component-editor.dev.tom-hopkins.com`), and cryptographic salts generated via PHP's `random_bytes()` function. The `site/.env` file is excluded from version control by Bedrock's own `.gitignore`, which is the correct pattern for environment-specific secrets.

Bedrock's installer also generated `site/wp-cli.yml` with `path: web/wp`, so no separate creation step was needed. The 17 files that git tracks from the installation include config scaffolding, composer manifests, the mu-plugins autoloader, gitkeep placeholders, and the web entry point, while `vendor/`, `web/wp/`, and `.env` are correctly gitignored.

### Decisions Made

- Used `random_bytes()` for salt generation instead of the `wp dotenv salts generate` CLI command because the dotenv command requires a functioning WordPress core installation, which in turn requires database connectivity and a valid `.env`. The task brief anticipated this chicken-and-egg situation. The `random_bytes()` approach produces cryptographically equivalent output.
- Did not separately create `site/wp-cli.yml` since Bedrock's `composer create-project` already generates it with the correct `path: web/wp` configuration. This is standard Bedrock behavior.

### Validations

No automated validations were defined for this task. Manual verification confirmed `wp core version` returns 6.9.1 and `wp db check` succeeds, proving both the Bedrock directory structure and MySQL connectivity are working correctly.

### Issues encountered and fixed

- MySQL container crash on startup: The custom `my.cnf` sets `lower_case_table_names=1`, which MySQL 8 requires to be present at data directory initialization time. The existing Docker volume had been initialized without this setting, so MySQL refused to start. Fixed by removing and recreating the MySQL volume so it initialized fresh with the correct configuration. This is an infrastructure lifecycle issue that only surfaces once per environment setup.

### Learnings

- Gotcha found: MySQL 8's `lower_case_table_names` setting is immutable after initialization. If you add it to `my.cnf` after the data directory already exists, MySQL will crash rather than silently apply it. Any Docker volume carrying stale MySQL data must be recreated when this setting changes.
- Pattern confirmed: Bedrock's `composer create-project` is self-contained and produces a complete scaffold including `wp-cli.yml`, `.gitignore`, and `.env.example`. The task brief's instruction to manually create `wp-cli.yml` was redundant but harmlessly so.

### Next action

Proceed to wi-2-2 to install and activate the Sage theme in `site/web/app/themes/`.
