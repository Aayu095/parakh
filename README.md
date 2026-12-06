# Parakh

An agent that hires other agents — and checks every paid delivery.

*Parakh* means testing whether something is genuine. That is the whole job of this agent.

## Who it is for

Aayushi Goel, a builder whose projects buy small services (data, search, inference) from agent marketplaces while she works. Every paid call is a small risk: the service can fail, return junk, or time out — and the usual fix, "just retry", quietly pays twice for the same job.

## The job

The agent hires services for her, one job at a time, from Celo's buy marketplace (usebuy.ai). It pays per job over x402 from her Altana smart agentic wallet on Celo mainnet, inside a session key she granted: a per-job cap, a daily spend cap, a contract allowlist, and a 24-hour expiry, all enforced onchain. She can revoke the session in one transaction whenever she wants (`npm run revoke`).

After **every** paid job, the agent does the parakh: did the promised answer actually arrive, in the shape that was promised?

- Delivered → recorded in the ledger.
- Failed or junk → **no second payment.** The agent alerts her at once and records the failure against that seller. A seller with two failures is not hired again.

## The numbers

Kept in `ledger.json`, one entry per hire: seller, job, amount, transaction hash, and the delivery verdict.

- Hires made: 0
- Delivery failures caught: 0
- USD₮ saved by not re-paying: 0

## How it is put together

- `src/client.js` — the Altana client on Celo. The attribution codes are set here, where the client is built, so every transaction the agent sends is tagged from the first one.
- `src/setup.js` — the owner's one-time setup: create the wallet, grant the capped session, open the x402 payment rail.
- `src/pay.js` — the paid call: the SDK's x402 fetch signs from the session and returns the paid content.
- `src/hire.js` — the hiring flow: cap check before payment, delivery check after it, and the no-retry rule.
- `src/verify.js` — the delivery check itself.
- `src/ledger.js` — the ledger and its totals.
- `src/revoke.js` — the owner's one-transaction brake.

The wallet's ERC-8004 agent identity is registered by the Altana SDK on the wallet's first onchain action.

## Run it

```
npm install
cp .env.example .env   # add the owner and agent keys
npm run setup          # once: wallet + session (fund the wallet after this)
npm start              # hires the jobs in jobs.example.json
```
