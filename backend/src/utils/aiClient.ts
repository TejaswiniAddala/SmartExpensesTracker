import OpenAI from "openai";

const getOpenAI = () => {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) {
    throw new Error("OPENAI_API_KEY is not configured.");
  }
  return new OpenAI({ apiKey });
};

export const analyzeSpending = async (summary: string) => {
  const openai = getOpenAI();
  const prompt = `Analyze the following personal spending summary and provide actionable insights, budget recommendations, and saving opportunities:\n\n${summary}\n\nResponse format: 3 bullet insights, 2 budget suggestions, 1 savings tip.`;

  const response = await openai.responses.create({
    model: "gpt-4.1-mini",
    input: prompt,
    max_output_tokens: 250
  });

  const output = response.output as any;
  return output?.[0]?.content?.[0]?.text || "Unable to generate financial insights.";
};

export const chatWithAi = async (message: string) => {
  const openai = getOpenAI();
  const response = await openai.responses.create({
    model: "gpt-4.1-mini",
    input: `You are a finance assistant. Answer this user question clearly: ${message}`,
    max_output_tokens: 200
  });

  const output = response.output as any;
  return output?.[0]?.content?.[0]?.text || "I couldn't provide an answer right now.";
};
