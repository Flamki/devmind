import { GoogleGenAI } from "@google/genai";

const GEMINI_MODEL = "gemini-3.1-pro-preview";

export class GeminiService {
  private ai: GoogleGenAI;

  constructor() {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      throw new Error("GEMINI_API_KEY is not set");
    }
    this.ai = new GoogleGenAI({ apiKey });
  }

  async chat(message: string, history: { role: string; parts: { text: string }[] }[], repoContext: string) {
    const systemInstruction = `You are DevMind, a Senior AI Software Engineer. 
    You have analyzed the following repository: ${repoContext}.
    Your goal is to help the user understand the codebase, architecture, and logic.
    Always cite files when possible using the format [filename].
    Provide clear, technical, and concise answers. Use Markdown for code blocks and lists.`;

    const response = await this.ai.models.generateContent({
      model: GEMINI_MODEL,
      contents: [
        ...history,
        { role: 'user', parts: [{ text: message }] }
      ],
      config: {
        systemInstruction,
        temperature: 0.7,
      },
    });

    return {
      text: response.text || "I'm sorry, I couldn't generate a response.",
      // In a real app, we'd extract this from grounding or metadata
      files: this.extractFiles(response.text || ""),
    };
  }

  private extractFiles(text: string): string[] {
    // Simple regex to find things that look like file paths
    const fileRegex = /(?:\/|src\/|lib\/|app\/)[a-zA-Z0-9._\-\/]+\.[a-zA-Z0-9]+/g;
    const matches = text.match(fileRegex);
    return matches ? Array.from(new Set(matches)).slice(0, 3) : [];
  }

  async evaluate(question: string, repoContext: string) {
    const prompt = `As a Senior Engineer, evaluate the following repository: ${repoContext}.
    Question: ${question}
    
    Provide your answer in the following JSON format:
    {
      "answer": "Your detailed answer here",
      "score": 0-100,
      "reason": "Brief explanation of the score"
    }`;

    const response = await this.ai.models.generateContent({
      model: GEMINI_MODEL,
      contents: [{ role: 'user', parts: [{ text: prompt }] }],
      config: {
        responseMimeType: "application/json",
      },
    });

    try {
      return JSON.parse(response.text || "{}");
    } catch (e) {
      return {
        answer: response.text,
        score: 70,
        reason: "Could not parse structured response"
      };
    }
  }
}

export const geminiService = new GeminiService();
