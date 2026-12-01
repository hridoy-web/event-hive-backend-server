import type { Request, Response } from "express";
import type { LoginInput, SignupInput } from "./auth.types.ts";
import * as authService from './auth.service.ts';
import { sendResponse } from "../../utils/sendResponse.ts";
import { HTTP_STATUS } from "../../constants/httpStatus.ts";

// handle user signup http request 
export const signupHandler = async (req: Request, res: Response): Promise<void> => {

    const payload = req.body as SignupInput;
    const user = await authService.signup(payload)

    sendResponse(res, HTTP_STATUS.CREATED, 'User registered successfully', user);
};

// handle user login HTTP request 
export const loginHandler = async (req: Request, res: Response): Promise<void> => {

    const payload = req.body as LoginInput;
    const result = await authService.login(payload);

    sendResponse(res, HTTP_STATUS.OK, 'Login Successful', result);
};