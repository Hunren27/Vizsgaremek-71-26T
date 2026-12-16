import { z } from 'zod';

// Every environment variable the backend needs, with its type and default value.
// The rest of the code reads `config`, never process.env directly.
const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.coerce.number().int().positive().default(8080),
  DB_HOST: z.string().min(1),
  DB_PORT: z.coerce.number().int().positive().default(3306),
  DB_NAME: z.string().min(1),
  DB_USER: z.string().min(1),
  DB_PASSWORD: z.string(),
  DB_CONNECTION_LIMIT: z.coerce.number().int().positive().default(10),
  DEV_CRUD_TOKEN: z.string().regex(/^[A-Za-z0-9._~-]{32,}$/).or(z.literal('')).optional(),
});

const parsed = envSchema.safeParse(process.env);

// Fail fast: a missing variable stops the app at start-up with a clear message,
// instead of failing later at the first database query.
if (!parsed.success) {
  const problems = parsed.error.issues.map((issue) => `  ${issue.path.join('.')}: ${issue.message}`);
  console.error(`Invalid environment variables:\n${problems.join('\n')}`);
  process.exit(1);
}

const env = parsed.data;

export const config = Object.freeze({
  env: env.NODE_ENV,
  port: env.PORT,
  devCrudToken: env.DEV_CRUD_TOKEN,
  db: Object.freeze({
    host: env.DB_HOST,
    port: env.DB_PORT,
    name: env.DB_NAME,
    user: env.DB_USER,
    password: env.DB_PASSWORD,
    connectionLimit: env.DB_CONNECTION_LIMIT,
  }),
});
