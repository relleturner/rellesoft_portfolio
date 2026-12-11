#!/usr/bin/env bash
# Store a Cloudflare API token for this project, outside the repository, readable only by you.
#
#   scripts/store-cloudflare-token.sh                 # prompts (input hidden)
#   wl-paste | scripts/store-cloudflare-token.sh      # or pipe it from a clipboard/password manager
#
# Options:
#   --account-id ID   Cloudflare account ID (not secret; stored alongside for wrangler)
#   --no-verify       skip the API check (offline)
#   --force           overwrite an existing file without asking
#
# The token never appears in argv, shell history, or output. It is verified by sending it to
# Cloudflare's own verify endpoint over stdin (`curl -H @-`), then written atomically with
# mode 0600 into a 0700 directory. Output: $XDG_CONFIG_HOME/rellesoft-portfolio/cloudflare.env
set -euo pipefail
umask 077

config_dir="${XDG_CONFIG_HOME:-$HOME/.config}/rellesoft-portfolio"
target="$config_dir/cloudflare.env"
account_id=""
verify=1
force=0

while (($#)); do
	case "$1" in
	--account-id) account_id="${2:?--account-id needs a value}"; shift 2 ;;
	--no-verify) verify=0; shift ;;
	--force) force=1; shift ;;
	-h | --help) sed -n '2,15p' "$0"; exit 0 ;;
	*) echo "unknown option: $1" >&2; exit 2 ;;
	esac
done

die() { echo "error: $*" >&2; exit 1; }

# Refuse to write the secret anywhere git could pick it up.
mkdir -p "$config_dir"
chmod 700 "$config_dir"
if git -C "$config_dir" rev-parse --is-inside-work-tree >/dev/null 2>&1; then
	die "$config_dir is inside a git work tree; refusing to store a secret there"
fi

if [[ -e "$target" && $force -eq 0 ]]; then
	if [[ -t 0 ]]; then
		read -r -p "$target exists. Overwrite? [y/N] " answer
		[[ "$answer" == [yY] ]] || die "aborted; nothing changed"
	else
		die "$target exists; pass --force to overwrite"
	fi
fi

if [[ -t 0 ]]; then
	read -r -s -p "Cloudflare API token (hidden): " token
	echo
	if [[ -z "$account_id" ]]; then
		read -r -p "Cloudflare account ID (optional, Enter to skip): " account_id
	fi
else
	IFS= read -r token || true
fi

# Trim surrounding whitespace, then sanity-check the shape without echoing it.
token="${token#"${token%%[![:space:]]*}"}"
token="${token%"${token##*[![:space:]]}"}"
[[ -n "$token" ]] || die "no token provided"
[[ "$token" =~ ^[A-Za-z0-9_-]{20,}$ ]] || die "that does not look like a Cloudflare API token"
if [[ -n "$account_id" && ! "$account_id" =~ ^[0-9a-f]{32}$ ]]; then
	die "account ID should be 32 hex characters"
fi

if ((verify)); then
	if [[ -n "$account_id" ]]; then
		url="https://api.cloudflare.com/client/v4/accounts/$account_id/tokens/verify"
	else
		url="https://api.cloudflare.com/client/v4/user/tokens/verify"
	fi
	# printf is a shell builtin, so the token is never in a process's argv.
	response="$(printf 'Authorization: Bearer %s\n' "$token" |
		curl --silent --show-error --max-time 20 --header @- "$url")" ||
		die "could not reach Cloudflare (use --no-verify to store anyway)"
	if [[ "$response" == *'"success":true'* && "$response" == *'"status":"active"'* ]]; then
		echo "verified: token is active"
	elif [[ "$response" == *'"code":9109'* ]]; then
		die "token is IP-restricted and this machine's address is not allowed (Cloudflare 9109)"
	else
		codes="$(grep -oE '"code":[0-9]+' <<<"$response" | tr '\n' ' ')"
		die "Cloudflare rejected the token (${codes:-no error code}); nothing written"
	fi
fi

tmp="$(mktemp "$config_dir/.cloudflare.env.XXXXXX")"
trap 'rm -f "$tmp"' EXIT
{
	echo "# Written by scripts/store-cloudflare-token.sh on $(date -u +%Y-%m-%dT%H:%M:%SZ). Do not commit."
	printf 'CLOUDFLARE_API_TOKEN=%s\n' "$token"
	[[ -n "$account_id" ]] && printf 'CLOUDFLARE_ACCOUNT_ID=%s\n' "$account_id"
} >"$tmp"
chmod 600 "$tmp"
mv -f "$tmp" "$target"
trap - EXIT
unset token response

fingerprint="$(sha256sum "$target" | cut -c1-12)"
echo "stored: $target (mode 600, file sha256 ${fingerprint}…)"
echo "use:    scripts/with-cloudflare.sh pnpm exec wrangler whoami"
