import type { Pool } from 'pg';
import { TableInfo, ColumnInfo, ConstraintInfo,DatabaseSchema} from '../types/schema.type.js';



async function schemaDiscovery(pool : Pool, schemaName = 'public') : Promise<DatabaseSchema> {

    const [tables, columns, constraints] = await Promise.all([
        pool.query<TableInfo>(`
            SELECT table_name
            FROM information_schema.tables
            WHERE table_schema = $1
            AND table_type = 'BASE TABLE'
            ORDER BY table_name;
        `, [schemaName]),

        pool.query<ColumnInfo>(`
            SELECT
                c.table_name,
                c.column_name,
                c.data_type,
                c.is_nullable,
                c.column_default
            FROM information_schema.columns c
            JOIN information_schema.tables t
                ON t.table_schema = c.table_schema
                AND t.table_name = c.table_name
            WHERE c.table_schema = $1
            AND t.table_type = 'BASE TABLE'
            ORDER BY c.table_name, c.ordinal_position;
        `, [schemaName]),

        pool.query<ConstraintInfo>(`
            SELECT
                tc.table_name,
                kcu.column_name,
                tc.constraint_type,
                ccu.table_name AS referenced_table,
                ccu.column_name AS referenced_column
            FROM information_schema.table_constraints tc
            JOIN information_schema.key_column_usage kcu
                ON tc.constraint_catalog = kcu.constraint_catalog
                AND tc.constraint_schema = kcu.constraint_schema
                AND tc.constraint_name = kcu.constraint_name
                AND tc.table_name = kcu.table_name
            LEFT JOIN information_schema.constraint_column_usage ccu
                ON tc.constraint_catalog = ccu.constraint_catalog
                AND tc.constraint_schema = ccu.constraint_schema
                AND tc.constraint_name = ccu.constraint_name
                AND tc.constraint_type = 'FOREIGN KEY'
            WHERE tc.table_schema = $1
            AND tc.constraint_type IN ('PRIMARY KEY', 'FOREIGN KEY')
            ORDER BY tc.table_name, kcu.ordinal_position;
        `, [schemaName])
    ]);

    const schema : DatabaseSchema = {};

    tables.rows.forEach(rs => {
        schema[rs.table_name] = {
            table_name : rs.table_name,
            column : []
        };
    });

    columns.rows.forEach(rs => {
        schema[rs.table_name]?.column.push({
            column_name : rs.column_name,
            data_type : rs.data_type,
            is_nullable : rs.is_nullable,
            column_default : rs.column_default,
            constraints : []
        });
    });

    constraints.rows.forEach(rs => {
        const column = schema[rs.table_name]?.column.find(col => col.column_name === rs.column_name);
        if (!column) return;

        if (rs.constraint_type === 'PRIMARY KEY') {
            column.constraints.push({
                constraint_type : 'PRIMARY KEY'
            });
        }
        else if (rs.constraint_type === 'FOREIGN KEY') {
            column.constraints.push({
                constraint_type : 'FOREIGN KEY',
                referenced_table : rs.referenced_table,
                referenced_column : rs.referenced_column
            });
        }
    });

    return schema;
}

export default schemaDiscovery;