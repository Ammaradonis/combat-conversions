// Custom assertion for audit golden set (PLAN.md §8.10).
// Validates that the returned JSON object includes expected issue categories.

module.exports = function audit(output, context) {
  let parsed;
  try {
    parsed = typeof output === "string" ? JSON.parse(output) : output;
  } catch {
    return { pass: false, score: 0, reason: "Output is not valid JSON." };
  }
  const expected = context?.vars?.expected_issues ?? [];
  const titles = (parsed?.top5Issues ?? [])
    .map((issue) => String(issue.title ?? "").toLowerCase())
    .join(" | ");
  const missing = expected.filter((category) => !titles.includes(category));
  if (missing.length > 0) {
    return {
      pass: false,
      score: 0.5,
      reason: `Missing expected issue categories: ${missing.join(", ")}`,
    };
  }
  return { pass: true, score: 1, reason: "All expected issue categories surfaced." };
};
