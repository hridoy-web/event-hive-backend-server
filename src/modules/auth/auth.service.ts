import bcrypt from 'bcrypt';
import { HTTP_STATUS } from "../../constants/httpStatus.ts";
import { ApiError } from "../../utils/ApiError.ts";
import { createUser, findUserByEmail } from "./auth.repository.ts";
import type { LoginInput, LoginResponse, RegisteredUser, SignupInput } from "./auth.types.ts";
import { signToken } from '../../utils/jwt.ts';

const SALT_ROUNDS = 10;

// user register
export const signup = async (payload: SignupInput): Promise<RegisteredUser> => {
    const existingUser = await findUserByEmail(payload.email);

    if (existingUser) {
        throw new ApiError(HTTP_STATUS.CONFLICT, 'Email is already registered');
    };

    const hashedPassword = await bcrypt.hash(payload.password, SALT_ROUNDS);

    return createUser({
        name: payload.name,
        email: payload.email,
        password: hashedPassword,
        role: payload.role
    });
};

// user login
export const login = async (payload: LoginInput): Promise<LoginResponse> => {

    const user = await findUserByEmail(payload.email);

    if (!user) {
        throw new ApiError(HTTP_STATUS.UNAUTHORIZED, 'Invalid email or password');
    };

    const isPasswordValid = await bcrypt.compare(payload.password, user.password);

    if (!isPasswordValid) {
        throw new ApiError(HTTP_STATUS.UNAUTHORIZED, 'Invalid email or password');
    };

    const token = signToken({
        id: user.id,
        role: user.role,
    });

    return {
        token,
        user: {
            id: user.id,
            name: user.name,
            email: user.email,
            role: user.role
        },
    };
};
