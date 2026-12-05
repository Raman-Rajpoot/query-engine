
export type TableInfo = {
    table_name: string;
};

export type ColumnInfo = {
    table_name: string;
    column_name: string;
    data_type: string;
    is_nullable: string;
    column_default: string | null;
};

export type ConstraintInfo = {
    table_name: string;
    column_name: string;
    constraint_type: string;
    referenced_table: string | null;
    referenced_column: string | null;
};


export type SchemaConstraint = {
    constraint_type: 'PRIMARY KEY' | 'FOREIGN KEY';
    referenced_table?: string | null;
    referenced_column?: string | null;
};

export type SchemaDiscoveryColumn = {
    column_name: string;
    data_type: string;
    is_nullable: string;
    column_default: string | null;
    constraints: SchemaConstraint[];
};

export type SchemaTable = {
    table_name: string;
    column: SchemaDiscoveryColumn[];
};

export type SchemaColumn = {
    name: string;
    type: string;
    nullable?: boolean;
    default?: string;
    isPrimaryKey?: boolean;
    isForeignKey?: boolean;
};

export type SchemaRelationship = {
    column: string;
    referencedTable: string;
    referencedColumn: string;
};

export type SchemaDocument = {
    id: string;
    table: string;
    columns: SchemaColumn[];
    relationships: SchemaRelationship[];
    description: string;
};

export type DatabaseSchema = Record<string, SchemaTable>;

export type QueryValidater = {
    result : boolean;
    error?: string ;
    success?: string;
}