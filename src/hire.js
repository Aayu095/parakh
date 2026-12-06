import { appendFileSync } from "node:fs";
import { PER_JOB_CAP_USDT, DAILY_CAP_USDT } from "./config.js";
import { loadLedger, recordEntry, totals, failuresBySeller } from "./ledger.js";
import { verifyDelivery } from "./verify.js";

const ALERTS_PATH = new URL("../alerts.log", import.meta.url).pathname;

function alertOwner(message) {
  const line = `${new Date().toISOString()} ${message}`;
  appendFileSync(ALERTS_PATH, line + "\n");
  console.error(`OWNER ALERT: ${message}`);
}

// Hire one service for one job, pay for it, and verify what comes back.
//
// payAndDeliver(job) performs the paid call from the Altana session wallet
// and resolves with { amountUsdt, txHash, delivery }.
//
// The rules that make this agent different:
//  1. The cap is checked before any money moves, not after.
//  2. A seller with two recorded failures is not hired again.
//  3. A failed or junk delivery is never retried blindly. A retry is a
//     second payment for the same job, so the agent stops, alerts the
//     owner, and records the failure against the seller instead.
export async function hireAndVerify(job, payAndDeliver) {
  if (job.priceUsdt > PER_JOB_CAP_USDT) {
    return { status: "refused", reason: `price ${job.priceUsdt} USDT is over the per-job cap of ${PER_JOB_CAP_USDT}` };
  }
  const before = totals(loadLedger());
  if (before.spentUsdt + job.priceUsdt > DAILY_CAP_USDT) {
    return { status: "refused", reason: `daily cap of ${DAILY_CAP_USDT} USDT would be exceeded` };
  }
  if (failuresBySeller(job.seller) >= 2) {
    return { status: "refused", reason: `${job.seller} already has 2 recorded delivery failures` };
  }

  const { amountUsdt, txHash, delivery } = await payAndDeliver(job);
  const { verdict, reason } = verifyDelivery(job, delivery);

  recordEntry({ seller: job.seller, job: job.title, amountUsdt, txHash: txHash || null, verdict, reason });

  if (verdict !== "delivered") {
    alertOwner(
      `${job.seller} did not deliver on "${job.title}" (${verdict}: ${reason}). ` +
        `Paid ${amountUsdt} USDT, tx ${txHash || "n/a"}. Not re-paying; the failure is on the seller's record.`,
    );
    return { status: "paid_not_delivered", verdict, reason, amountUsdt, txHash };
  }
  return { status: "delivered", verdict, reason, amountUsdt, txHash };
}
