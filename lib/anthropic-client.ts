import Anthropic from "@anthropic-ai/sdk";
import { env } from "@/lib/env";

function createAnthropicClient() {
  if (
    process.env.NODE_ENV === "development" &&
    process.env.ANTHROPIC_HTTP_PROXY
  ) {
    const { Agent, fetch: undiciFetch } = require("undici");
    const directAgent = new Agent({
      connect: { rejectUnauthorized: true },
    });
    return new Anthropic({
      apiKey: env.ANTHROPIC_API_KEY,
      fetch: (url: Parameters<typeof fetch>[0], options?: RequestInit) =>
        undiciFetch(url, { ...options, dispatcher: directAgent }),
    });
  }

  return new Anthropic({
    apiKey: env.ANTHROPIC_API_KEY,
  });
}

export const anthropicClient = createAnthropicClient();
