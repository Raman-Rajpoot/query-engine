import { AST } from "node-sql-parser";

export type SQLParser = {
    ast: AST | AST[];
    columnList: string[];
}


export type QueryValidater = {
    result : boolean;
    error?: string ;
    success?: string;
}