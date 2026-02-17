import { aiSuggestSchema } from "@/lib/validation";

type SuggestInput = {
  module: "inventory" | "event";
  prompt: string;
  context?: Record<string, unknown>;
};

type SuggestOutput = {
  suggestion: string;
  tags: string[];
};

const fallback = (input: SuggestInput): SuggestOutput => ({
  suggestion:
    input.module === "inventory"
      ? "Set status to IN_STOCK and keep category concise."
      : "Use a clear title and include location and start time.",
  tags: input.module === "inventory" ? ["inventory", "status"] : ["event", "schedule"],
});

const callModel = async (input: SuggestInput): Promise<SuggestOutput> => {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) {
    return fallback(input);
  }

  const response = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model: process.env.OPENAI_MODEL ?? "gpt-4.1-mini",
      temperature: 0.2,
      messages: [
        {
          role: "system",
          content:
            "Return strict JSON with keys: suggestion (string) and tags (string[]). Keep response short.",
        },
        {
          role: "user",
          content: JSON.stringify(input),
        },
      ],
      response_format: { type: "json_object" },
    }),
  });

  if (!response.ok) {
    return fallback(input);
  }

  const data = (await response.json()) as {
    choices?: Array<{ message?: { content?: string } }>;
  };

  const content = data.choices?.[0]?.message?.content;
  if (!content) {
    return fallback(input);
  }

  try {
    const parsed = JSON.parse(content) as SuggestOutput;
    if (!parsed.suggestion || !Array.isArray(parsed.tags)) {
      return fallback(input);
    }
    return parsed;
  } catch {
    return fallback(input);
  }
};

export const suggestWithAi = async (payload: unknown) => {
  const input = aiSuggestSchema.parse(payload);
  return callModel(input);
};
