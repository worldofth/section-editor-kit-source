#!/usr/bin/env bash
set -euo pipefail

# Usage: db.sh <site> <subcommand> <args...>
#   site        'premium' or 'free' — selects the MySQL container
#   subcommands:
#     create <db-name>                Create a new database
#     drop   <db-name>                Drop an existing database (IF EXISTS)
#     clone  <source-db> <target-db>  Clone source into target
#
# MySQL credentials: MYSQL_USER / MYSQL_ROOT_PASSWORD env vars, or root/mysql8 defaults.

if [ $# -lt 3 ]; then
    echo "usage: $0 <site> <subcommand> <args...>"
    echo "  site: premium | free"
    echo "  subcommands: create <db-name>, drop <db-name>, clone <source-db> <target-db>"
    exit 1
fi

SITE="$1"
SUBCOMMAND="$2"
shift 2

if [ "$SITE" != "premium" ] && [ "$SITE" != "free" ]; then
    echo "[db] ERROR: site must be 'premium' or 'free', got '${SITE}'"
    exit 1
fi

MYSQL_CONTAINER="sek_${SITE}_mysql"

if [ -z "${MYSQL_USER:-}" ]; then
    echo "[db] WARNING: using default MYSQL_USER 'root' (env var not set)"
    MYSQL_USER="root"
fi

if [ -z "${MYSQL_ROOT_PASSWORD:-}" ]; then
    echo "[db] WARNING: using default MYSQL_ROOT_PASSWORD 'mysql8' (env var not set)"
    MYSQL_PASS="mysql8"
else
    MYSQL_PASS="${MYSQL_ROOT_PASSWORD}"
fi

validate_db_name() {
    if [[ ! "$1" =~ ^[a-zA-Z0-9_]+$ ]]; then
        echo "[db] ERROR: Invalid database name '$1' — only alphanumeric and underscores allowed"
        exit 1
    fi
}

case "$SUBCOMMAND" in
    create)
        DB_NAME="$1"
        validate_db_name "$DB_NAME"
        echo "[db] Creating database \`${DB_NAME}\` on ${MYSQL_CONTAINER}"
        docker exec "$MYSQL_CONTAINER" mysql -u"$MYSQL_USER" -p"$MYSQL_PASS" -e "CREATE DATABASE IF NOT EXISTS \`${DB_NAME}\`"
        echo "[db] Database \`${DB_NAME}\` created"
        ;;

    drop)
        DB_NAME="$1"
        validate_db_name "$DB_NAME"
        echo "[db] Dropping database \`${DB_NAME}\` on ${MYSQL_CONTAINER}"
        docker exec "$MYSQL_CONTAINER" mysql -u"$MYSQL_USER" -p"$MYSQL_PASS" -e "DROP DATABASE IF EXISTS \`${DB_NAME}\`"
        echo "[db] Database \`${DB_NAME}\` dropped"
        ;;

    clone)
        if [ $# -lt 2 ]; then
            echo "usage: $0 <site> clone <source-db> <target-db>"
            exit 1
        fi
        SOURCE_DB="$1"
        TARGET_DB="$2"
        validate_db_name "$SOURCE_DB"
        validate_db_name "$TARGET_DB"
        echo "[db] Cloning \`${SOURCE_DB}\` to \`${TARGET_DB}\` on ${MYSQL_CONTAINER}"
        docker exec "$MYSQL_CONTAINER" mysql -u"$MYSQL_USER" -p"$MYSQL_PASS" -e "CREATE DATABASE IF NOT EXISTS \`${TARGET_DB}\`"
        docker exec "$MYSQL_CONTAINER" mysqldump -u"$MYSQL_USER" -p"$MYSQL_PASS" "$SOURCE_DB" | docker exec -i "$MYSQL_CONTAINER" mysql -u"$MYSQL_USER" -p"$MYSQL_PASS" "$TARGET_DB"
        echo "[db] Clone complete: \`${SOURCE_DB}\` -> \`${TARGET_DB}\`"
        ;;

    *)
        echo "[db] ERROR: Unknown subcommand '${SUBCOMMAND}'"
        echo "usage: $0 <site> <subcommand> <args...>"
        echo "  subcommands: create <db-name>, drop <db-name>, clone <source-db> <target-db>"
        exit 1
        ;;
esac
