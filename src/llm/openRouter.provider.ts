import { LLMProvider } from "./llm.interface.js";
import { SQL_SYSTEM_PROMPT } from "../config/sql_system_prompt.js";
type GenerateOptions = {
    rag?: string | object;
};

type OpenRouterResponse = {
    choices?: {
        message?: {
            content?: string | null;
        };
    }[];
    error?: {
        message: string;
        code: number;
    };
};

export class OpenRouterProvider implements LLMProvider {

    private apiKey: string;
    private model: string;

    constructor() {
        this.apiKey = process.env.OPENROUTER_API_KEY!;
        this.model = process.env.OPENROUTER_MODEL || "openai/gpt-4o";

        if (!this.apiKey) {
            throw new Error("OPENROUTER_API_KEY is missing");
        }
    }

    async generateText(
        userQuery: string,
        options?: GenerateOptions
    ): Promise<string> {

        const schema = options?.rag
            ? typeof options.rag === "string"
                ? options.rag
                : JSON.stringify(options.rag, null, 2)
            : "";

        const response = await fetch(
            "https://openrouter.ai/api/v1/chat/completions",
            {
                method: "POST",
                headers: {
                    Authorization: `Bearer ${this.apiKey}`,
                    "Content-Type": "application/json",
                    "X-Title": "NL-to-SQL Query Engine"
                },
                body: JSON.stringify({
                    model: this.model,
                    messages: [
                        {
                            role: "system",
                            content: `
                                ${SQL_SYSTEM_PROMPT}
                                Database Schema:
                                ${schema}
                            `
                        },
                        {
                            role: "user",
                            content: userQuery
                        }
                    ],
                    temperature: 0
                })
            }
        );

        const data = await response.json() as OpenRouterResponse;

        if (!response.ok || data.error) {
            throw new Error(
                data.error?.message || `OpenRouter API error: ${response.status}`
            );
        }

        const content = data.choices?.[0]?.message?.content;

        if (!content) {
            throw new Error("OpenRouter returned an empty response");
        }

        return content.trim();
    }
}




// fetch('https://openrouter.ai/api/v1/chat/completions', {
//   method: 'POST',
//   headers: {
//     Authorization: 'Bearer <OPENROUTER_API_KEY>',
//     'HTTP-Referer': '<YOUR_SITE_URL>',
//     'X-Title': '<YOUR_SITE_NAME>',
//     'Content-Type': 'application/json',
//   },
//   body: JSON.stringify({
//     model: 'openai/gpt-4o',
//     messages: [
//       {
//         role: 'user',
//         content: 'What is the meaning of life?',
//       },
//     ],
//   }),
// });