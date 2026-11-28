#!/usr/bin/env bash
# One-shot devnet launch. Run from the repo root once the treasury has devnet SOL.
# Secrets are read from ../.fc-secrets and are never printed.
set -euo pipefail
S=../.fc-secrets
T=$S/treasury.json
TREASURY=$(solana-keygen pubkey $T)
REFEREE=$(solana-keygen pubkey $S/referee.json)
MINT=$(solana-keygen pubkey $S/mint.json)
PROGRAM=$(solana-keygen pubkey $S/program-keypair.json)
U="-u ${CLUSTER:-devnet}"
echo "treasury balance: $(solana balance $TREASURY $U)"

step() { echo; echo "== $*"; }

step "1. Build and deploy the Fair Call program ($PROGRAM)"
if solana program show $PROGRAM $U >/dev/null 2>&1; then echo "already deployed"; else
  (cd program && cargo build-sbf >/dev/null)
  solana program deploy program/target/deploy/fair_call.so --program-id $S/program-keypair.json \
    --keypair $T --upgrade-authority $T $U --with-compute-unit-price 1000 --max-sign-attempts 30
fi

step "2. Practice dollar mint ($MINT)"
if solana account $MINT $U >/dev/null 2>&1; then echo "mint exists"; else
  spl-token create-token $S/mint.json --decimals 6 --mint-authority $TREASURY --fee-payer $T $U
fi

step "3. Referee gets a little SOL for safety"
RB=$(solana balance $REFEREE $U | cut -d' ' -f1)
python3 -c "import sys; sys.exit(0 if float('$RB') < 0.2 else 1)" && solana transfer $REFEREE 0.3 --from $T --fee-payer $T --allow-unfunded-recipient $U >/dev/null && echo "sent 0.3" || echo "referee has $RB"

step "4. Done on chain. Program: https://explorer.solana.com/address/$PROGRAM?cluster=${CLUSTER:-devnet}"
echo "Next: scripts/devnet-seed.sh"
