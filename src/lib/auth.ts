import { betterAuth } from "better-auth";
import { username } from "better-auth/plugins";
import { PGliteDialect, PostgresDialect } from "kysely";
import { Pool } from "pg";
import { getMockDatabase } from "./mock-database.ts";

function createAuth() {
  const secret = process.env.BETTER_AUTH_SECRET;
  const baseURL = process.env.BETTER_AUTH_URL;
  const source = process.env.DATA_SOURCE;

  if (!secret || secret.length < 32 || !baseURL) {
    throw new Error("Nastavte BETTER_AUTH_URL a BETTER_AUTH_SECRET (alespoň 32 znaků).");
  }
  const url = new URL(baseURL);
  if (
    url.protocol !== "https:" &&
    !(url.protocol === "http:" && ["localhost", "127.0.0.1"].includes(url.hostname))
  ) {
    throw new Error("BETTER_AUTH_URL musí používat HTTPS, mimo lokálního vývoje.");
  }

  let dialect: PGliteDialect | PostgresDialect;
  if (source === "mock") {
    if (process.env.VERCEL) {
      throw new Error("Přihlašování nelze provozovat s paměťovým mockem na Vercelu.");
    }
    dialect = new PGliteDialect({ pglite: getMockDatabase });
  } else if (source === "supabase") {
    const connectionString = process.env.SUPABASE_DATABASE_URL;
    if (!connectionString) {
      throw new Error("Nastavte SUPABASE_DATABASE_URL pro přihlašování.");
    }
    dialect = new PostgresDialect({
      pool: new Pool({ connectionString, max: 2 }),
    });
  } else {
    throw new Error("Nastavte DATA_SOURCE na mock nebo supabase.");
  }

  return betterAuth({
    baseURL,
    secret,
    database: { dialect, type: "postgres", schemaName: "app_auth" },
    emailAndPassword: { enabled: true, disableSignUp: true },
    advanced: { ipAddress: { ipAddressHeaders: [] } },
    user: {
      additionalFields: {
        role: { type: "string", input: false, defaultValue: "user" },
      },
    },
    rateLimit: {
      enabled: true,
      storage: "database",
      customRules: { "/sign-in/username": { window: 60, max: 5 } },
    },
    plugins: [username()],
  });
}

let auth: ReturnType<typeof createAuth> | undefined;

export function getAuth() {
  auth ??= createAuth();
  return auth;
}
