import { GoogleGenAI } from "@google/genai";
import { LLMProvider } from "./llm.interface.js";
import dotenv from "dotenv";
import {SQL_SYSTEM_PROMPT} from "../config/sql_system_prompt.js";

dotenv.config();


const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export class GeminiProvider implements LLMProvider {


    async generateText(prompt: string, options?: any): Promise<string> {
        
        console.log("option :", options);
        const contents = [
      options?.rag ? `<schema>\n${options.rag}\n</schema>` : "",
      `<question>\n${prompt}\n</question>`,
    ]
      .filter(Boolean)
      .join("\n\n");

    const response = await ai.models.generateContent({
      model: "gemini-3.1-flash-lite",
      contents,
      config: {
        systemInstruction: SQL_SYSTEM_PROMPT,
        temperature: 0,
      },
    });

    const text = response.text?.trim();
    if (!text) throw new Error("Gemini returned an empty response");

    // Strip markdown code fences if the model adds them
    return text.replace(/^```(?:sql)?\s*|\s*```$/gi, "").trim();
    }
}




