#!/usr/bin/env bash
# Moves Fair Call onto Supabase once ../fair-call-secrets.env has SUPABASE_URL, SUPABASE_ANON_KEY,
# SUPABASE_SERVICE_ROLE_KEY and SUPABASE_DB_URL (transaction pooler, port 6543). Never prints values.
set -euo pipefail
SEC=../fair-call-secrets.env
S=../.fc-secrets
get() { grep -E "^$1=" "$SEC" | head -1 | cut -d= -f2- | sed -e 's/^"//' -e 's/"$//'; }
for k in SUPABASE_URL SUPABASE_ANON_KEY SUPABASE_SERVICE_ROLE_KEY SUPABASE_DB_URL; do [ -n "$(get $k)" ] || { echo "missing $k"; exit 1; }; done
OLD=$(python3 -c "import json;print(json.load(open('$S/prod.json'))['DATABASE_URL'])")

# The box's network cannot speak the Postgres wire protocol to Supabase (TLS handshake through the egress
# proxy times out), so the schema is applied by the deployed server through /api/admin/migrate (step 5).
# The old database held no live data after the move to our own program, so nothing is copied.
echo "== 3. Vercel production env"
setenv() { printf "%s" "$2" | npx vercel env add "$1" --environment production ${3:+--type $3} --force --yes >/tmp/vercel-env.log 2>&1 || { tail -n 5 /tmp/vercel-env.log; return 1; }; echo "set $1"; }
setenv DATABASE_URL "$(get SUPABASE_DB_URL)"
setenv SUPABASE_URL "$(get SUPABASE_URL)"
setenv NEXT_PUBLIC_SUPABASE_URL "$(get SUPABASE_URL)"
setenv NEXT_PUBLIC_SUPABASE_ANON_KEY "$(get SUPABASE_ANON_KEY)" config  # public by design: every table has RLS on with no policies
setenv SUPABASE_SERVICE_ROLE_KEY "$(get SUPABASE_SERVICE_ROLE_KEY)"
setenv FC_ADMIN_TOKEN "$(cat $S/admin.token)"
setenv FAIRCALL_PROGRAM_ID "$(solana-keygen pubkey $S/program-keypair.json)"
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
echo "== 5. Deploy and apply the schema from the server"
npx vercel deploy --prod --yes >/tmp/vercel-deploy.log 2>&1 || { tail -n 20 /tmp/vercel-deploy.log; exit 1; }
SITE=https://faircall-app.vercel.app
curl -s -m 60 -X POST "$SITE/api/admin/migrate" -H "x-admin-token: $(cat $S/admin.token)"
echo
echo "done"
