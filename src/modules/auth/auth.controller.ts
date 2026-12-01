import { ApiError } from "../../utils/ApiError.ts";
import { findUserByEmail } from "./auth.repository.ts";
import type { RegisteredUser, SignupInput } from "./auth.types.ts";


export const signup = async(payload: SignupInput): Promise<RegisteredUser> =>{

    const existingUser = await findUserByEmail(payload.email);

    if(existingUser){
        throw new ApiError()
    }
}