import { readFileSync, writeFileSync, existsSync } from "node:fs";

const LEDGER_PATH = new URL("../ledger.json", import.meta.url).pathname;

// The ledger is the product: every hire, what it cost, and whether the
// paid-for work actually arrived. A failure is recorded against the seller,
// and the amount is counted as saved because the agent never pays twice
// for the same job.
export function loadLedger() {
  if (!existsSync(LEDGER_PATH)) return { entries: [] };
  return JSON.parse(readFileSync(LEDGER_PATH, "utf8"));
}

export function recordEntry(entry) {
  const ledger = loadLedger();
  ledger.entries.push({ at: new Date().toISOString(), ...entry });
  writeFileSync(LEDGER_PATH, JSON.stringify(ledger, null, 2));
  return ledger;
}

export function totals(ledger = loadLedger()) {
  const t = { hires: 0, delivered: 0, failuresCaught: 0, spentUsdt: 0, savedUsdt: 0 };
  for (const e of ledger.entries) {
    t.hires += 1;
    t.spentUsdt += e.amountUsdt || 0;
    if (e.verdict === "delivered") t.delivered += 1;
    if (e.verdict === "failed" || e.verdict === "junk") {
      t.failuresCaught += 1;
      // The saving is the second payment a blind retry would have made.
      t.savedUsdt += e.amountUsdt || 0;
    }
  }
  t.spentUsdt = Number(t.spentUsdt.toFixed(6));
  t.savedUsdt = Number(t.savedUsdt.toFixed(6));
  return t;
}

export function failuresBySeller(seller, ledger = loadLedger()) {
  return ledger.entries.filter(
    (e) => e.seller === seller && (e.verdict === "failed" || e.verdict === "junk"),
  ).length;
}
