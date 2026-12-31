import { definePreview } from "@storybook/react-vite";
import addonDocs from "@storybook/addon-docs";
import { MemoryRouter } from "react-router-dom";

import ThemeProvider from "../src/components/ThemeProvider";
import { applyStoredTheme } from "../src/theme";

import "@fontsource/nunito-sans/latin-400.css";
import "@fontsource/nunito-sans/latin-700.css";
import "@fontsource/nunito-sans/latin-900.css";
import "../src/theme.css";

applyStoredTheme();

export default definePreview({
  addons: [addonDocs()],
  decorators: [
    (Story) => (
      <MemoryRouter>
        <ThemeProvider>
          <Story />
        </ThemeProvider>
      </MemoryRouter>
    ),
  ],
  parameters: {
    controls: {
      matchers: {
        color: /(background|color)$/i,
        date: /Date$/i,
      },
    },
    layout: "padded",
  },
});
