import type { DatabaseSchema } from "../types/schema.type.js";
import { descriptionGenerator } from "./description.generator.js";
import type { SchemaColumn, SchemaRelationship, SchemaDocument } from "../types/schema.type.js";

export async function formatSchema(
    schema: DatabaseSchema,
    schemaType: string = "public"
): Promise<{
    documents: SchemaDocument[];
    tableMap: Map<string, string[]>;
}> {

    const documents: SchemaDocument[] = [];
    const tableMap = new Map();
    

    for (const table of Object.values(schema)) {
        const columnArray = [];
        const columns: SchemaColumn[] = [];
        const relationships: SchemaRelationship[] = [];
       
      

        for (const column of table.column) {

            const columnInfo: SchemaColumn = {
                name: column.column_name,
                type: column.data_type
            };
            columnArray.push(column.column_name);
            
            if (column.is_nullable === "NO") {
                columnInfo.nullable = false;
            } else {
                columnInfo.nullable = true;
            }

            if (column.column_default) {
                columnInfo.default = column.column_default;
            }

            for (const constraint of column.constraints) {

                if (constraint.constraint_type === "PRIMARY KEY") {
                    columnInfo.isPrimaryKey = true;
                }

                if (constraint.constraint_type === "FOREIGN KEY") {
                    columnInfo.isForeignKey = true;

                    if (
                        constraint.referenced_table &&
                        constraint.referenced_column
                    ) {
                        relationships.push({
                            column: column.column_name,
                            referencedTable: constraint.referenced_table,
                            referencedColumn: constraint.referenced_column
                        });
                    }
                }
            }

            columns.push(columnInfo);
        }

        const description = await descriptionGenerator(table.table_name, columns, relationships);

        documents.push({
            id: `${schemaType}.${table.table_name}`,
            table: table.table_name,
            columns,
            relationships,
            description
        });
        tableMap.set(table.table_name, columnArray)
    }

    console.log("Formatted schema documents:", documents);

    return {documents, tableMap};
}