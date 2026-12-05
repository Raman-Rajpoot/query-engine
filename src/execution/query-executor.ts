
import { Pool } from "pg";

export async function executeQuery(
    pool: Pool,
    sql: string
): Promise<any[]> {

    try {
       
        const query = sql.trim();

        
        if (!query) {
            throw new Error("SQL query cannot be empty");
        }

       
        if (!/^(SELECT|WITH)\b/i.test(query)) {
            throw new Error("Only SELECT queries are allowed");
        }

        
        const normalizedQuery = query.replace(/;\s*$/, "");

        if (normalizedQuery.includes(";")) {
            throw new Error("Multiple SQL statements are not allowed");
        }

      
        const client = await pool.connect();

        try {
            await client.query("BEGIN READ ONLY");

            const result = await client.query(normalizedQuery);

            await client.query("COMMIT");

            return result.rows;

        } catch (error) {
            await client.query("ROLLBACK");
            throw error;

        } finally {
            client.release();
        }

    } catch (error) {
        console.error("Error executing query:", error);
        throw error;
    }
}
