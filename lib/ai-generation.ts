export const GENERATION_TOKEN_COST = 10;

export const GENERATION_PRICING_LABEL =
  "10 TOKENS per generation (preview quality)";

export type AiGenerationRecord = {
  id: string;
  student_clerk_id: string;
  prompt: string;
  model_url: string | null;
  status: "pending" | "ready" | "failed" | "error";
  tokens_used: number;
  created_at: string;
};

export function formatRelativeTime(isoDate: string) {
  const date = new Date(isoDate);
  const seconds = Math.floor((Date.now() - date.getTime()) / 1000);

  if (seconds < 60) return "Generated just now";
  if (seconds < 3600) {
    const minutes = Math.floor(seconds / 60);
    return `Generated ${minutes} minute${minutes === 1 ? "" : "s"} ago`;
  }
  if (seconds < 86400) {
    const hours = Math.floor(seconds / 3600);
    return `Generated ${hours} hour${hours === 1 ? "" : "s"} ago`;
  }

  const days = Math.floor(seconds / 86400);
  return `Generated ${days} day${days === 1 ? "" : "s"} ago`;
}

export function truncatePrompt(prompt: string, max = 60) {
  if (prompt.length <= max) return prompt;
  return `${prompt.slice(0, max).trimEnd()}…`;
}
