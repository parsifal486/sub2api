#!/bin/sh
# Called by docker-entrypoint.sh as the unprivileged sub2api user.
set -eu
export SERVER_PORT="${PORT:-${SERVER_PORT:-8080}}"

# Fail closed rather than publishing an installation wizard or printing
# auto-generated admin credentials when the service is first connected.
: "${JWT_SECRET:?Set a persistent JWT_SECRET in Railway Variables}"
: "${TOTP_ENCRYPTION_KEY:?Set a persistent TOTP_ENCRYPTION_KEY in Railway Variables}"
if [ ! -f "$DATA_DIR/config.yaml" ] && [ ! -f "$DATA_DIR/.installed" ]; then
    : "${ADMIN_EMAIL:?Set ADMIN_EMAIL for the first deployment}"
    : "${ADMIN_PASSWORD:?Set ADMIN_PASSWORD for the first deployment}"
    export AUTO_SETUP=true
fi

exec /app/sub2api
