// The parakh: the check that runs after every paid job.
// A payment is only the halfway point. What matters is whether the thing
// that was promised actually arrived, in the shape that was promised.

export function verifyDelivery(job, delivery) {
  if (!delivery || delivery.error) {
    return { verdict: "failed", reason: delivery?.error || "no response from the seller" };
  }
  const text = typeof delivery === "string" ? delivery : JSON.stringify(delivery);
  if (!text || text.trim().length === 0) {
    return { verdict: "failed", reason: "empty response" };
  }
  if (job.expectIncludes && !text.toLowerCase().includes(job.expectIncludes.toLowerCase())) {
    return {
      verdict: "junk",
      reason: `response did not contain what was promised ("${job.expectIncludes}")`,
    };
  }
  if (job.minLength && text.length < job.minLength) {
    return {
      verdict: "junk",
      reason: `response too short (${text.length} chars, expected at least ${job.minLength})`,
    };
  }
  return { verdict: "delivered", reason: "response matches what was promised" };
}
