
import { astBuilder } from "./ast_builder.js";
import { syntexValidation } from "./sql_syntex.validation.js";
import { parameterValidation } from "./sql_parameter.validation.js";

import type { QueryValidater } from "../../types/validater.type.js";
import type { AST } from "node-sql-parser";

import { BaseValidator } from "../base.validation.js";

export class SQLValidator extends BaseValidator {

    private columnList: string[] = [];

    protected async astBuilder(sql: string): Promise<AST | AST[]> {

        const { columnList, ast } = astBuilder(sql);

        this.columnList = columnList;

        return ast;
    }

    protected syntaxValidation(ast: AST | AST[]): QueryValidater {

        return syntexValidation(ast);
    }

    protected parameterValidation(
        ast: AST | AST[],
        schema: Map<string, string[]>
    ): QueryValidater {

        return parameterValidation(this.columnList, schema);
    }
}
