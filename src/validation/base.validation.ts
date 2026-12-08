import { QueryValidater } from "../types/validater.type.js";

export abstract class BaseValidator {

    protected abstract astBuilder(sql: string): Promise<unknown>;

    protected abstract syntaxValidation(ast: unknown): QueryValidater;

    protected abstract parameterValidation(
        ast: unknown,
        schema: Map<string, string[]>
    ): QueryValidater;

    async validate(
        query: string,
        schema: Map<string, string[]>
    ): Promise<QueryValidater> {

        const ast = await this.astBuilder(query);

        const syntaxCheck = this.syntaxValidation(ast);

        if (!syntaxCheck.result) {
            throw new Error(syntaxCheck.error);
        }

        const parameterCheck = this.parameterValidation(ast, schema);

        if (!parameterCheck.result) {
            throw new Error(parameterCheck.error);
        }

        return {
            result: true,
            success: "SQL is validated"
        };
    }
}
