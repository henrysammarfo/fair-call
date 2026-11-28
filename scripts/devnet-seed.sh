#!/usr/bin/env bash
# Seeds the production database through a private local server pointed at devnet.
# The dev login route only works on this local server (FC_DEV_LOGIN=1, not on Vercel).
set -euo pipefail
S=../.fc-secrets
ENVF=$(mktemp)
python3 - "$S/prod.json" "$ENVF" <<'PY'
import json, sys, shlex
d = json.load(open(sys.argv[1]))
with open(sys.argv[2], 'w') as f:
    for k, v in d.items(): f.write(f"export {k}={shlex.quote(str(v))}\n")
    f.write("export FC_DEV_LOGIN=1\nexport NEXT_PUBLIC_SITE_URL=http://localhost:3200\n")
PY
( set -a; . "$ENVF"; set +a; node scripts/migrate.mjs >&2; rm -f "$ENVF"; exec npx next dev -p 3200 ) > /tmp/fc-seed-server.log 2>&1 &
SRV=$!
trap 'kill $SRV 2>/dev/null || true' EXIT
for i in $(seq 1 60); do curl -sf localhost:3200/api/health >/dev/null && break; sleep 2; done
BASE=http://localhost:3200 node scripts/seed.mjs ${1:-all}
echo "Seeded. Short markets close in about 6 minutes; then run:"
echo "  BASE=http://localhost:3200 ... or press Ask the referee on the live site."
