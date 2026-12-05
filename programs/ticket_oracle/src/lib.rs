//! Ticket oracle (new work for the Solana Perps & Prediction Markets hackathon, Dec 2026).
//!
//! pm-AMM bet vaults have one `resolver` key and no oracle. This program owns a
//! resolver PDA and is the only thing that can resolve the vaults that name it.
//! It resolves in three lanes, each with its rule locked on chain before the
//! first stake:
//!
//! 1. Price: anyone may crank. Reads a Pyth `PriceUpdateV2` account owned by the
//!    Pyth receiver program, checks the feed id, full Wormhole verification and
//!    that the price was published inside `[end_ts, end_ts + max_delay_secs]`,
//!    then compares it to the locked strike.
//! 2. Official: the attester key resolves and writes the sha256 of the official
//!    evidence (Fed statement, BLS release, Epic or PGL result page) on chain.
//! 3. Combo: anyone may crank. Reads the two leg bet vaults; resolves YES only
//!    if both legs settled on the required sides, NO if both settled and either
//!    missed. If a leg voided, the combo is never resolved, so pm-AMM's own
//!    `void_bet_vault` refunds every stake after the grace period.
//!
//! If nothing resolves a vault in time, pm-AMM refunds everyone. This program
//! can never move user funds: it only signs `resolve_bet_vault`.
use anchor_lang::prelude::*;
use anchor_lang::solana_program::pubkey;
use pm_amm::program::PmAmm;
use pm_amm::state::{BetVault, Market, Side};

declare_id!("4hLmjUjqi3izKTsWrgh4zML5KdRcrWQRpnxNn8YXuBDS");

/// Pyth Solana receiver program (same id on devnet and mainnet).
pub const PYTH_RECEIVER: Pubkey = pubkey!("rec5EKMGg6MxZYaMdyBfgwp4d5rB9T1VQH5pJv5LtFJ");
/// `sha256("account:PriceUpdateV2")[..8]`, Anchor discriminator of the receiver's account.
pub const PRICE_UPDATE_V2_DISC: [u8; 8] = [34, 241, 35, 99, 157, 126, 244, 205];

pub const KIND_PRICE: u8 = 0;
pub const KIND_OFFICIAL: u8 = 1;
pub const KIND_COMBO: u8 = 2;

pub const YES: u8 = 1;
pub const NO: u8 = 2;

/// Longest allowed gap between market end and the price that settles it.
pub const MAX_PRICE_DELAY_SECS: i64 = 600;
pub const MIN_PRICE_DELAY_SECS: i64 = 10;

pub const CONFIG_SEED: &[u8] = b"config";
pub const RULE_SEED: &[u8] = b"rule";
pub const RESOLVER_SEED: &[u8] = b"resolver";

#[program]
pub mod ticket_oracle {
    use super::*;

    /// One-time setup. The signer becomes admin (lists rules) and names the attester.
    pub fn init_config(ctx: Context<InitConfig>, attester: Pubkey) -> Result<()> {
        let c = &mut ctx.accounts.config;
        c.admin = ctx.accounts.admin.key();
        c.attester = attester;
        c.bump = ctx.bumps.config;
        Ok(())
    }

    /// Admin rotates the attester key.
    pub fn set_attester(ctx: Context<AdminOnly>, attester: Pubkey) -> Result<()> {
        ctx.accounts.config.attester = attester;
        Ok(())
    }

    /// Locks a price rule on a bet vault that has no stakes yet.
    /// YES when the Pyth price is strictly above `strike` (if `above`) or strictly below it (if not).
    pub fn create_price_rule(
        ctx: Context<CreateRule>,
        rule_hash: [u8; 32],
        price_account: Pubkey,
        feed_id: [u8; 32],
        strike: i64,
        expo: i32,
        above: bool,
        max_delay_secs: i64,
    ) -> Result<()> {
        require!(
            (MIN_PRICE_DELAY_SECS..=MAX_PRICE_DELAY_SECS).contains(&max_delay_secs),
            TicketError::BadDelay
        );
        require!(strike > 0, TicketError::BadStrike);
        let vault = ctx.accounts.bet_vault.key();
        let r = &mut ctx.accounts.rule;
        base_rule(r, vault, rule_hash, KIND_PRICE, ctx.bumps.rule)?;
        r.price_account = price_account;
        r.feed_id = feed_id;
        r.strike = strike;
        r.expo = expo;
        r.above = above;
        r.max_delay_secs = max_delay_secs;
        emit!(RuleLocked { rule: r.key(), bet_vault: r.bet_vault, kind: KIND_PRICE, rule_hash });
        Ok(())
    }

    /// Locks an official-source rule. Only the attester can resolve it.
    pub fn create_official_rule(ctx: Context<CreateRule>, rule_hash: [u8; 32]) -> Result<()> {
        let vault = ctx.accounts.bet_vault.key();
        let r = &mut ctx.accounts.rule;
        base_rule(r, vault, rule_hash, KIND_OFFICIAL, ctx.bumps.rule)?;
        emit!(RuleLocked { rule: r.key(), bet_vault: r.bet_vault, kind: KIND_OFFICIAL, rule_hash });
        Ok(())
    }

    /// Locks a two-leg combo: YES only if leg A settles on `side_a` and leg B on `side_b`.
    pub fn create_combo_rule(
        ctx: Context<CreateComboRule>,
        rule_hash: [u8; 32],
        side_a: u8,
        side_b: u8,
    ) -> Result<()> {
        require!(side_a == YES || side_a == NO, TicketError::BadSide);
        require!(side_b == YES || side_b == NO, TicketError::BadSide);
        let a = ctx.accounts.leg_a.key();
        let b = ctx.accounts.leg_b.key();
        require_keys_neq!(a, b, TicketError::SameLeg);
        require_keys_neq!(a, ctx.accounts.bet_vault.key(), TicketError::SameLeg);
        require_keys_neq!(b, ctx.accounts.bet_vault.key(), TicketError::SameLeg);
        // The combo cannot end before its legs: it must still be open when both are known.
        let combo_end = ctx.accounts.bet_vault.market_end_ts;
        require!(
            combo_end >= ctx.accounts.leg_a.market_end_ts && combo_end >= ctx.accounts.leg_b.market_end_ts,
            TicketError::ComboEndsTooEarly
        );
        let vault = ctx.accounts.bet_vault.key();
        let r = &mut ctx.accounts.rule;
        base_rule(r, vault, rule_hash, KIND_COMBO, ctx.bumps.rule)?;
        r.leg_a = a;
        r.leg_b = b;
        r.side_a = side_a;
        r.side_b = side_b;
        emit!(RuleLocked { rule: r.key(), bet_vault: r.bet_vault, kind: KIND_COMBO, rule_hash });
        Ok(())
    }

    /// Permissionless: settles a price rule from a Pyth price update.
    pub fn resolve_price(ctx: Context<ResolvePrice>) -> Result<()> {
        let r = &ctx.accounts.rule;
        require!(r.kind == KIND_PRICE, TicketError::WrongKind);
        require_keys_eq!(ctx.accounts.price_update.key(), r.price_account, TicketError::WrongPriceAccount);
        let p = parse_price_update(&ctx.accounts.price_update)?;
        require!(p.full_verification, TicketError::NotFullyVerified);
        require!(p.feed_id == r.feed_id, TicketError::WrongFeed);
        require!(p.expo == r.expo, TicketError::ExpoMismatch);
        let end = ctx.accounts.market.end_ts;
        require!(p.publish_time >= end, TicketError::PriceTooEarly);
        let latest = end.checked_add(r.max_delay_secs).ok_or(TicketError::Overflow)?;
        require!(p.publish_time <= latest, TicketError::PriceTooLate);
        let side = price_outcome(p.price, r.strike, r.above);
        let (price, publish_time) = (p.price, p.publish_time);
        do_resolve(&ctx.accounts.resolver, &ctx.accounts.bet_vault, &ctx.accounts.market, &ctx.accounts.pm_amm_program, ctx.bumps.resolver, side)?;
        let r = &mut ctx.accounts.rule;
        r.observed_price = price;
        r.observed_time = publish_time;
        finish(r, side)
    }

    /// Attester settles an official-source rule and records the evidence hash.
    pub fn resolve_official(ctx: Context<ResolveOfficial>, winning_side: u8, evidence_hash: [u8; 32]) -> Result<()> {
        require!(ctx.accounts.rule.kind == KIND_OFFICIAL, TicketError::WrongKind);
        require!(winning_side == YES || winning_side == NO, TicketError::BadSide);
        require!(evidence_hash != [0u8; 32], TicketError::NoEvidence);
        do_resolve(&ctx.accounts.resolver, &ctx.accounts.bet_vault, &ctx.accounts.market, &ctx.accounts.pm_amm_program, ctx.bumps.resolver, winning_side)?;
        let r = &mut ctx.accounts.rule;
        r.evidence_hash = evidence_hash;
        r.observed_time = Clock::get()?.unix_timestamp;
        finish(r, winning_side)
    }

    /// Permissionless: settles a combo once both legs are settled (not voided).
    pub fn resolve_combo(ctx: Context<ResolveCombo>) -> Result<()> {
        let r = &ctx.accounts.rule;
        require!(r.kind == KIND_COMBO, TicketError::WrongKind);
        let side = combo_outcome(
            leg_state(&ctx.accounts.leg_a),
            leg_state(&ctx.accounts.leg_b),
            r.side_a,
            r.side_b,
        )?;
        do_resolve(&ctx.accounts.resolver, &ctx.accounts.bet_vault, &ctx.accounts.market, &ctx.accounts.pm_amm_program, ctx.bumps.resolver, side)?;
        finish(&mut ctx.accounts.rule, side)
    }
}

fn base_rule(r: &mut Rule, bet_vault: Pubkey, rule_hash: [u8; 32], kind: u8, bump: u8) -> Result<()> {
    r.bet_vault = bet_vault;
    r.kind = kind;
    r.rule_hash = rule_hash;
    r.created_at = Clock::get()?.unix_timestamp;
    r.bump = bump;
    Ok(())
}

fn finish(r: &mut Box<Account<Rule>>, side: u8) -> Result<()> {
    r.resolved = true;
    r.outcome = side;
    r.resolved_at = Clock::get()?.unix_timestamp;
    emit!(RuleResolved { rule: r.key(), bet_vault: r.bet_vault, outcome: side, evidence_hash: r.evidence_hash, observed_price: r.observed_price, observed_time: r.observed_time });
    Ok(())
}

fn do_resolve<'info>(
    resolver: &UncheckedAccount<'info>,
    bet_vault: &Box<Account<'info, BetVault>>,
    market: &Box<Account<'info, Market>>,
    program: &Program<'info, PmAmm>,
    bump: u8,
    side: u8,
) -> Result<()> {
    let seeds: &[&[u8]] = &[RESOLVER_SEED, &[bump]];
    let signer = &[seeds];
    let cpi = CpiContext::new_with_signer(
        program.key(),
        pm_amm::cpi::accounts::ResolveBetVault {
            resolver: resolver.to_account_info(),
            bet_vault: bet_vault.to_account_info(),
            market: market.to_account_info(),
        },
        signer,
    );
    pm_amm::cpi::resolve_bet_vault(cpi, if side == YES { Side::Yes } else { Side::No })
}

/// Price lane outcome. Ties are NO: "above" and "below" are strict.
pub fn price_outcome(price: i64, strike: i64, above: bool) -> u8 {
    let hit = if above { price > strike } else { price < strike };
    if hit { YES } else { NO }
}

#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum LegState {
    Open,
    Voided,
    Settled(u8),
}

pub fn leg_state(v: &BetVault) -> LegState {
    if v.voided {
        LegState::Voided
    } else if v.settled {
        LegState::Settled(v.winning_side)
    } else {
        LegState::Open
    }
}

/// Combo lane outcome. Both legs must be final and neither voided.
pub fn combo_outcome(a: LegState, b: LegState, side_a: u8, side_b: u8) -> Result<u8> {
    match (a, b) {
        (LegState::Voided, _) | (_, LegState::Voided) => err!(TicketError::LegVoided),
        (LegState::Settled(wa), LegState::Settled(wb)) => {
            require!(wa == YES || wa == NO, TicketError::LegNotSettled);
            require!(wb == YES || wb == NO, TicketError::LegNotSettled);
            Ok(if wa == side_a && wb == side_b { YES } else { NO })
        }
        _ => err!(TicketError::LegNotSettled),
    }
}

pub struct ParsedPrice {
    pub full_verification: bool,
    pub feed_id: [u8; 32],
    pub price: i64,
    pub expo: i32,
    pub publish_time: i64,
}

/// Parses a Pyth receiver `PriceUpdateV2` account by hand (layout from
/// pyth_solana_receiver_sdk::price_update): disc 8, write_authority 32,
/// verification_level (borsh enum: 0 = Partial{u8}, 1 = Full), then
/// PriceFeedMessage { feed_id 32, price i64, conf u64, exponent i32,
/// publish_time i64, prev_publish_time i64, ema_price i64, ema_conf u64 }, posted_slot u64.
pub fn parse_price_update(acc: &AccountInfo) -> Result<ParsedPrice> {
    require_keys_eq!(*acc.owner, PYTH_RECEIVER, TicketError::NotPythAccount);
    let d = acc.try_borrow_data()?;
    parse_price_bytes(&d)
}

pub fn parse_price_bytes(d: &[u8]) -> Result<ParsedPrice> {
    require!(d.len() >= 8 + 32 + 1, TicketError::BadPriceAccount);
    require!(d[..8] == PRICE_UPDATE_V2_DISC, TicketError::BadPriceAccount);
    let mut o = 40usize;
    let (full, step) = match d[o] {
        0 => (false, 2usize),
        1 => (true, 1usize),
        _ => return err!(TicketError::BadPriceAccount),
    };
    o += step;
    require!(d.len() >= o + 32 + 8 + 8 + 4 + 8, TicketError::BadPriceAccount);
    let mut feed_id = [0u8; 32];
    feed_id.copy_from_slice(&d[o..o + 32]);
    o += 32;
    let price = i64::from_le_bytes(d[o..o + 8].try_into().unwrap());
    o += 8 + 8; // price, conf
    let expo = i32::from_le_bytes(d[o..o + 4].try_into().unwrap());
    o += 4;
    let publish_time = i64::from_le_bytes(d[o..o + 8].try_into().unwrap());
    Ok(ParsedPrice { full_verification: full, feed_id, price, expo, publish_time })
}

#[account]
pub struct Config {
    pub admin: Pubkey,
    pub attester: Pubkey,
    pub bump: u8,
}
impl Config {
    pub const LEN: usize = 8 + 32 + 32 + 1;
}

#[account]
pub struct Rule {
    pub bet_vault: Pubkey,
    pub kind: u8,
    /// sha256 of the plain-English rule text shown on the ticket.
    pub rule_hash: [u8; 32],
    pub created_at: i64,
    // price lane
    pub price_account: Pubkey,
    pub feed_id: [u8; 32],
    pub strike: i64,
    pub expo: i32,
    pub above: bool,
    pub max_delay_secs: i64,
    // combo lane
    pub leg_a: Pubkey,
    pub leg_b: Pubkey,
    pub side_a: u8,
    pub side_b: u8,
    // result
    pub resolved: bool,
    pub outcome: u8,
    pub evidence_hash: [u8; 32],
    pub observed_price: i64,
    pub observed_time: i64,
    pub resolved_at: i64,
    pub bump: u8,
}
impl Rule {
    pub const LEN: usize = 8 + 32 + 1 + 32 + 8 + 32 + 32 + 8 + 4 + 1 + 8 + 32 + 32 + 1 + 1 + 1 + 1 + 32 + 8 + 8 + 8 + 1;
}

#[derive(Accounts)]
pub struct InitConfig<'info> {
    #[account(mut)]
    pub admin: Signer<'info>,
    #[account(init, payer = admin, space = Config::LEN, seeds = [CONFIG_SEED], bump)]
    pub config: Box<Account<'info, Config>>,
    pub system_program: Program<'info, System>,
}

#[derive(Accounts)]
pub struct AdminOnly<'info> {
    pub admin: Signer<'info>,
    #[account(mut, seeds = [CONFIG_SEED], bump = config.bump, has_one = admin @ TicketError::Unauthorized)]
    pub config: Box<Account<'info, Config>>,
}

#[derive(Accounts)]
pub struct CreateRule<'info> {
    #[account(mut)]
    pub admin: Signer<'info>,
    #[account(seeds = [CONFIG_SEED], bump = config.bump, has_one = admin @ TicketError::Unauthorized)]
    pub config: Box<Account<'info, Config>>,
    /// The vault must name our resolver PDA and hold no stakes yet, so the rule is locked before money comes in.
    #[account(
        constraint = bet_vault.resolver == resolver.key() @ TicketError::VaultNotOurs,
        constraint = bet_vault.commit_count == 0 && !bet_vault.launched @ TicketError::VaultHasStakes,
    )]
    pub bet_vault: Box<Account<'info, BetVault>>,
    /// CHECK: PDA only, checked by seeds.
    #[account(seeds = [RESOLVER_SEED], bump)]
    pub resolver: UncheckedAccount<'info>,
    #[account(init, payer = admin, space = Rule::LEN, seeds = [RULE_SEED, bet_vault.key().as_ref()], bump)]
    pub rule: Box<Account<'info, Rule>>,
    pub system_program: Program<'info, System>,
}

#[derive(Accounts)]
pub struct CreateComboRule<'info> {
    #[account(mut)]
    pub admin: Signer<'info>,
    #[account(seeds = [CONFIG_SEED], bump = config.bump, has_one = admin @ TicketError::Unauthorized)]
    pub config: Box<Account<'info, Config>>,
    #[account(
        constraint = bet_vault.resolver == resolver.key() @ TicketError::VaultNotOurs,
        constraint = bet_vault.commit_count == 0 && !bet_vault.launched @ TicketError::VaultHasStakes,
    )]
    pub bet_vault: Box<Account<'info, BetVault>>,
    /// Legs must also be ticket vaults resolved by this program.
    #[account(constraint = leg_a.resolver == resolver.key() @ TicketError::VaultNotOurs)]
    pub leg_a: Box<Account<'info, BetVault>>,
    #[account(constraint = leg_b.resolver == resolver.key() @ TicketError::VaultNotOurs)]
    pub leg_b: Box<Account<'info, BetVault>>,
    /// CHECK: PDA only, checked by seeds.
    #[account(seeds = [RESOLVER_SEED], bump)]
    pub resolver: UncheckedAccount<'info>,
    #[account(init, payer = admin, space = Rule::LEN, seeds = [RULE_SEED, bet_vault.key().as_ref()], bump)]
    pub rule: Box<Account<'info, Rule>>,
    pub system_program: Program<'info, System>,
}

#[derive(Accounts)]
pub struct ResolvePrice<'info> {
    #[account(mut, seeds = [RULE_SEED, bet_vault.key().as_ref()], bump = rule.bump, constraint = !rule.resolved @ TicketError::AlreadyResolved)]
    pub rule: Box<Account<'info, Rule>>,
    pub bet_vault: Box<Account<'info, BetVault>>,
    #[account(mut, constraint = market.key() == bet_vault.market @ TicketError::WrongMarket)]
    pub market: Box<Account<'info, Market>>,
    /// CHECK: owner, discriminator, feed id, verification and time are checked in the handler.
    pub price_update: UncheckedAccount<'info>,
    /// CHECK: PDA only, checked by seeds; signs the CPI.
    #[account(seeds = [RESOLVER_SEED], bump)]
    pub resolver: UncheckedAccount<'info>,
    pub pm_amm_program: Program<'info, PmAmm>,
}

#[derive(Accounts)]
pub struct ResolveOfficial<'info> {
    pub attester: Signer<'info>,
    #[account(seeds = [CONFIG_SEED], bump = config.bump, has_one = attester @ TicketError::Unauthorized)]
    pub config: Box<Account<'info, Config>>,
    #[account(mut, seeds = [RULE_SEED, bet_vault.key().as_ref()], bump = rule.bump, constraint = !rule.resolved @ TicketError::AlreadyResolved)]
    pub rule: Box<Account<'info, Rule>>,
    pub bet_vault: Box<Account<'info, BetVault>>,
    #[account(mut, constraint = market.key() == bet_vault.market @ TicketError::WrongMarket)]
    pub market: Box<Account<'info, Market>>,
    /// CHECK: PDA only, checked by seeds; signs the CPI.
    #[account(seeds = [RESOLVER_SEED], bump)]
    pub resolver: UncheckedAccount<'info>,
    pub pm_amm_program: Program<'info, PmAmm>,
}

#[derive(Accounts)]
pub struct ResolveCombo<'info> {
    #[account(mut, seeds = [RULE_SEED, bet_vault.key().as_ref()], bump = rule.bump, constraint = !rule.resolved @ TicketError::AlreadyResolved)]
    pub rule: Box<Account<'info, Rule>>,
    pub bet_vault: Box<Account<'info, BetVault>>,
    #[account(mut, constraint = market.key() == bet_vault.market @ TicketError::WrongMarket)]
    pub market: Box<Account<'info, Market>>,
    #[account(address = rule.leg_a @ TicketError::WrongLeg)]
    pub leg_a: Box<Account<'info, BetVault>>,
    #[account(address = rule.leg_b @ TicketError::WrongLeg)]
    pub leg_b: Box<Account<'info, BetVault>>,
    /// CHECK: PDA only, checked by seeds; signs the CPI.
    #[account(seeds = [RESOLVER_SEED], bump)]
    pub resolver: UncheckedAccount<'info>,
    pub pm_amm_program: Program<'info, PmAmm>,
}

#[event]
pub struct RuleLocked {
    pub rule: Pubkey,
    pub bet_vault: Pubkey,
    pub kind: u8,
    pub rule_hash: [u8; 32],
}

#[event]
pub struct RuleResolved {
    pub rule: Pubkey,
    pub bet_vault: Pubkey,
    pub outcome: u8,
    pub evidence_hash: [u8; 32],
    pub observed_price: i64,
    pub observed_time: i64,
}

#[error_code]
pub enum TicketError {
    #[msg("Only the admin or attester can do this")]
    Unauthorized,
    #[msg("This bet vault does not name the Ticket resolver")]
    VaultNotOurs,
    #[msg("Rules must be locked before the first stake")]
    VaultHasStakes,
    #[msg("Side must be 1 (yes) or 2 (no)")]
    BadSide,
    #[msg("A combo needs two different legs")]
    SameLeg,
    #[msg("A combo must end at or after both legs")]
    ComboEndsTooEarly,
    #[msg("Price delay must be between 10 and 600 seconds")]
    BadDelay,
    #[msg("Strike must be positive")]
    BadStrike,
    #[msg("Wrong rule kind for this instruction")]
    WrongKind,
    #[msg("Rule already resolved")]
    AlreadyResolved,
    #[msg("Market does not belong to this vault")]
    WrongMarket,
    #[msg("Leg does not match the rule")]
    WrongLeg,
    #[msg("Not the price account locked in the rule")]
    WrongPriceAccount,
    #[msg("Account is not owned by the Pyth receiver")]
    NotPythAccount,
    #[msg("Not a Pyth PriceUpdateV2 account")]
    BadPriceAccount,
    #[msg("Price update is not fully verified")]
    NotFullyVerified,
    #[msg("Price feed id does not match the rule")]
    WrongFeed,
    #[msg("Price exponent does not match the rule")]
    ExpoMismatch,
    #[msg("Price was published before the market ended")]
    PriceTooEarly,
    #[msg("Price was published too long after the market ended; the vault will refund")]
    PriceTooLate,
    #[msg("Evidence hash is required")]
    NoEvidence,
    #[msg("A leg was voided, so the combo refunds")]
    LegVoided,
    #[msg("Both legs must be settled first")]
    LegNotSettled,
    #[msg("Arithmetic overflow")]
    Overflow,
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn disc_matches_sha256() {
        use sha2::{Digest, Sha256};
        let h = Sha256::digest(b"account:PriceUpdateV2");
        assert_eq!(&h[..8], &PRICE_UPDATE_V2_DISC);
    }

    #[test]
    fn price_outcome_is_strict() {
        assert_eq!(price_outcome(101, 100, true), YES);
        assert_eq!(price_outcome(100, 100, true), NO);
        assert_eq!(price_outcome(99, 100, true), NO);
        assert_eq!(price_outcome(99, 100, false), YES);
        assert_eq!(price_outcome(100, 100, false), NO);
        assert_eq!(price_outcome(i64::MAX, i64::MAX - 1, true), YES);
    }

    #[test]
    fn combo_truth_table() {
        use LegState::*;
        assert_eq!(combo_outcome(Settled(YES), Settled(YES), YES, YES).unwrap(), YES);
        assert_eq!(combo_outcome(Settled(YES), Settled(NO), YES, YES).unwrap(), NO);
        assert_eq!(combo_outcome(Settled(NO), Settled(YES), YES, YES).unwrap(), NO);
        assert_eq!(combo_outcome(Settled(NO), Settled(NO), YES, YES).unwrap(), NO);
        assert_eq!(combo_outcome(Settled(NO), Settled(YES), NO, YES).unwrap(), YES);
        assert!(combo_outcome(Voided, Settled(YES), YES, YES).is_err());
        assert!(combo_outcome(Settled(YES), Voided, YES, YES).is_err());
        assert!(combo_outcome(Open, Settled(YES), YES, YES).is_err());
        assert!(combo_outcome(Settled(YES), Open, YES, YES).is_err());
        assert!(combo_outcome(Settled(0), Settled(YES), YES, YES).is_err());
    }

    fn sample(full: bool) -> Vec<u8> {
        let mut d = PRICE_UPDATE_V2_DISC.to_vec();
        d.extend([7u8; 32]);
        if full { d.push(1) } else { d.extend([0u8, 3]) }
        d.extend([9u8; 32]);
        d.extend(5_645_726_939i64.to_le_bytes());
        d.extend(2_024_257u64.to_le_bytes());
        d.extend((-8i32).to_le_bytes());
        d.extend(1_765_000_000i64.to_le_bytes());
        d.extend(1_764_999_999i64.to_le_bytes());
        d.extend([0u8; 8 + 8 + 8]);
        d
    }

    #[test]
    fn parses_full_and_partial() {
        let p = parse_price_bytes(&sample(true)).unwrap();
        assert!(p.full_verification);
        assert_eq!(p.feed_id, [9u8; 32]);
        assert_eq!(p.price, 5_645_726_939);
        assert_eq!(p.expo, -8);
        assert_eq!(p.publish_time, 1_765_000_000);
        let q = parse_price_bytes(&sample(false)).unwrap();
        assert!(!q.full_verification);
        assert_eq!(q.price, 5_645_726_939);
    }

    #[test]
    fn rejects_bad_bytes() {
        let mut s = sample(true);
        s[0] ^= 1;
        assert!(parse_price_bytes(&s).is_err());
        let mut s = sample(true);
        s[40] = 2;
        assert!(parse_price_bytes(&s).is_err());
        assert!(parse_price_bytes(&sample(true)[..60]).is_err());
        assert!(parse_price_bytes(&[]).is_err());
    }

    #[test]
    fn rule_len_fits() {
        // 8-byte disc + every field, borsh-packed
        assert_eq!(Rule::LEN, 8 + 32 + 1 + 32 + 8 + 32 + 32 + 8 + 4 + 1 + 8 + 32 + 32 + 1 + 1 + 1 + 1 + 32 + 8 + 8 + 8 + 1);
    }
}
