import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import * as schema from "./schema";

const connectionString =
  process.env.DATABASE_URL ?? "postgresql://postgres:postgres@127.0.0.1:54322/postgres";

// prepare: false diperlukan saat memakai connection pooler Supabase; max: 1 di Vercel mencegah kehabisan pool
export const client = postgres(connectionString, {
  prepare: false,
  max: process.env.VERCEL ? 1 : 10,
});

export const db = drizzle(client, { schema });

