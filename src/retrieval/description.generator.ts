
import { SchemaColumn, SchemaRelationship } from "../types/schema.type.js";

export async function descriptionGenerator(
    table: string,
    columns: SchemaColumn[],
    relationships: SchemaRelationship[]
): Promise<string> {

    const response = await fetch(
        "https://openrouter.ai/api/v1/chat/completions",
        {
            method: "POST",
            headers: {
                Authorization: `Bearer ${process.env.OPENROUTER_API_KEY}`,
                "Content-Type": "application/json",
                "X-Title": "description generator"
            },
            body: JSON.stringify({
                model: process.env.OPENROUTER_MODEL || "nvidia/nemotron-3-ultra-550b-a55b:free",
                messages: [
                    {
                        role: "system",
                        content: `
                            You are a database documentation assistant. Your task is to generate a concise, meaningful description based strictly on the provided database schema or documentation.

                            Write the description in 2–3 lines, explaining the purpose of the table or entity, the type of information it stores, and its relevance to the database.

                            Use clear, simple language and concise wording. Do not assume or invent information that is not supported by the provided schema or documentation. Avoid repeating column names unnecessarily.
                        `
                    },
                    {
                        role: "user",
                        content: `
                            Table Name: ${table}
                            Columns: ${JSON.stringify(columns, null, 2)}
                            Relationships: ${JSON.stringify(relationships, null, 2)}
                        `
                    }
                ],
                temperature: 0
            })
        }
    );

    const data = await response.json();

    // Check HTTP response
    if (!response.ok) {
        throw new Error(
            `OpenRouter API Error (${response.status}): ${
                data.error?.message ?? JSON.stringify(data)
            }`
        );
    }

    // Check completion response
    if (!data.choices || !data.choices[0]?.message?.content) {
        throw new Error(
            `Invalid OpenRouter response: ${JSON.stringify(data)}`
        );
    }

    return data.choices[0].message.content;
}
