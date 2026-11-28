//! Fair Call on-chain program.
//!
//! One market = one yes/no question with its rules fingerprint locked at creation.
//! Bets go into a vault owned by the market. After the deadline the referee key
//! writes the verdict on chain: the outcome, how many of the three AI referees
//! agreed, and hashes of the evidence pages and of every referee's full answer,
//! so anyone can check the AI output that settled the money. If the referees
//! cannot agree, the market is marked refunded and everyone gets back what they put in.
use anchor_lang::prelude::*;
use anchor_spl::token::{self, Mint, Token, TokenAccount, Transfer};

declare_id!("9GC4UZ3gxBzpnMhcKbrPZGpWJM2okibeNHA4SFi1pPPo");

pub const OPEN: u8 = 0;
pub const YES: u8 = 1;
pub const NO: u8 = 2;
pub const REFUND: u8 = 3;
/// Longest a market can stay open: one year.
pub const MAX_DURATION: i64 = 366 * 24 * 60 * 60;

#[program]
pub mod fair_call {
    use super::*;

    /// Opens a market and locks its rules fingerprint. The signer becomes the referee for it.
    pub fn create_market(ctx: Context<CreateMarket>, id: u64, rule_hash: [u8; 32], deadline: i64) -> Result<()> {
        let now = Clock::get()?.unix_timestamp;
        require!(deadline > now, FcError::DeadlinePassed);
        require!(deadline <= now + MAX_DURATION, FcError::TooFar);
        let m = &mut ctx.accounts.market;
        m.id = id;
        m.authority = ctx.accounts.authority.key();
        m.mint = ctx.accounts.mint.key();
        m.vault = ctx.accounts.vault.key();
        m.rule_hash = rule_hash;
        m.deadline = deadline;
        m.created_at = Clock::get()?.unix_timestamp;
        m.status = OPEN;
        m.bump = ctx.bumps.market;
        emit!(MarketOpened { market: m.key(), id, rule_hash, deadline });
        Ok(())
    }

    /// Puts `amount` of the market token on Yes (side 1) or No (side 2). Only before the deadline.
    pub fn bet(ctx: Context<Bet>, side: u8, amount: u64) -> Result<()> {
        let m = &mut ctx.accounts.market;
        require!(m.status == OPEN, FcError::NotOpen);
        require!(Clock::get()?.unix_timestamp < m.deadline, FcError::DeadlinePassed);
        require!(amount > 0, FcError::ZeroAmount);
        require!(side == YES || side == NO, FcError::BadSide);
        token::transfer(
            CpiContext::new(ctx.accounts.token_program.key(), Transfer {
                from: ctx.accounts.owner_token.to_account_info(),
                to: ctx.accounts.vault.to_account_info(),
                authority: ctx.accounts.owner.to_account_info(),
            }),
            amount,
        )?;
        let p = &mut ctx.accounts.position;
        if p.owner == Pubkey::default() {
            p.market = m.key();
            p.owner = ctx.accounts.owner.key();
            p.bump = ctx.bumps.position;
        }
        if side == YES {
            p.yes = p.yes.checked_add(amount).ok_or(FcError::Overflow)?;
            m.yes_pool = m.yes_pool.checked_add(amount).ok_or(FcError::Overflow)?;
        } else {
            p.no = p.no.checked_add(amount).ok_or(FcError::Overflow)?;
            m.no_pool = m.no_pool.checked_add(amount).ok_or(FcError::Overflow)?;
        }
        emit!(BetPlaced { market: m.key(), owner: p.owner, side, amount, yes_pool: m.yes_pool, no_pool: m.no_pool });
        Ok(())
    }

    /// The referee writes the verdict on chain after the deadline. Outcome 1 Yes, 2 No, 3 refund.
    /// `evidence_hash` covers every source page read; `votes_hash` covers the three referees' full answers.
    pub fn settle(ctx: Context<Settle>, outcome: u8, agree: u8, evidence_hash: [u8; 32], votes_hash: [u8; 32]) -> Result<()> {
        let m = &mut ctx.accounts.market;
        require!(m.status == OPEN, FcError::NotOpen);
        require!(Clock::get()?.unix_timestamp >= m.deadline, FcError::TooEarly);
        require!(outcome == YES || outcome == NO || outcome == REFUND, FcError::BadSide);
        require!(agree <= 3, FcError::BadSide);
        let winners = if outcome == YES { m.yes_pool } else if outcome == NO { m.no_pool } else { 0 };
        // Nobody on the winning side means nobody can be paid fairly: refund everyone.
        m.status = if outcome != REFUND && winners == 0 { REFUND } else { outcome };
        m.agree = agree;
        m.evidence_hash = evidence_hash;
        m.votes_hash = votes_hash;
        m.settled_at = Clock::get()?.unix_timestamp;
        emit!(Verdict { market: m.key(), outcome: m.status, agree, evidence_hash, votes_hash });
        Ok(())
    }

    /// Pays a position after the verdict: winners share the whole pot in proportion to their stake,
    /// or everyone gets back exactly what they put in when the market was refunded.
    pub fn claim(ctx: Context<Claim>) -> Result<()> {
        let m = &ctx.accounts.market;
        let p = &mut ctx.accounts.position;
        require!(m.status != OPEN, FcError::NotSettled);
        require!(!p.claimed, FcError::AlreadyClaimed);
        let total = (m.yes_pool as u128) + (m.no_pool as u128);
        let payout: u128 = match m.status {
            REFUND => (p.yes as u128) + (p.no as u128),
            YES => (p.yes as u128) * total / (m.yes_pool as u128),
            _ => (p.no as u128) * total / (m.no_pool as u128),
        };
        let payout = u64::try_from(payout).map_err(|_| FcError::Overflow)?;
        require!(payout > 0, FcError::NothingToClaim);
        p.claimed = true;
        let id = m.id.to_le_bytes();
        let seeds: &[&[u8]] = &[b"market", id.as_ref(), &[m.bump]];
        token::transfer(
            CpiContext::new_with_signer(ctx.accounts.token_program.key(), Transfer {
                from: ctx.accounts.vault.to_account_info(),
                to: ctx.accounts.owner_token.to_account_info(),
                authority: ctx.accounts.market.to_account_info(),
            }, &[seeds]),
            payout,
        )?;
        emit!(Claimed { market: ctx.accounts.market.key(), owner: p.owner, amount: payout });
        Ok(())
    }
}

#[account]
#[derive(InitSpace)]
pub struct Market {
    pub id: u64,
    pub authority: Pubkey,
    pub mint: Pubkey,
    pub vault: Pubkey,
    pub rule_hash: [u8; 32],
    pub deadline: i64,
    pub created_at: i64,
    pub yes_pool: u64,
    pub no_pool: u64,
    pub status: u8,
    pub agree: u8,
    pub evidence_hash: [u8; 32],
    pub votes_hash: [u8; 32],
    pub settled_at: i64,
    pub bump: u8,
}

#[account]
#[derive(InitSpace)]
pub struct Position {
    pub market: Pubkey,
    pub owner: Pubkey,
    pub yes: u64,
    pub no: u64,
    pub claimed: bool,
    pub bump: u8,
}

#[derive(Accounts)]
#[instruction(id: u64)]
pub struct CreateMarket<'info> {
    pub authority: Signer<'info>,
    #[account(mut)]
    pub payer: Signer<'info>,
    pub mint: Account<'info, Mint>,
    #[account(init, payer = payer, space = 8 + Market::INIT_SPACE, seeds = [b"market", id.to_le_bytes().as_ref()], bump)]
    pub market: Account<'info, Market>,
    #[account(init, payer = payer, seeds = [b"vault", market.key().as_ref()], bump, token::mint = mint, token::authority = market)]
    pub vault: Account<'info, TokenAccount>,
    pub system_program: Program<'info, System>,
    pub token_program: Program<'info, Token>,
}

#[derive(Accounts)]
pub struct Bet<'info> {
    pub owner: Signer<'info>,
    #[account(mut)]
    pub payer: Signer<'info>,
    #[account(mut)]
    pub market: Account<'info, Market>,
    #[account(mut, address = market.vault)]
    pub vault: Account<'info, TokenAccount>,
    #[account(mut, token::mint = market.mint, token::authority = owner)]
    pub owner_token: Account<'info, TokenAccount>,
    #[account(init_if_needed, payer = payer, space = 8 + Position::INIT_SPACE, seeds = [b"pos", market.key().as_ref(), owner.key().as_ref()], bump)]
    pub position: Account<'info, Position>,
    pub system_program: Program<'info, System>,
    pub token_program: Program<'info, Token>,
}

#[derive(Accounts)]
pub struct Settle<'info> {
    pub authority: Signer<'info>,
    #[account(mut, has_one = authority)]
    pub market: Account<'info, Market>,
}

#[derive(Accounts)]
pub struct Claim<'info> {
    pub owner: Signer<'info>,
    pub market: Account<'info, Market>,
    #[account(mut, address = market.vault)]
    pub vault: Account<'info, TokenAccount>,
    #[account(mut, token::mint = market.mint, token::authority = owner)]
    pub owner_token: Account<'info, TokenAccount>,
    #[account(mut, seeds = [b"pos", market.key().as_ref(), owner.key().as_ref()], bump = position.bump, has_one = owner, has_one = market)]
    pub position: Account<'info, Position>,
    pub token_program: Program<'info, Token>,
}

#[event]
pub struct MarketOpened { pub market: Pubkey, pub id: u64, pub rule_hash: [u8; 32], pub deadline: i64 }
#[event]
pub struct BetPlaced { pub market: Pubkey, pub owner: Pubkey, pub side: u8, pub amount: u64, pub yes_pool: u64, pub no_pool: u64 }
#[event]
pub struct Verdict { pub market: Pubkey, pub outcome: u8, pub agree: u8, pub evidence_hash: [u8; 32], pub votes_hash: [u8; 32] }
#[event]
pub struct Claimed { pub market: Pubkey, pub owner: Pubkey, pub amount: u64 }

#[error_code]
pub enum FcError {
    #[msg("This market is closed to new bets.")] NotOpen,
    #[msg("The deadline has passed.")] DeadlinePassed,
    #[msg("The deadline has not passed yet.")] TooEarly,
    #[msg("Amount must be more than zero.")] ZeroAmount,
    #[msg("Side must be Yes or No.")] BadSide,
    #[msg("Number too large.")] Overflow,
    #[msg("This market has no verdict yet.")] NotSettled,
    #[msg("Already collected.")] AlreadyClaimed,
    #[msg("Nothing to collect.")] NothingToClaim,
    #[msg("The deadline is too far away.")] TooFar,
}
