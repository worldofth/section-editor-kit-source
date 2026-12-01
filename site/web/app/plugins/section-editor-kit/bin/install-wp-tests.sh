#!/usr/bin/env bash

if [ $# -lt 3 ]; then
    echo "usage: $0 <db-name> <db-user> <db-pass> [db-host] [wp-version]"
    exit 1
fi

DB_NAME=$1
DB_USER=$2
DB_PASS=$3
DB_HOST=${4-localhost}
WP_VERSION=${5-latest}

WP_TESTS_DIR=${WP_TESTS_DIR-/tmp/wordpress-tests-lib}
WP_CORE_DIR=${WP_CORE_DIR-/tmp/wordpress}

# Bedrock puts WordPress core at web/wp/
WP_ABSPATH="/var/www/html/web/wp/"

download() {
    if [ "$(which curl)" ]; then
        # -f (fail on HTTP >=400) is load-bearing: without it, curl exits 0 on
        # a 404 and writes the error page body to the archive file, which the
        # caller's `[ -s "$ARCHIVE_FILE" ]` non-empty check treats as success
        # -- the trunk fallback below never fires. Discovered when
        # api.wordpress.org's version-check returned a bare "7.1" but
        # wordpress-develop's GitHub tag is "7.1.0"; the bare-tag archive URL
        # 404s and the exact-tag download silently "succeeded" with a 14-byte
        # error page.
        curl -sfL "$1" > "$2";
    elif [ "$(which wget)" ]; then
        wget -nv -O "$2" "$1"
    fi
}

if [ "$WP_VERSION" == "latest" ]; then
    local_infile=$(curl -s "https://api.wordpress.org/core/version-check/1.7/" | grep -o '"current":"[^"]*"' | head -1 | sed 's/"current":"//;s/"//')
    if [ -z "$local_infile" ]; then
        echo "Could not determine latest WP version, using 6.7"
        local_infile="6.7"
    fi
    WP_VERSION=$local_infile
fi

WP_TESTS_TAG="tags/$WP_VERSION"

set -ex

install_test_suite() {
    # Set up testing suite
    mkdir -p "$WP_TESTS_DIR"

    # Download test suite files using GitHub archive (svn not available)
    local TMPDIR="${TMPDIR-/tmp}"
    local ARCHIVE_URL="https://github.com/WordPress/wordpress-develop/archive/refs/tags/$WP_VERSION.tar.gz"
    local ARCHIVE_FILE="$TMPDIR/wp-develop-$WP_VERSION.tar.gz"

    # Try the exact version tag first, fall back to trunk
    if ! download "$ARCHIVE_URL" "$ARCHIVE_FILE" || [ ! -s "$ARCHIVE_FILE" ]; then
        echo "Could not download tag $WP_VERSION, trying trunk..."
        ARCHIVE_URL="https://github.com/WordPress/wordpress-develop/archive/refs/heads/trunk.tar.gz"
        download "$ARCHIVE_URL" "$ARCHIVE_FILE"
    fi

    # Extract only the tests/phpunit directory
    cd "$TMPDIR"
    tar xzf "$ARCHIVE_FILE"

    # Find the extracted directory (name varies based on tag vs trunk)
    local EXTRACTED_DIR
    EXTRACTED_DIR=$(ls -d wordpress-develop-* 2>/dev/null | head -1)
    if [ -z "$EXTRACTED_DIR" ]; then
        echo "Error: Could not find extracted wordpress-develop directory"
        exit 1
    fi

    # Copy test includes and data
    cp -r "$TMPDIR/$EXTRACTED_DIR/tests/phpunit/includes" "$WP_TESTS_DIR/includes"
    cp -r "$TMPDIR/$EXTRACTED_DIR/tests/phpunit/data" "$WP_TESTS_DIR/data"

    # Clean up
    rm -rf "$TMPDIR/$EXTRACTED_DIR" "$ARCHIVE_FILE"

    cd -

    # Create wp-tests-config.php
    if [ ! -f "$WP_TESTS_DIR/wp-tests-config.php" ]; then
        download "https://raw.githubusercontent.com/WordPress/wordpress-develop/trunk/wp-tests-config-sample.php" "$WP_TESTS_DIR/wp-tests-config.php"
        # Set ABSPATH to the Bedrock WordPress core location
        sed -i "s|dirname( __FILE__ ) . '/src/'|'$WP_ABSPATH'|" "$WP_TESTS_DIR/wp-tests-config.php"
        sed -i "s/youremptytestdbnamehere/$DB_NAME/" "$WP_TESTS_DIR/wp-tests-config.php"
        sed -i "s/yourusernamehere/$DB_USER/" "$WP_TESTS_DIR/wp-tests-config.php"
        sed -i "s/yourpasswordhere/$DB_PASS/" "$WP_TESTS_DIR/wp-tests-config.php"
        sed -i "s|localhost|$DB_HOST|" "$WP_TESTS_DIR/wp-tests-config.php"
    fi
}

install_db() {
    # Wait for MySQL to be ready
    local ATTEMPTS=0
    local MAX_ATTEMPTS=30
    while ! mysqladmin ping -h"$DB_HOST" -u"$DB_USER" -p"$DB_PASS" --skip-ssl --silent 2>/dev/null; do
        ATTEMPTS=$((ATTEMPTS + 1))
        if [ $ATTEMPTS -ge $MAX_ATTEMPTS ]; then
            echo "MySQL not ready after $MAX_ATTEMPTS attempts, continuing anyway..."
            break
        fi
        echo "Waiting for MySQL... ($ATTEMPTS/$MAX_ATTEMPTS)"
        sleep 2
    done

    # Create the test database if it doesn't exist
    mysql -h"$DB_HOST" -u"$DB_USER" -p"$DB_PASS" --skip-ssl -e "CREATE DATABASE IF NOT EXISTS \`$DB_NAME\`;" 2>/dev/null
}

install_test_suite
install_db
