#!/usr/bin/env bash
# Run a command with stored Cloudflare credentials in its environment only.
#   scripts/with-cloudflare.sh pnpm exec wrangler whoami        # narrow project token (default)
#   CF_PROFILE=setup scripts/with-cloudflare.sh <cmd>          # broad setup token: tunnels, zone settings
set -euo pipefail
dir="${XDG_CONFIG_HOME:-$HOME/.config}/rellesoft-portfolio"
case "${CF_PROFILE:-default}" in
default) file="$dir/cloudflare.env" ;;
setup) file="$dir/cloudflare-setup.env"; echo "with-cloudflare: using the broad SETUP token" >&2 ;;
*) echo "unknown CF_PROFILE: $CF_PROFILE (default|setup)" >&2; exit 2 ;;
esac
[[ -r "$file" ]] || { echo "no credentials at $file; run scripts/store-cloudflare-token.sh" >&2; exit 1; }
perms="$(stat -c '%a' "$file")"
[[ "$perms" == 600 ]] || { echo "refusing: $file is mode $perms, expected 600" >&2; exit 1; }
set -a
# shellcheck source=/dev/null
. "$file"
set +a
exec "$@"
