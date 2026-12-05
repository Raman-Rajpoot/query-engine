import type { QueryValidater } from '../../types/schema.type.js';
import { Parser } from 'node-sql-parser';
import type {AST} from 'node-sql-parser';

export function checkSelectQuery(ast : AST | AST[]) : QueryValidater {


   if(ast === undefined){
        throw new Error("SQL syntax is not valid. Please validate the SQL syntax first.");
    }


    
     const statements = Array.isArray(ast) ? ast : [ast];

    if(statements[0].type !== 'select'){
        return { result: false, error: "Query is not a SELECT statement" };
    }

    if(statements.length > 1){
        return { result: false, error: "Only one statement is allowed" };
    }

    return { result: true, success: "Valid SELECT statement" };
}
