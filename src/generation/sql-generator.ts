import { Pool } from "pg";
import schemaDiscovery from "../database/schema-discovery.js";
import {GeminiProvider} from "../llm/gemini.provider.js"
import { ragQuery } from "../retrieval/rag.js";
import { OpenRouterProvider } from "../llm/openRouter.provider.js";
export async function generateSQL(pool: Pool, userQuery: string, schemaName = 'public'): Promise<string> {
    console.log("rag fetching....");
    const schema = await ragQuery(pool, userQuery, schemaName);

    console.log("Schema : ", schema);
    const llmProvider = new OpenRouterProvider()


    const sql_result = await llmProvider.generateText(userQuery, { rag: schema });

    return sql_result;
}

