// promptfoo input transform — collapses each case's structured `vars` into a
// single message string the model receives. Kept tiny so future prompt
// rewrites only touch the prompt itself, not this wiring.

module.exports = function transform(prompt, context) {
  const { vars = {} } = context ?? {};
  if (typeof prompt === "string") return prompt;
  return JSON.stringify({ ...vars }, null, 2);
};
