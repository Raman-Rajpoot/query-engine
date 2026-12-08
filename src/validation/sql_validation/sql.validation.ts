import { astBuilder } from "./ast_builder.js";
import { syntexValidation } from "./sql_syntex.validation.js";
import { parameterValidation } from "./sql_parameter.validation.js";

import { QueryValidater } from "../../types/validater.type.js";

export function sqlValidation(sql: string, schema : Map<string, string[]>) : QueryValidater{
     
    const { columnList, ast } = astBuilder(sql);

    const syntexCheck : QueryValidater = syntexValidation(ast);

    if(!syntexCheck.result){
        throw new Error(syntexCheck.error);
    }

    const parameterCheck : QueryValidater = parameterValidation(columnList, schema);

    if(!parameterCheck.result){
        throw new Error(parameterCheck.error);
    }

    return {result : true, success : "sql is validated"}
}