
import type { DatabaseSchema } from '../../types/schema.type.js';
import type { QueryValidater } from '../../types/validater.type.js';
import type {AST} from "node-sql-parser"

export function parameterValidation(columnList : string[], schema: Map<string, string[]>) : QueryValidater {
   
    for (const item of columnList) {
      const [, table, column] = item.split("::");

      if (!schema.has(table)) {
         return { result: false, error: `Table ${table} does not exist in the database` };
      }

      if (!schema.get(table)?.includes(column)) {
         return { result: false, error: `Column ${column} does not exist in table ${table}` };
      }
   }
   return { result: true, error: `all table exist in database` };

  
}
