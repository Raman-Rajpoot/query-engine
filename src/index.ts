import express from "express";
import dotenv from 'dotenv';
// import schemaDiscovery from "./database/schema-discovery.js";
import  dbConnection  from "./database/connection.js";
import schemaDiscovery from "./database/schema-discovery.js";
import { generateSQL } from "./generation/sql-generator.js";
import { executeQuery } from "./execution/query-executor.js";
import { astBuilder } from "./validation/sql_validation/ast_builder.js";
import { ragQuery } from "./retrieval/rag.js";
import { queryValitor } from "./validation/query-validator.js";


// ;

const app = express();
app.use(express.json());


dotenv.config()


const port = process.env.PORT || 8000;
app.listen(port, async () => {
    console.log(`Server is running on port ${port}`);
    console.log(process.env.DATABASE_URL);
    const pool = dbConnection.dbConnection({
    connectionString: process.env.DATABASE_URL ,
    })

    const query= "get all order of priya verma";
    const check  =await dbConnection.checkConnnection(pool)
    console.log("Check Connection : ", check)
    // const result = await schemaDiscovery(pool)
     const schema = await ragQuery(pool, query);
    
        // console.log("Schema : ", schema);
    const result = await generateSQL(pool, query, "public", schema);
    console.log(result)
    const validation = await queryValitor("postgres", result, schema.tableMap)
    console.log("validation : ",validation)
    // for(const itm in ast){
    //     console.log(itm)
    // }
    const result2 = await executeQuery(pool, result);
    console.log(result2)
}
)