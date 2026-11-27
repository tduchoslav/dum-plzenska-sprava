import pg from "pg";
import { setInitialAdminPassword } from "./admin-password.mjs";

const password = process.env.ADMIN_INITIAL_PASSWORD;
if (!password || password.length < 12 || password.length > 128) {
  throw new Error("ADMIN_INITIAL_PASSWORD musí obsahovat 12 až 128 znaků.");
}

if (process.env.DATA_SOURCE !== "supabase") {
  throw new Error("Nastavení hesla je určeno pouze pro DATA_SOURCE=supabase.");
}
if (!process.env.SUPABASE_DATABASE_URL) {
  throw new Error("Nastavte SUPABASE_DATABASE_URL.");
}
const database = new pg.Pool({ connectionString: process.env.SUPABASE_DATABASE_URL });

try {
  await setInitialAdminPassword(database, password);
  console.log("Heslo počátečního administrátora bylo nastaveno.");
} finally {
  await database.end();
}
