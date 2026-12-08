
import type { AST } from 'node-sql-parser';
import pkg from 'node-sql-parser';
import { SQLParser } from '../../types/validater.type.js';
const { Parser } = pkg;

const parser = new Parser();



export function astBuilder(sql: string): SQLParser {

    try {
        const { columnList, ast } = parser.parse(sql, {
            database: process.env.DB_NAME
        });

        return {
            ast,
            columnList,      
        };

    } catch (error) {
        throw new Error(
            `Invalid SQL syntax: ${
                error instanceof Error ? error.message : String(error)
            }`
        );
    }
}