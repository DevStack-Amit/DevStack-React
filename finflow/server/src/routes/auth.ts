import {Router} from 'express';
import { signup, Signin  } from '../controllers/authcontroller'



const AuthRouters = Router();
AuthRouters.post("/signup", signup);
AuthRouters.post("/signin", Signin);

export default AuthRouters