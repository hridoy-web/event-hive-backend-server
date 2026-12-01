import { pool, type DbExecutor } from '../../config/db.ts';
import type { UserRole } from '../../types/express.d.ts';
import type { RegisteredUser } from './auth.types.ts';

export interface UserRecord extends RegisteredUser {
  password: string;
}

export interface CreateUserParams {
  name: string;
  email: string;
  password: string;
  role: UserRole;
}

// Fetch user with hash for login
export const findUserByEmail = async (
  email: string,
  db: DbExecutor = pool
): Promise<UserRecord | null> => {
  const query = `
    SELECT id, name, email, password, role, created_at, updated_at
    FROM users
    WHERE email = $1
    LIMIT 1
  `;

  const result = await db.query<UserRecord>(query, [email]);
  return result.rows[0] ?? null;
};

// Insert new user without returning password
export const createUser = async (
  data: CreateUserParams,
  db: DbExecutor = pool
): Promise<RegisteredUser> => {
  const query = `
    INSERT INTO users (name, email, password, role)
    VALUES ($1, $2, $3, $4)
    RETURNING id, name, email, role, created_at, updated_at
  `;

  const values = [data.name, data.email, data.password, data.role];
  const result = await db.query<RegisteredUser>(query, values);

  return result.rows[0]!;
};