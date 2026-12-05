import { Pool, PoolConfig, QueryResult } from 'pg';



function dbConnection(config? : PoolConfig) : Pool {
    console.log("DB URL is : ", config)
    if(!config || !config.connectionString){
        console.log("DB URL is missing");
        throw new Error("DB URL is missing")
    }
   const pool : Pool =  new Pool({
        connectionString : config.connectionString || process.env.DATABASE_URL,

       max : config.max ? config.max :  10,
       idleTimeoutMillis : config.idleTimeoutMillis ? config.idleTimeoutMillis : 30000,
       connectionTimeoutMillis : config.connectionTimeoutMillis ? config.connectionTimeoutMillis : 5000

        
    })

    pool.on("error", (err) => {
       console.error('Unexpected error on idle client', err);
    });


    return pool;
}

async function checkConnnection(pool : Pool) : Promise<number> {
    const result : QueryResult<{ value: number }> = await pool.query<{ value: number }>('SELECT 1 as value')

    return result.rows[0].value; 
}

async function closeConnection(pool : Pool) : Promise<void> {
    return await pool.end();
}

export default {
    dbConnection,
    checkConnnection,
    closeConnection
}


