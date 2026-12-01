import { Router } from "express";
import { validate } from "../../middlewares/validate.middleware.ts";
import { loginSchema, signupSchema } from "./auth.validation.ts";
import { loginHandler, signupHandler } from "./auth.controller.ts";

const authRouter = Router();

// Register Endpoints 
authRouter.post('/signup', validate(signupSchema), signupHandler)
authRouter.post('/login', validate(loginSchema), loginHandler)

export default authRouter;