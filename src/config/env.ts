import process from 'node:process';

const { DATABASE_URL, JWT_SECRET } = process.env;

if (!DATABASE_URL || !JWT_SECRET) {
    throw new Error('Missing DATABASE_URL or JWT_SECRET in .env');
}

export const env = {
    NODE_ENV: process.env.NODE_ENV || 'development',
    PORT: Number(process.env.PORT) || 5000,
    DATABASE_URL,
    JWT_SECRET,
    JWT_EXPIRES_IN: process.env.JWT_EXPIRES_IN || '7d'
}