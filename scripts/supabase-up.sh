#!/usr/bin/env bash
# Moves Fair Call onto Supabase once ../fair-call-secrets.env has SUPABASE_URL, SUPABASE_ANON_KEY,
# SUPABASE_SERVICE_ROLE_KEY and SUPABASE_DB_URL (transaction pooler, port 6543). Never prints values.
set -euo pipefail
SEC=../fair-call-secrets.env
S=../.fc-secrets
get() { grep -E "^$1=" "$SEC" | head -1 | cut -d= -f2- | sed -e 's/^"//' -e 's/"$//'; }
for k in SUPABASE_URL SUPABASE_ANON_KEY SUPABASE_SERVICE_ROLE_KEY SUPABASE_DB_URL; do [ -n "$(get $k)" ] || { echo "missing $k"; exit 1; }; done
OLD=$(python3 -c "import json;print(json.load(open('$S/prod.json'))['DATABASE_URL'])")

echo "== 1. Schema on Supabase"
DATABASE_URL="$(get SUPABASE_DB_URL)" node scripts/migrate.mjs
echo "== 2. Copy rows from the old database"
FROM_URL="$OLD" DATABASE_URL="$(get SUPABASE_DB_URL)" node scripts/move-to-supabase.mjs
echo "== 3. Vercel production env"
setenv() { npx vercel env rm "$1" production --yes >/dev/null 2>&1 || true; printf '%s' "$2" | npx vercel env add "$1" production >/dev/null; echo "set $1"; }
setenv DATABASE_URL "$(get SUPABASE_DB_URL)"
setenv SUPABASE_URL "$(get SUPABASE_URL)"
setenv NEXT_PUBLIC_SUPABASE_URL "$(get SUPABASE_URL)"
setenv NEXT_PUBLIC_SUPABASE_ANON_KEY "$(get SUPABASE_ANON_KEY)"
setenv SUPABASE_SERVICE_ROLE_KEY "$(get SUPABASE_SERVICE_ROLE_KEY)"
echo "== 4. Local copy of the production env"
python3 - "$S/prod.json" <<PY
import json, sys
p = sys.argv[1]; d = json.load(open(p))
d['DATABASE_URL_OLD'] = d['DATABASE_URL']
d['DATABASE_URL'] = """$(get SUPABASE_DB_URL)"""
d['SUPABASE_URL'] = d['NEXT_PUBLIC_SUPABASE_URL'] = """$(get SUPABASE_URL)"""
d['NEXT_PUBLIC_SUPABASE_ANON_KEY'] = """$(get SUPABASE_ANON_KEY)"""
d['SUPABASE_SERVICE_ROLE_KEY'] = """$(get SUPABASE_SERVICE_ROLE_KEY)"""
json.dump(d, open(p, 'w'))
PY
echo "done. Redeploy: npx vercel deploy --prod --yes"
