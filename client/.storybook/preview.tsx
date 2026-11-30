import type { Parameters, Preview, Decorator } from "@storybook/react-vite";
import "../src/global.css";

export const decorators: Decorator[] = [
    (Story) => <Story />
];

export const parameters: Parameters = {
    controls: {
        matchers: {
            color: /(background|color)$/i,
            date: /Date$/,
        },
    },
};
