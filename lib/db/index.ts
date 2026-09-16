import { drizzle } from "drizzle-orm/neon-http";
import { neon } from "@neondatabase/serverless";
import * as schema from "./schema"; // Ensure your schema is passed here

// Use the unpooled URL for stateless neon-http execution
const sql = neon(process.env.DATABASE_URL_UNPOOLED!);

export const db = drizzle({ client: sql, schema });
