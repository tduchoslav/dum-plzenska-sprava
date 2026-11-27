import { PGlite } from "@electric-sql/pglite";
import { mkdir, readFile, readdir } from "node:fs/promises";
import path from "node:path";

const globalForMock = globalThis as typeof globalThis & {
  mockDatabase?: Promise<PGlite>;
};

export async function openMockDatabase(dataDir?: string): Promise<PGlite> {
  if (dataDir) {
    await mkdir(path.dirname(dataDir), { recursive: true });
  }

  const db = await PGlite.create(dataDir);

  try {
    await db.exec(`
      DO $$
      BEGIN
        IF NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'anon') THEN
          CREATE ROLE anon NOLOGIN;
        END IF;
        IF NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'authenticated') THEN
          CREATE ROLE authenticated NOLOGIN;
        END IF;
      END
      $$;
      CREATE SCHEMA IF NOT EXISTS mock_internal;
      CREATE TABLE IF NOT EXISTS mock_internal.migrations (
        filename text PRIMARY KEY
      );
    `);

    const directory = path.join(process.cwd(), "supabase", "migrations");
    const files = (await readdir(directory))
      .filter((name) => /^\d+_.+\.sql$/.test(name))
      .sort();

    if (files.length === 0) {
      throw new Error("Nebyly nalezeny žádné databázové migrace.");
    }

    for (const filename of files) {
      const applied = await db.query(
        "SELECT 1 FROM mock_internal.migrations WHERE filename = $1",
        [filename],
      );

      if (applied.rows.length === 0) {
        const sql = await readFile(path.join(directory, filename), "utf8");
        await db.transaction(async (tx) => {
          await tx.exec(sql);
          await tx.query(
            "INSERT INTO mock_internal.migrations (filename) VALUES ($1)",
            [filename],
          );
        });
      }
    }

    return db;
  } catch (error) {
    await db.close();
    throw error;
  }
}

export function getMockDatabase(): Promise<PGlite> {
  const storage = process.env.MOCK_DB_STORAGE;

  if (storage && storage !== "memory" && storage !== "file") {
    throw new Error("Nastavte MOCK_DB_STORAGE na file nebo memory.");
  }

  if (process.env.VERCEL && storage !== "memory") {
    throw new Error(
      "Na Vercelu nastavte MOCK_DB_STORAGE=memory nebo použijte Supabase.",
    );
  }

  const dataDir =
    storage === "memory"
      ? undefined
      : path.join(process.cwd(), ".data", "mock-db");
  globalForMock.mockDatabase ??= openMockDatabase(dataDir).catch((error) => {
    delete globalForMock.mockDatabase;
    throw error;
  });
  return globalForMock.mockDatabase;
}
