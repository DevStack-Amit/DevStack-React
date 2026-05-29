// as now we are inside ts project import can be done like this way 
import express from 'express';

import cors from 'cors'; 
// our react frontend and backend runs on different ports for making them interact correctly we use cores features 

import dotenv from 'dotenv'; // same as told in db.js
import AuthRouters from "./routes/auth";
import TransactionRouters from './routes/transactions';
import DashboardRouters from './routes/dashboard';
import BudgetRouters from './routes/budgets';

import sql from './db'; // ye pool ko import krliya mtlb requests of users 

dotenv.config();

const app = express(); // this is for creating object for calling
const PORT = process.env.PORT || 5000; // port no. fetched from env or 5000
app.use(express.json()); // to fetch json data and use
app.use('/api/v1/auth', AuthRouters)
app.use('/api/v1/transactions' , TransactionRouters);
app.use('/api/v1/budgets', BudgetRouters)
app.use('/api/v1/dashboard', DashboardRouters)
app.use(cors()); //????

// this route tells us about health of the server when we call get request on health route 
app.get('/health', async (req, res) => {
  try {
    await sql`SELECT 1`;  // bss puchta h are you alive db 
    res.json({ msg: 'Server is running and DB is connected' }); // provide comment ki run kr rha h 
  } catch (error) {
    console.log('DB Error:', error);
    res.status(500).json({ msg: 'DB connection failed' }); // 500 status code is returned 
  }
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});