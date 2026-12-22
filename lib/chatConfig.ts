/** The Claude chat is optional: without a key the site hides it and the chat API stays off. */
export const chatEnabled = () => !!process.env.ANTHROPIC_API_KEY?.trim();
