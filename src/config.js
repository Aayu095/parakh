// One place for the numbers that bound the agent.

export const ATTRIBUTION_CODES = ["parakh", "celo_bf41bb6e4f54"];

export const USDT_CELO = "0x48065fbBE25f71C9282ddf5e1cD6D6A887483D5e";

// The session the owner grants on Altana: a small cap and a short expiry.
// Faucet funding for the whole run is 0.10 USDT, so the caps sit inside it.
export const PER_JOB_CAP_USDT = 0.02;
export const DAILY_CAP_USDT = 0.1;
export const SESSION_EXPIRY_HOURS = 24;

export const AGENT_IDENTITY = {
  name: "Parakh",
  description:
    "Hires other agents for small jobs, pays per job from a capped Altana wallet on Celo, and verifies every paid delivery before it pays again.",
  endpoint: "https://github.com/Aayu095/parakh",
};
