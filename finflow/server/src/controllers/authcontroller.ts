import {z} from 'zod'
import {Request, Response} from 'express'
import bcrypt from 'bcrypt'
import jwt from 'jsonwebtoken'
import sql from '../db'
import dotenv from 'dotenv'
dotenv.config()

const signupSchema = z.object({
    name: z.string().trim().min(3).max(100),
    email : z.string().trim().email().min(3).max(100),

    password: 
    z.string()
    .min(8, { message: "Length of your password is less than 8" })
    .max(20, { message: "Length of your password is more than 20" })
    .refine((pw) => /[A-Z]/.test(pw), { message: "No uppercase letter present" })
    .refine((pw) => /[a-z]/.test(pw), { message: "No lowercase letter present" })
    .refine((pw) => /[0-9]/.test(pw), { message: "No integer value present" })
    .refine((pw) => /[!@#$%^&*]/.test(pw), { message: "No special character present" }),

    phone : z.string().regex(/^[0-9]{10}$/, { message: "Invalid phone number" }).optional(),
    occupation : z.string().trim().optional()
})


const loginSchema = z.object({
    email : z.string().trim().email().min(3).max(100),

    password: z.string().min(1, { message: "Password is required" })
})


export const signup = async( req: Request, res: Response ) : Promise<void> => { // promise void provide type security as express handlers dont return anything not response 
    const parseddata = signupSchema.safeParse(req.body);

    if(!parseddata.success){ // here we checked whether data is correctly parsed by zod schema defined above

        res.status(400).json({
            msg:"Validation Failed",
            errors: parseddata.error.issues.map(err => err.message)
        });
        return;
    }

    const {name , email , password , phone , occupation } = parseddata.data; // fetches data from the given details 


    try{
        const existing = await sql`SELECT id FROM users WHERE email = ${email}`; // checks for duplicate emails if there are any 

        if(existing.length >0){
            res.status(409).json({msg : "User already exists with this email "});
            return;
        }
        const hashedpass = await bcrypt.hash(password,5); // hash password with salt as 5 

        // inserts data inside the attached database as sql is imported from db.ts
        const newUser = await sql` 
            INSERT INTO users (name, email, password, phone, occupation)
            VALUES (${name}, ${email}, ${hashedpass}, ${phone}, ${occupation})
            RETURNING id, name, email
        `;

        //just after sign up we return them a token so that they can login which work for 7 days
        
        
        res.status(201).json({
        msg: "Signup successful",
        user: {
            id: newUser[0].id,
            name: newUser[0].name,
            email: newUser[0].email
        }
        });
    }
    catch(e:unknown){
        const error = e as Error

        console.error("Database Error:", error.message);

        res.status(500).json({
            msg : "User already exist or database error"
        });    
    }
}

export const Signin = async(req: Request , res: Response): Promise<void>=>{
    const parseddata = loginSchema.safeParse(req.body);

    if(!parseddata.success){ // here we checked whether data is correctly parsed by zod schema defined above
        res.status(400).json({
            msg:"Validation Failed",
            errors: parseddata.error.issues.map(err => err.message)
        });
        return;
    }
    try{
    const {email , password} = parseddata.data;

    const verified = await sql`SELECT id,password , name , email FROM users WHERE email = ${email}`

    if(verified.length <= 0){
            res.status(400).json({msg : " User doesn't exist first Sign up"});
            return;
    }
    

    const dcryptedpass = await bcrypt.compare(password , verified[0].password);

    if(dcryptedpass){
            const token = jwt.sign(
            { id: verified[0].id },
            process.env.JWT_SECRET!,
            { expiresIn: '15m' }  // third argument is optional of expired in
            )

            res.json({
                msg: "Login successful",
                token,
                user: {
                    id: verified[0].id,
                    name: verified[0].name,
                    email: verified[0].email
                }
            })
    }
    else {
        res.status(401).json({ msg: "Incorrect password" })
    }
    

    }

    catch(e:unknown){
        const error  = e as Error;
        console.error("Signin Error:", error.message);
        res.status(500).json({
            msg:  "Internal server error"
        })
        
    }
    
        
    
}

