import { Pool } from "pg";
import schemaDiscovery from "../database/schema-discovery.js";
import {GeminiProvider} from "../llm/gemini.provider.js"
import { ragQuery } from "../retrieval/rag.js";
import { OpenRouterProvider } from "../llm/openRouter.provider.js";
export async function generateSQL(pool: Pool, userQuery: string, schemaName = 'public', rag :  string | object | undefined): Promise<string> {
    console.log("rag fetching....");
   
    const llmProvider = new OpenRouterProvider()


    const response = await llmProvider.generateText(userQuery, { rag });
    const sql_result = JSON.parse(response);
    return sql_result.sql;
}

