
import { PgParser } from "@supabase/pg-parser";
import type { QueryValidater } from "../types/validater.type.js";
import { BaseValidator } from "./base.validation.js";

interface ColumnReference {
    table: string | null;
    column: string;
}

interface TableReference {
    table: string;
    alias: string | null;
}

type ASTNode = Record<string, any>;

export class PostgresValidator extends BaseValidator {

    private parser = new PgParser();

    // -----------------------------------------
    // 1. AST BUILDER
    // -----------------------------------------

    protected async astBuilder(sql: string): Promise<unknown> {
        try {
            const result = await this.parser.parse(sql);

            if (result.error) {
                throw new Error(result.error.message);
            }

            return result.tree;

        } catch (error) {
            throw new Error(
                `Invalid PostgreSQL SQL syntax: ${error instanceof Error
                    ? error.message
                    : String(error)
                }`
            );
        }
    }

    // -----------------------------------------
    // 2. SYNTAX VALIDATION
    // -----------------------------------------

    protected syntaxValidation(ast: unknown): QueryValidater {

        if (!ast || typeof ast !== "object") {
            return {
                result: false,
                error: "Invalid SQL AST"
            };
        }

        const root = ast as ASTNode;

        if (!Array.isArray(root.stmts)) {
            return {
                result: false,
                error: "Invalid PostgreSQL AST structure"
            };
        }

        if (root.stmts.length === 0) {
            return {
                result: false,
                error: "Empty SQL query"
            };
        }

        if (root.stmts.length > 1) {
            return {
                result: false,
                error: "Only one SQL statement is allowed"
            };
        }

        const statement = root.stmts[0]?.stmt;

        if (!statement || !("SelectStmt" in statement)) {
            return {
                result: false,
                error: "Only SELECT queries are allowed"
            };
        }

        return {
            result: true,
            success: "Valid SELECT statement"
        };
    }

    // -----------------------------------------
    // 3. AST REFERENCE EXTRACTION
    // -----------------------------------------

    private extractReferences(ast: unknown): {
        columns: ColumnReference[];
        tables: TableReference[];
    } {

        const columns: ColumnReference[] = [];
        const tables: TableReference[] = [];

        const visited = new WeakSet<object>();

        const getFieldName = (field: unknown): string | null => {
            if (!field || typeof field !== "object") {
                return null;
            }

            const value = field as ASTNode;

            if (value.String?.sval) {
                return value.String.sval;
            }

            return null;
        };

        const traverse = (node: unknown): void => {

            if (!node || typeof node !== "object") {
                return;
            }

            if (visited.has(node)) {
                return;
            }

            visited.add(node);

            if (Array.isArray(node)) {
                for (const item of node) {
                    traverse(item);
                }
                return;
            }

            const current = node as ASTNode;

            // Extract table references
            if (current.RangeVar) {

                const rangeVar = current.RangeVar;

                if (rangeVar.relname) {
                    tables.push({
                        table: rangeVar.relname,
                        alias: rangeVar.alias?.aliasname ?? null
                    });
                }
            }

            // Extract column references
            if (current.ColumnRef) {

                const fields: unknown[] = current.ColumnRef.fields ?? [];

                const names = fields
                    .map((field: unknown): string | null => getFieldName(field))
                    .filter((name: string | null): name is string => name !== null);

                // Ignore * and table.*
                if (names.length === 1) {
                    columns.push({
                        table: null,
                        column: names[0]
                    });
                }

                else if (names.length === 2) {
                    columns.push({
                        table: names[0],
                        column: names[1]
                    });
                }

                else if (names.length === 3) {
                    // schema.table.column
                    columns.push({
                        table: names[1],
                        column: names[2]
                    });
                }
            }

            for (const value of Object.values(current)) {
                traverse(value);
            }
        };

        traverse(ast);

        return { columns, tables };
    }

    // -----------------------------------------
    // 4. PARAMETER VALIDATION
    // -----------------------------------------

    protected parameterValidation(
        ast: unknown,
        schema: Map<string, string[]>
    ): QueryValidater {

        const { columns, tables } = this.extractReferences(ast);

        if (tables.length === 0) {
            // SELECT expressions without FROM are valid PostgreSQL.
            if (columns.some(column => column.table !== null)) {
                return {
                    result: false,
                    error: "Referenced table does not exist in the query"
                };
            }

            return {
                result: true,
                success: "SQL parameters validated"
            };
        }

        // Validate tables
        for (const table of tables) {
            if (!schema.has(table.table)) {
                return {
                    result: false,
                    error: `Table ${table.table} does not exist in the database`
                };
            }
        }

        // Create table alias mapping
        const aliasMap = new Map<string, string>();

        for (const table of tables) {
            aliasMap.set(table.table, table.table);

            if (table.alias) {
                aliasMap.set(table.alias, table.table);
            }
        }

        // Validate columns
        for (const column of columns) {

            let tableName: string | undefined;

            if (column.table) {

                tableName = aliasMap.get(column.table);

                if (!tableName) {
                    return {
                        result: false,
                        error: `Unknown table or alias: ${column.table}`
                    };
                }

                if (!schema.get(tableName)?.includes(column.column)) {
                    return {
                        result: false,
                        error: `Column ${column.column} does not exist in table ${tableName}`
                    };
                }

            } else {

                const matchingTables = tables.filter(table =>
                    schema.get(table.table)?.includes(column.column)
                );

                if (matchingTables.length === 0) {
                    return {
                        result: false,
                        error: `Column ${column.column} does not exist in the referenced tables`
                    };
                }

                if (matchingTables.length > 1) {
                    return {
                        result: false,
                        error: `Column ${column.column} is ambiguous`
                    };
                }
            }
        }

        return {
            result: true,
            success: "All tables and columns exist in database"
        };
    }
}
