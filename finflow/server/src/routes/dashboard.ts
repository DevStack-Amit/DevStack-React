import {Router} from 'express';
import {getDashboard } from '../controllers/dashboard';
import authMiddleware from '../middleware/authmiddleware';


const DashboardRouters = Router();

DashboardRouters.get("/" , authMiddleware , getDashboard);
export default DashboardRouters;
