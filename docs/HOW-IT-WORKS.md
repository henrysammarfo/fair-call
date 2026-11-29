# How Fair Call works, in plain words

This walks through one market from start to finish. For the short version, read the [README](../README.md); for files, read [ARCHITECTURE.md](ARCHITECTURE.md).

## 1. Signing in

You press Sign in and choose Google or email. Pollar runs the login. Our server checks Pollar's answer with Pollar directly, then gives you a session. The first time, we make you a Fair Call account on Solana devnet and send it 2 USDC (Circle devnet) from our treasury, while the treasury holds enough. You never see seed words and never pay fees.

```mermaid
sequenceDiagram
    actor U as You
    participant PO as Pollar
    participant S as Fair Call server
    participant SO as Solana devnet
    U->>PO: Sign in with Google or email
    PO->>U: Access token
    U->>S: Send the token
    S->>PO: Verify the token
    S->>SO: First time only, make your account and send 2 USDC if the treasury has it
    S->>U: Session cookie
```

## 2. Asking a question

On Make you type or say a yes or no question. ElevenLabs turns speech into text. An AI on Groq answers live and drafts a rules card:

- **Yes means** what exactly must happen.
- **No means** what exactly counts as No.
- **If unclear** what happens (everyone is refunded).
- **Sources** the pages that decide it, only from a trusted list.
- **Deadline** when it is decided.

You can edit or cancel. You also pick the token: USDC (Circle devnet) or FCALL.

## 3. Locking the rules

When you press Approve and lock, our server makes a fingerprint of the rules and calls `create_market` on our Solana program. In the same transaction the program stores the fingerprint and the deadline, opens a vault for the market, and the treasury puts the same small stake on Yes and No (1 USDC or 10 FCALL) so the odds start at 50/50. Because this happens before any bet, nobody can change the rules once money is in.

## 4. Betting

Anyone signed in taps Yes or No. The smallest bet is 1. Each bet is a real devnet transaction that moves tokens into the vault. The odds are just each side's share of the pot. Betting closes 10 minutes before the deadline (short demo markets close in their last third), and the program itself refuses any bet after the deadline.

## 5. Deciding

After the deadline:

```mermaid
flowchart TB
    D["Deadline passes"] --> F["Firecrawl reads only the pages named in the rules"]
    F --> G["Each page is checked for hidden instructions<br/>flagged or unchecked pages are dropped"]
    G --> PR["Price questions also get the recorded price<br/>nearest the deadline"]
    PR --> R["Three different AI models vote on their own<br/>each must quote the page"]
    R --> Q{"Is each quote really on the page?"}
    Q -->|"keep only checked votes"| C{"Do 2 checked votes agree?"}
    C -->|"Yes"| W["Verdict: Yes or No"]
    C -->|"No"| X["Verdict: refund everyone"]
    W --> S["Program stores outcome, agree count,<br/>pages fingerprint, answers fingerprint"]
    X --> S
```

If no page can be read, there is no evidence and everyone is refunded. If the program already holds a verdict, a retry just copies it from the chain.

## 6. Getting paid

Winners press Collect. The program pays `stake × pot ÷ winning side` from the vault. On a refund, everyone gets their full stake back. Nobody can collect twice.

**Example:** Yes has 30 in it and No has 10, so the pot is 40. If Yes wins, someone who put 3 on Yes gets 3 × 40 ÷ 30 = 4.

## 7. Checking the proof

Every settled market shows the three votes and their quotes, marked Found on page only if the quote is on the saved copy. Listen reads the verdict aloud with ElevenLabs. Verdict saved in our program opens the market's account on Solana Explorer, and the Proof page lists every verdict with its receipts.

## The two tokens

- **USDC (Circle devnet):** Circle's official test USDC. You get 2 when you first sign in; more is free from faucet.circle.com (Add USDC on Me shows your address).
- **FCALL:** our own test token with an on chain name and logo. Get 100 on Me once every 24 hours per account and per wallet, with at most 5 claims an hour from one network, enforced on our server.

Neither has any cash value.
