import type { QueryValidater } from '../../types/schema.type.js';
import type {AST} from "node-sql-parser"

export function checkParameterizedQuery(ast : AST | AST[]) : QueryValidater {



   return { result: true, success: "Valid parameterized query" };
}

function extractTable(ast : AST | AST[]) {
    
}