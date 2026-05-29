import {Router} from 'express';
import {getBudget , getBudgetStatus , setBudget} from '../controllers/budgetController'
import authMiddleware from '../middleware/authmiddleware';


const BudgetRouters = Router();

BudgetRouters.get("/" , authMiddleware , getBudget);
BudgetRouters.post("/" , authMiddleware , setBudget);
BudgetRouters.get("/status", authMiddleware, getBudgetStatus );

export default BudgetRouters;
