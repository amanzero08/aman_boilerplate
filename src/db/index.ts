import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import * as schema from "./schema";

const connectionString =
  process.env.DATABASE_URL ?? "postgresql://postgres:postgres@127.0.0.1:54322/postgres";

// prepare: false diperlukan saat memakai connection pooler Supabase
export const client = postgres(connectionString, { prepare: false });

export const db = drizzle(client, { schema });

