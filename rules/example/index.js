const { createConformanceRule } = require("@nx/conformance");

module.exports = createConformanceRule({
  name: "example",
  category: "consistency",
  description: "Always passes.",
  implementation: async () => ({
    severity: "low",
    details: { violations: [] },
  }),
});
