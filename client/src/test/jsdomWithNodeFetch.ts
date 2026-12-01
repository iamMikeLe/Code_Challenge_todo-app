import { builtinEnvironments, type Environment } from "vitest/environments";

// jsdom replaces Node's AbortController and AbortSignal, and Node's fetch rejects jsdom's
// signals, so MSW can't answer any fetch. This environment is jsdom with Node's two classes kept.
// Because Node's AbortSignal is kept, jsdom's addEventListener(..., { signal }) throws in tests.
const environment: Environment = {
    name: "jsdom-with-node-fetch",
    transformMode: "web",
    async setup(global, options) {
        const { AbortController, AbortSignal } = global;
        const jsdomEnvironment = await builtinEnvironments.jsdom.setup(global, options);
        global.AbortController = AbortController;
        global.AbortSignal = AbortSignal;
        return jsdomEnvironment;
    },
};

export default environment;
