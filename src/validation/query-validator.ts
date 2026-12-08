import e from "express";
import { PostgresValidator } from "./postgres.validation.js";
import { SQLValidator } from "./sql_validation/sql.validation.js";
import { QueryValidater } from "../types/validater.type.js";

export async function queryValitor(dbType : string,query : string, schema: Map<string, string[]>) : Promise<QueryValidater> {
          if(dbType=="postgres"){
            const queryValidator = new PostgresValidator();
           return await queryValidator.validate(query, schema);
            
          }
          else if(dbType=="mysql"){
            const queryValidator = new SQLValidator();
            return  await queryValidator.validate(query, schema);
          }
          else{
             return {result: false, error: "for this db validation is not build yet"}
          }
          return {result: true, success: "everything working fine"}
}