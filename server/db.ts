import mysql, { type Pool } from 'mysql2/promise';
import { drizzle, type MySql2DrizzleConfig } from 'drizzle-orm/mysql2';
import * as schema from "@shared/schema";

if (!process.env.DATABASE_URL) {
  throw new Error(
    "DATABASE_URL must be set. Did you forget to provision a database?",
  );
}

export const pool: Pool = mysql.createPool(process.env.DATABASE_URL as string);
export const db = drizzle(pool, { schema, mode: 'default' } as MySql2DrizzleConfig<typeof schema>);