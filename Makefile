SITE ?= premium
COMPOSE_DIR := docker/$(SITE)-site
CONTAINER_PREFIX := sek_$(SITE)

up: ## Start all containers
	cd $(COMPOSE_DIR) && docker compose up -d

down: ## Stop all containers
	cd $(COMPOSE_DIR) && docker compose down

restart: ## Restart all containers
	cd $(COMPOSE_DIR) && docker compose restart

docker-build: ## Rebuild containers
	cd $(COMPOSE_DIR) && docker compose build --no-cache

logs: ## Show container logs (use CONTAINER=name for specific container)
ifdef CONTAINER
	cd $(COMPOSE_DIR) && docker compose logs -f $(CONTAINER)
else
	cd $(COMPOSE_DIR) && docker compose logs -f
endif

php-shell: ## Open bash shell in php-cli container
	docker exec -it $(CONTAINER_PREFIX)_php_cli bash

nginx-shell: ## Open shell in nginx container
	docker exec -it $(CONTAINER_PREFIX)_nginx sh

composer: ## Run composer command at project root (usage: make composer install)
	@cd $(COMPOSE_DIR) && docker compose exec -w /var/www/html php-cli composer $(filter-out $@,$(MAKECMDGOALS))

composer-theme: ## Run composer command in Sage theme directory (usage: make composer-theme install)
	@cd $(COMPOSE_DIR) && docker compose exec php-cli bash -c "cd /var/www/html/$(THEME_DIR) && composer $(filter-out $@,$(MAKECMDGOALS))"

php: ## Run PHP command (usage: make php -v)
	@cd $(COMPOSE_DIR) && docker compose exec php-cli php $(filter-out $@,$(MAKECMDGOALS))

wp: ## Run WP-CLI command (usage: make wp plugin list, make wp db export)
	@cd $(COMPOSE_DIR) && docker compose exec -w /var/www/html php-cli wp $(filter-out $@,$(MAKECMDGOALS)) --allow-root

wp-cli: ## Run a WP-CLI command via CMD variable (usage: make wp-cli SITE=free CMD='post meta get 100 _sekeditor_data')
	@if [ -z "$(CMD)" ]; then \
		echo "Error: CMD variable required. Usage: make wp-cli SITE=free CMD='post meta get 100 _sekeditor_data'"; \
		exit 1; \
	fi
	@cd $(COMPOSE_DIR) && docker compose exec -T -w /var/www/html php-cli wp $(CMD) --allow-root

permalinks: ## Set pretty permalinks + flush rewrite rules — required on every fresh install (usage: make permalinks SITE=free)
	@cd $(COMPOSE_DIR) && docker compose exec -T -w /var/www/html php-cli wp rewrite structure '/%postname%/' --allow-root
	@cd $(COMPOSE_DIR) && docker compose exec -T -w /var/www/html php-cli wp rewrite flush --allow-root
	@echo "[make permalinks] $(SITE): permalink_structure set to /%postname%/ and rewrite rules flushed."

# Theme development commands
THEME_DIR = web/app/themes/sage

npm: ## Run npm command in theme directory (usage: make npm install, make npm run dev)
	@cd $(COMPOSE_DIR) && docker compose exec php-cli bash -c "cd /var/www/html/$(THEME_DIR) && npm $(filter-out $@,$(MAKECMDGOALS))"

mysql-cli: ## Open MySQL CLI (usage: make mysql-cli)
	docker exec -it $(CONTAINER_PREFIX)_mysql mysql -u $${MYSQL_USER:-root} -p$${MYSQL_ROOT_PASSWORD:-mysql8} $${MYSQL_DATABASE:-wordpress}

mysql-root: ## Open MySQL CLI as root (usage: make mysql-root)
	docker exec -it $(CONTAINER_PREFIX)_mysql mysql -uroot -p$${MYSQL_ROOT_PASSWORD:-mysql8}

mysql-exec: ## Execute SQL file (usage: make mysql-exec ./myfile.sql)
	@if [ -z "$(filter-out $@,$(MAKECMDGOALS))" ]; then \
		echo "Error: SQL file path required. Usage: make mysql-exec ./myfile.sql"; \
		exit 1; \
	fi
	@FILE="$(filter-out $@,$(MAKECMDGOALS))"; \
	if [ ! -f "$$FILE" ]; then \
		echo "Error: File $$FILE not found"; \
		exit 1; \
	fi; \
	docker exec -i $(CONTAINER_PREFIX)_mysql mysql -u$${MYSQL_USER:-root} -p$${MYSQL_ROOT_PASSWORD:-mysql8} $${MYSQL_DATABASE:-wordpress} < "$$FILE"

mysql-dump: ## Dump database to file (usage: make mysql-dump [FILE=backup.sql])
	docker exec $(CONTAINER_PREFIX)_mysql mysqldump -u$${MYSQL_USER:-root} -p$${MYSQL_ROOT_PASSWORD:-mysql8} $${MYSQL_DATABASE:-wordpress} > $(if $(FILE),$(FILE),dump_$(shell date +%Y%m%d_%H%M%S).sql)

mysql-dump-all: ## Dump all databases (usage: make mysql-dump-all [FILE=backup.sql])
	docker exec $(CONTAINER_PREFIX)_mysql mysqldump -uroot -p$${MYSQL_ROOT_PASSWORD:-mysql8} --all-databases > $(if $(FILE),$(FILE),dump_all_$(shell date +%Y%m%d_%H%M%S).sql)

ps: ## Show running container status
	cd $(COMPOSE_DIR) && docker compose ps

isAccessible: ## Check if the WordPress site is reachable (curl APP_URL from .env)
	@APP_URL=$$(grep '^APP_URL=' $(COMPOSE_DIR)/.env | cut -d= -f2); \
	if [ -z "$$APP_URL" ]; then \
		echo "Error: APP_URL not found in $(COMPOSE_DIR)/.env"; \
		exit 1; \
	fi; \
	HTTP_CODE=$$(curl -sk -o /dev/null -w '%{http_code}' --max-time 5 -L "https://$$APP_URL"); \
	if [ "$$HTTP_CODE" -ge 200 ] && [ "$$HTTP_CODE" -lt 400 ]; then \
		echo "OK: https://$$APP_URL returned HTTP $$HTTP_CODE"; \
	else \
		echo "FAIL: https://$$APP_URL returned HTTP $$HTTP_CODE"; \
		exit 1; \
	fi

# Keeps the WordPress PHPUnit test library (/tmp/wordpress-tests-lib, a named
# volume per site) on the same release as the Bedrock core PHPUnit loads
# (web/wp). The tag comes from the pinned core's $wp_version, normalised to the
# three-part wordpress-develop tag (7.1 -> 7.1.0). The library is reinstalled
# when it is missing or its .sek-wp-tests-version marker names another tag, and
# the install fails if bin/install-wp-tests.sh fell back to trunk. Runs as root
# inside the php-cli container; used by both `test` and `test-install`.
WP_TESTS_LIB_ENSURE = set -e; \
	LIB=/tmp/wordpress-tests-lib; \
	CORE_VER=$$(php -r "include \"/var/www/html/web/wp/wp-includes/version.php\"; echo \$$wp_version;"); \
	if [[ "$$CORE_VER" =~ ^[0-9]+\.[0-9]+\.[0-9]+$$ ]]; then TAG="$$CORE_VER"; \
	elif [[ "$$CORE_VER" =~ ^[0-9]+\.[0-9]+$$ ]]; then TAG="$$CORE_VER.0"; \
	else echo "[make test] Cannot derive a wordpress-develop tag from the pinned core version \"$$CORE_VER\"."; exit 1; fi; \
	if [ ! -f "$$LIB/includes/functions.php" ] || [ "$$(cat "$$LIB/.sek-wp-tests-version" 2>/dev/null)" != "$$TAG" ]; then \
		echo "[make test] Installing WordPress test library $$TAG (pinned core $$CORE_VER)..."; \
		mkdir -p "$$LIB"; \
		find "$$LIB" -mindepth 1 -delete; \
		cd /var/www/html/web/app/plugins/section-editor-kit; \
		if ! bash bin/install-wp-tests.sh wordpress_test root mysql8 mysql "$$TAG" > /tmp/wp-tests-install.txt 2>&1; then \
			cat /tmp/wp-tests-install.txt; \
			echo "[make test] Test library install failed (log: /tmp/wp-tests-install.txt)."; \
			exit 1; \
		fi; \
		if grep -q "trying trunk" /tmp/wp-tests-install.txt; then \
			echo "[make test] Tag $$TAG did not download and the installer fell back to trunk; refusing a trunk test library (log: /tmp/wp-tests-install.txt)."; \
			exit 1; \
		fi; \
		if ! grep -qxF "+ EXTRACTED_DIR=wordpress-develop-$$TAG" /tmp/wp-tests-install.txt; then \
			echo "[make test] The installer copied the test library from a different extracted tree than wordpress-develop-$$TAG (its ls -d wordpress-develop-* | head -1 pick; log: /tmp/wp-tests-install.txt). Delete the stale /tmp/wordpress-develop-* directories in the php-cli container, then re-run."; \
			exit 1; \
		fi; \
		chown -R 1000:1000 "$$LIB"; \
		printf "%s\n" "$$TAG" > "$$LIB/.sek-wp-tests-version"; \
		chown 1000:1000 "$$LIB/.sek-wp-tests-version"; \
		echo "[make test] WordPress test library $$TAG installed."; \
	fi

test: ## Run PHPUnit tests for BOTH free + premium suites (installs the WP test library matching the pinned core if missing or stale)
	@cd $(COMPOSE_DIR) && docker compose exec -T --user root php-cli bash -c '$(WP_TESTS_LIB_ENSURE)'
	cd $(COMPOSE_DIR) && docker compose exec -T php-cli bash -c \
		'cd /var/www/html/web/app/plugins/section-editor-kit && \
		echo "[make test] Running free-plugin suite..." && \
		vendor/bin/phpunit && \
		echo "[make test] Running premium-plugin suite..." && \
		if [ -d "../section-editor-kit-pro/tests" ]; then \
			WP_TESTS_LOAD_SEK_PRO=1 vendor/bin/phpunit --bootstrap tests/bootstrap.php ../section-editor-kit-pro/tests; \
		else \
			echo "[make test] Premium test directory not found — skipping premium suite."; \
		fi'

test-setup: ## Install plugin composer dependencies (including PHPUnit)
	cd $(COMPOSE_DIR) && docker compose exec -T -w /var/www/html/web/app/plugins/section-editor-kit php-cli composer install

test-install: ## Install the WordPress test library matching the pinned core (no-op when the installed tag already matches)
	cd $(COMPOSE_DIR) && docker compose exec -T --user root php-cli bash -c '$(WP_TESTS_LIB_ENSURE)'

make-pot: ## Generate .pot i18n templates for BOTH plugins (usage: make make-pot; default SITE=premium — the only container with both plugins bind-mounted, since free's docker-compose tmpfs-masks section-editor-kit-pro). Shares its generation invocation with check-pot via bin/generate-pot.sh — edit ONLY that script to change the extraction invocation or header normalisation.
	cd $(COMPOSE_DIR) && docker compose exec -T php-cli bash -c \
		'cd /var/www/html/web/app/plugins/section-editor-kit && \
		bash bin/generate-pot.sh /var/www/html/web/app/plugins/section-editor-kit section-editor-kit languages/section-editor-kit.pot && \
		echo "[make make-pot] section-editor-kit: languages/section-editor-kit.pot regenerated." && \
		if [ -f /var/www/html/web/app/plugins/section-editor-kit-pro/composer.json ]; then \
			bash bin/generate-pot.sh /var/www/html/web/app/plugins/section-editor-kit-pro section-editor-kit-pro languages/section-editor-kit-pro.pot && \
			echo "[make make-pot] section-editor-kit-pro: languages/section-editor-kit-pro.pot regenerated."; \
		else \
			echo "[make make-pot] section-editor-kit-pro not mounted in this container (SITE=$(SITE)) — skipping. Run with default SITE=premium to generate both plugins pot files."; \
		fi'

check-pot: ## Verify committed .pot i18n templates are up to date for BOTH plugins (usage: make check-pot); regenerates into a throwaway temp dir via bin/generate-pot.sh — the SAME script make-pot uses — and diffs against the committed languages/*.pot baselines. Never writes the committed .pot files. Exits non-zero if either plugin's .pot is stale.
	cd $(COMPOSE_DIR) && docker compose exec -T php-cli bash -c \
		'set -e; \
		cd /var/www/html/web/app/plugins/section-editor-kit && \
		TMP_DIR=$$(mktemp -d) && \
		trap "rm -rf \"$$TMP_DIR\"" EXIT && \
		STALE=0 && \
		bash bin/generate-pot.sh /var/www/html/web/app/plugins/section-editor-kit section-editor-kit "$$TMP_DIR/section-editor-kit.pot" && \
		if diff -q languages/section-editor-kit.pot "$$TMP_DIR/section-editor-kit.pot" > /dev/null 2>&1; then \
			echo "[make check-pot] section-editor-kit: languages/section-editor-kit.pot is up to date."; \
		else \
			echo "[make check-pot] STALE: section-editor-kit/languages/section-editor-kit.pot does not match a fresh regeneration. Run \"make make-pot\" and commit the regenerated .pot."; \
			STALE=1; \
		fi; \
		if [ -f /var/www/html/web/app/plugins/section-editor-kit-pro/composer.json ]; then \
			bash bin/generate-pot.sh /var/www/html/web/app/plugins/section-editor-kit-pro section-editor-kit-pro "$$TMP_DIR/section-editor-kit-pro.pot" && \
			if diff -q /var/www/html/web/app/plugins/section-editor-kit-pro/languages/section-editor-kit-pro.pot "$$TMP_DIR/section-editor-kit-pro.pot" > /dev/null 2>&1; then \
				echo "[make check-pot] section-editor-kit-pro: languages/section-editor-kit-pro.pot is up to date."; \
			else \
				echo "[make check-pot] STALE: section-editor-kit-pro/languages/section-editor-kit-pro.pot does not match a fresh regeneration. Run \"make make-pot\" and commit the regenerated .pot."; \
				STALE=1; \
			fi; \
		else \
			echo "[make check-pot] section-editor-kit-pro not mounted in this container (SITE=$(SITE)) — skipping. Run with default SITE=premium to check both plugins pot files."; \
		fi; \
		exit $$STALE'

plugin-check: ## Run Plugin Check against the packaged free plugin in a disposable stock WordPress (always the free stack; usage: make plugin-check [ARTIFACT=<path>]; reads build/wporg/section-editor-kit by default, so needs `npm run release:free` (or `npm run package:free -- --channel=wporg`) first; report: build/pcp-report.json; exit 0 green, 1 gate red, 2 harness could not run; make itself returns 0 or 2, so run `bash scripts/plugin-check.sh` for the 1-versus-2 split)
	@bash ./scripts/plugin-check.sh

pro-sandbox-up: ## Start the disposable stock WordPress for the Freemius sandbox proof on 127.0.0.1:8089 (credentials: build/pro-sandbox/credentials; then see scripts/pro-sandbox.sh for install-free, config-dev, install-pro, test-build)
	@bash ./scripts/pro-sandbox.sh up

pro-sandbox-down: ## Tear the Freemius sandbox WordPress down and verify nothing is left (keeps build/pro-sandbox/evidence/)
	@bash ./scripts/pro-sandbox.sh down

up-all: ## Start both free and premium sites
	$(MAKE) up SITE=free
	$(MAKE) up SITE=premium

down-all: ## Stop both free and premium sites
	$(MAKE) down SITE=free
	$(MAKE) down SITE=premium

worktree: ## Create a lightweight worktree (usage: make worktree <id>)
	@bash ./scripts/worktrees/create.sh $(filter-out $@,$(MAKECMDGOALS))

worktree-docker: ## Create a worktree with WP site (usage: make worktree-docker <id> [from=premium|free])
	@bash ./scripts/worktrees/create-docker.sh $(filter-out $@,$(MAKECMDGOALS)) $(if $(from),--from $(from))

worktree-merge: ## Rebase worktree branch onto current main and fast-forward (usage: make worktree-merge <id>)
	@bash ./scripts/worktrees/merge.sh $(filter-out $@,$(MAKECMDGOALS))

worktree-cleanup: ## Remove worktree + branch + Docker resources (usage: make worktree-cleanup <id>)
	@bash ./scripts/worktrees/cleanup.sh $(filter-out $@,$(MAKECMDGOALS))

%:
	@:
