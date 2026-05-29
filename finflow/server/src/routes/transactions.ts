import {Router} from 'express';
import {addtransaction , gettransactions , deletetransaction} from '../controllers/transactioncontroller'
import authMiddleware from '../middleware/authmiddleware';


const TransactionRouters = Router();

TransactionRouters.get("/" , authMiddleware , gettransactions);
TransactionRouters.post("/" , authMiddleware , addtransaction);
TransactionRouters.delete("/:id", authMiddleware, deletetransaction);
export default TransactionRouters;
