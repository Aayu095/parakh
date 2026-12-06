import { readFileSync } from "node:fs";
import { hireAndVerify } from "./hire.js";
import { payAndDeliver } from "./pay.js";
import { totals } from "./ledger.js";

// Jobs come from a JSON file:
// [{ seller, title, url, priceUsdt, expectIncludes, minLength }]
// Each job is one paid call to a service on the buy marketplace (usebuy.ai),
// paid over x402 from the agent's Altana session wallet, then verified.
const file = process.argv[2] || "jobs.example.json";
const jobs = JSON.parse(readFileSync(new URL(`../${file}`, import.meta.url), "utf8"));

for (const job of jobs) {
  const result = await hireAndVerify(job, payAndDeliver);
  console.log(job.title, "->", result.status, result.reason || "");
}
console.log("\nLedger totals:", totals());
