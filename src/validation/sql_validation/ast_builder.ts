import { Parser } from 'node-sql-parser';
import type {AST} from 'node-sql-parser';


const parser = new Parser();
let ast : AST | AST[] ;
export async  function sqlSyntexValidator(sql : string)  {

    
try {
     ast = parser.astify(sql, {
        database: process.env.DATABASE_TYPE ,
      });
    
    return ast;
} catch (error) {
    console.log("Invalid SQL syntax", error);
}
}
