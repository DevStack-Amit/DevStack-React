import jwt from 'jsonwebtoken'
import { Request, Response, NextFunction } from 'express'

// yaha express request type ko extend krliya taki userid property use kr paye 

declare global {
  namespace Express {
    interface Request {
      userId?: string
    }
  }
}

function authMiddleware(req: Request, res: Response, next: NextFunction): void {
  try {

    const authHeader = req.headers.authorization
    
    const token = authHeader?.split(' ')[1] // bearer jo add kiya tha vo remove krke 1 index ki value utha li 

  
    if (!token) {// agar token available hi na ho then signin kro 
      res.status(401).json({ msg: "Please signin first" })
      return
    }

// yaha token decode krke jwt authenticate kiya hai 
    const decoded = jwt.verify(token, process.env.JWT_SECRET!) as { id: string }

    // attach userId to request so controllers can use it
    req.userId = decoded.id
    next()

  }
   catch (e: unknown) {
    // agar shi nhi h to jwt token catch m ajayega call 
    const error = e as Error

    console.error("Auth error:", error.message)

    res.status(401).json({ msg: "Authentication failed, please signin again" })
  }
}

export default authMiddleware