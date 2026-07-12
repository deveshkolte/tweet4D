// Server-side OpenRouter client. This file must only run on the server
// so OPENROUTER_API_KEY is never exposed to the browser.

const OPENROUTER_URL = "https://openrouter.ai/api/v1/chat/completions";

// A free model is used by default. Users can override via the UI or env.
export const DEFAULT_MODEL =
  process.env.OPENROUTER_DEFAULT_MODEL ||
  "openai/gpt-oss-120b:free";

export interface ChatMessage {
  role: "system" | "user" | "assistant";
  content: string;
}

export async function callOpenRouter(
  messages: ChatMessage[],
  model: string = DEFAULT_MODEL,
  apiKey?: string
): Promise<string> {
  const key = apiKey || process.env.OPENROUTER_API_KEY;
  if (!key) {
    throw new Error(
      "No API key found. Add your OpenRouter key in the settings panel or set OPENROUTER_API_KEY in .env.local"
    );
  }

  const systemMessage: ChatMessage = {
    role: "system",
    content:
      "You are a tweet writing assistant. Return ONLY the tweet text and explanation in clean plain text. No markdown bold, no asterisks around words, no special formatting. Just clean readable text.",
  };

  const res = await fetch(OPENROUTER_URL, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${key}`,
      "Content-Type": "application/json",
      // Optional attribution headers recommended by OpenRouter.
      "X-Title": "tweet4D",
    },
    body: JSON.stringify({
      model,
      messages: [systemMessage, ...messages],
      temperature: 0.9,
      max_tokens: 1200,
    }),
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(`OpenRouter error ${res.status}: ${text}`);
  }

  const data = await res.json();
  const content: string | undefined = data?.choices?.[0]?.message?.content;
  if (!content) {
    throw new Error("OpenRouter returned no content.");
  }
  return content;
}

// A small curated list of solid free models on OpenRouter for the UI picker.
export const FREE_MODELS: { id: string; label: string }[] = [
  { id: "openai/gpt-oss-120b:free", label: "GPT-OSS 120B — Best overall" },
  { id: "openai/gpt-oss-20b:free", label: "GPT-OSS 20B — Fast & strong" },
  { id: "meta-llama/llama-3.3-70b-instruct:free", label: "Llama 3.3 70B — Reliable" },
  { id: "qwen/qwen3-32b:free", label: "Qwen3 32B — Great reasoning" },
  { id: "qwen/qwen3-14b:free", label: "Qwen3 14B — Fast" },
  { id: "nvidia/llama-3.3-nemotron-super-49b-v1:free", label: "NVIDIA Nemotron 49B" },
  { id: "google/gemma-3-27b-it:free", label: "Gemma 3 27B" },
  { id: "tngtech/deepseek-r1t-chimera:free", label: "DeepSeek R1T Chimera" },
  { id: "openrouter/auto", label: "Auto — Let AI pick best model" },
];
