//  Ye hogaya postgress import or firr usse pool krliya 
import { neon } from '@neondatabase/serverless';


// dotenv is used to fetch data from env file 
import dotenv from 'dotenv';
dotenv.config();

//this is a object 
const sql = neon(process.env.DATABASE_URL!);

export default sql;