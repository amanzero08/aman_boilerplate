import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import * as schema from "./schema";

const connectionString =
  process.env.DATABASE_URL ?? "postgresql://postgres:postgres@127.0.0.1:54322/postgres";

// prepare: false diperlukan saat memakai Transaction pooler Supabase (port 6543)
export const client = postgres(connectionString, {
  prepare: false,
  max: process.env.VERCEL ? 5 : 10,
  connect_timeout: 10,
  idle_timeout: 20,
});

export const db = drizzle(client, { schema });

