// Custom ESLint rule: every JSX <iframe> must include loading="lazy"
// per Combat Conversions PLAN.md §4.3 data-flow invariants.
//
// Rationale: iframes are heavy; the comparator and any other surface that
// embeds them must opt into the lazy-loading default to keep our perf budget.

/** @type {import("eslint").ESLint.Plugin} */
const plugin = {
  meta: {
    name: "@cc/iframe",
    version: "0.1.0",
  },
  rules: {
    "iframe-lazy": {
      meta: {
        type: "problem",
        docs: {
          description: "<iframe> elements must have loading=\"lazy\".",
        },
        schema: [],
        messages: {
          missingLazy: "<iframe> must include `loading=\"lazy\"` to keep the perf budget.",
        },
      },
      create(context) {
        return {
          JSXOpeningElement(node) {
            if (node.name.type !== "JSXIdentifier") return;
            if (node.name.name !== "iframe") return;
            const hasLoadingLazy = node.attributes.some((attr) => {
              if (attr.type !== "JSXAttribute") return false;
              if (!attr.name || attr.name.name !== "loading") return false;
              if (!attr.value) return false;
              if (attr.value.type === "Literal") {
                return attr.value.value === "lazy";
              }
              if (attr.value.type === "JSXExpressionContainer") {
                const expr = attr.value.expression;
                if (expr.type === "Literal") return expr.value === "lazy";
              }
              return false;
            });
            if (!hasLoadingLazy) {
              context.report({ node, messageId: "missingLazy" });
            }
          },
        };
      },
    },
  },
};

export default plugin;
