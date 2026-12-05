import { Pool } from "pg";
import schemaDiscovery from "../database/schema-discovery.js";

import { formatSchema } from "./schema.doc.js";

export async function ragQuery(pool : Pool,userQuery: string, schemaName = 'public'): Promise<object[]> {

    const schema = await schemaDiscovery(pool);
    return await formatSchema(schema);
    // return formatSchema(schema);
}


