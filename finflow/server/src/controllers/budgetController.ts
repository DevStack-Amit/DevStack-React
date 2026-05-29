import {z} from  'zod';
import {Request, Response} from 'express'
import sql from '../db'
import dotenv from 'dotenv'
dotenv.config()

const setbudgetschema  = z.object({

    category : z.enum([
        "Food", "Transport", "Stay", "Health", "Entertainment", "Extras",
        "Salary", "Freelance", "Business", "Investment", "Other"
    ]),
    amount : z.number().positive({ message: "Amount must be positive" }),
    month : z.string()

})


export const setBudget = async(req: Request , res: Response): Promise<void> =>{
    const parseddata = setbudgetschema.safeParse(req.body);

    if(!parseddata.success){
        res.status(400).json({
            msg: "Provide data in required format",
            error : parseddata.error.issues.map(err => err.message)
        });
        return;
    }

    try{
        const userId = req.userId;
        const {category , amount , month } = parseddata.data

        const query = await sql `
        INSERT INTO budgets (user_id, category, amount, month)
        VALUES (${userId}, ${category}, ${amount}, ${month})
        ON CONFLICT (user_id, category, month)
        DO UPDATE SET amount = ${amount}
        RETURNING id, category, amount, month
        `
        
        res.status(201).json({
        msg: "Budget set successfully",
         budget: query[0]
        })
    }

    catch(e:unknown){
        const error = e as Error;
        console.log("Unable to set Budget" , error.message)
        res.status(500).json({
            message : "SERVER UNABLE TO PROCESS REQUEST"
        })
    }

}


export const getBudget = async(req: Request , res: Response): Promise<void> =>{
    const userid = req.userId;
    try{
        const query = await sql` SELECT * FROM budgets WHERE user_id = ${userid}`;

        res.status(200).json({
            msg:"Budgets Fetched Successfully ",
            budgets :query
        });
    }
    catch(e:unknown){
        const error = e as Error;
        console.error("Get Budgets Error:", error.message);
        res.status(500).json({ msg: "Internal server error" });
    }    

}

export const getBudgetStatus = async(req: Request , res: Response): Promise<void> =>{
    const userid = req.userId;
    try {
        const query = await sql`
                SELECT 
                b.category, b.amount as budget_amount, COALESCE(SUM(t.amount), 0) as spent,
                b.amount - COALESCE(SUM(t.amount), 0) as remaining
              FROM budgets b
              LEFT JOIN transactions t 
                ON t.user_id = b.user_id 
                AND t.category = b.category
                AND t.type = 'expense'
                AND DATE_TRUNC('month', t.date) = DATE_TRUNC('month', b.month::timestamp)
              WHERE b.user_id = ${userid}
              AND DATE_TRUNC('month', b.month::timestamp) = DATE_TRUNC('month', NOW())
              GROUP BY b.category, b.amount
        `
        res.status(200).json({
            msg:" Fetched status Successfully ",
            budgets :query
        });
    }
    catch(e:unknown){
        const error = e as Error;
        console.error("Budgets Status Error:", error.message);
        res.status(500).json({ msg: "Internal server error" });
    }   

}