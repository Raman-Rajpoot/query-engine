import { Pool } from "pg";
import schemaDiscovery from "../database/schema-discovery.js";

import { formatSchema } from "./schema.doc.js";
import { SchemaDocument } from "../types/schema.type.js";

export async function ragQuery(pool : Pool,userQuery: string, schemaName = 'public'): Promise<{
    documents: SchemaDocument[];
    tableMap: Map<string, string[]>;
}> {

    const schema = await schemaDiscovery(pool);
    return await formatSchema(schema);
    // return formatSchema(schema);
}


