import type { Preview } from "@storybook/react";

import "../stories/storybook.css";

const preview: Preview = {
  parameters: {
    controls: {
      matchers: {
        color: /(background|color)$/i,
        date: /Date$/i,
      },
    },
    backgrounds: {
      default: "tatami",
      values: [
        { name: "tatami", value: "#FAFAF7" },
        { name: "ink", value: "#0E0E10" },
      ],
    },
  },
};

export default preview;
