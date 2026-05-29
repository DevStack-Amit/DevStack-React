import {z} from  'zod';
import {Request, Response} from 'express'
import sql from '../db'
import dotenv from 'dotenv'
dotenv.config()


const addtransac = z.object({
    title: z.string().trim().min(3).max(100),
    amount: z.number().positive({ message: "Amount must be positive" }),

    type: z.enum(["income", "expense"]),

    category: z.enum([
    "Food", "Transport", "Stay", "Health", "Entertainment", "Extras",
    "Salary", "Freelance", "Business", "Investment", "Other"
    ]),
    description : z.string().trim().optional(),
    date:z.string(),
})

export const addtransaction = async(req: Request , res: Response): Promise<void>=>{
    const parseddata = addtransac.safeParse(req.body);
    if(!parseddata.success){
        res.status(400).json({
            msg:"Validation Failed",
            error : parseddata.error.issues.map(err => err.message)
        });
        return;
    }

    const userId = req.userId;

    const{title , amount ,type , category , description , date} = parseddata.data;
try{
    const query = await sql`INSERT INTO transactions (user_id, title, amount, type, category, description, date)
      VALUES (${userId}, ${title}, ${amount}, ${type}, ${category}, ${description}, ${date})
      RETURNING id, title, amount, type, category, date`;

    res.status(201).json({
        msg:"Added the Transaction Successfully ",
        transaction :query[0]
    });
}
    catch(e:unknown){
        const error = e as Error;
        console.error("Add Transaction Error:", error.message);
        res.status(500).json({msg : "Internal server error"});
    }   
}



export const gettransactions= async (req: Request , res: Response): Promise<void>=>{
    const userid = req.userId;
    try{
        const query = await sql` SELECT * FROM transactions WHERE user_id = ${userid}`;

        res.status(200).json({
            msg:"Transaction Fetched Successfully ",
            transaction :query
        });
    }
    catch(e:unknown){
        const error = e as Error;
        console.error("Get Transactions Error:", error.message);
        res.status(500).json({ msg: "Internal server error" });
    }    
}

export const deletetransaction = async(req: Request , res: Response): Promise<void> => {
    const {id} = req.params;
    const userid = req.userId;
try{
    const query = await sql`DELETE FROM transactions WHERE id = ${id} AND user_id = ${userid} RETURNING id`;
    console.log("Deleting id:", id)
    console.log("User id:", userid)
    if (query.length === 0) {
    res.status(404).json({ msg: "Transaction not found" })
        return
    }

    res.status(200).json({
        msg: "Transactions successfully deleted",

    });
}
catch(e : unknown){
    const error = e as Error;
    console.log("Unable to delete : ", error.message)
    res.status(500).json({msg:"Internal server error"});

}
}