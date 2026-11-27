import assert from "node:assert/strict";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterEach, test } from "node:test";
import { getBuildingName } from "../src/lib/building.ts";
import { openMockDatabase } from "../src/lib/mock-database.ts";

const originalEnv = { ...process.env };
const originalFetch = globalThis.fetch;

afterEach(() => {
  process.env = { ...originalEnv };
  globalThis.fetch = originalFetch;
});

test("mock source reads the initialized database without contacting Supabase", async () => {
  process.env.DATA_SOURCE = "mock";
  process.env.MOCK_DB_STORAGE = "memory";
  delete process.env.SUPABASE_URL;
  delete process.env.SUPABASE_PUBLISHABLE_KEY;
  globalThis.fetch = () => {
    throw new Error("Mock source must not call the network");
  };

  assert.equal(await getBuildingName(), "sprava bytoveho domu Plzenska 3229");
});

test("mock database applies migrations and persists changes across restarts", async () => {
  const directory = await mkdtemp(path.join(tmpdir(), "plzenska-pglite-"));
  const dataDir = path.join(directory, "missing-parent", "mock-db");
  try {
    let db = await openMockDatabase(dataDir);
    try {
      const initial = await db.query("SELECT name FROM public.building WHERE id = 1");
      assert.equal(initial.rows[0].name, "sprava bytoveho domu Plzenska 3229");
      await db.query("UPDATE public.building SET name = $1 WHERE id = 1", [
        "Změněný název",
      ]);
      await db.query(
        `UPDATE app_auth.account SET password = $1
         WHERE "providerId" = 'credential' AND "accountId" = 'initial-admin'`,
        ["existing-password-hash"],
      );
    } finally {
      await db.close();
    }

    db = await openMockDatabase(dataDir);
    try {
      const saved = await db.query("SELECT name FROM public.building WHERE id = 1");
      assert.equal(saved.rows[0].name, "Změněný název");
      const admin = await db.query(
        `SELECT password FROM app_auth.account
         WHERE "providerId" = 'credential' AND "accountId" = 'initial-admin'`,
      );
      assert.equal(admin.rows[0].password, "existing-password-hash");
    } finally {
      await db.close();
    }
  } finally {
    await rm(directory, { recursive: true, force: true });
  }
});

test("missing or invalid data source fails explicitly", async () => {
  delete process.env.DATA_SOURCE;
  await assert.rejects(getBuildingName(), /DATA_SOURCE/);
  process.env.DATA_SOURCE = "invalid";
  await assert.rejects(getBuildingName(), /DATA_SOURCE/);
});

test("Supabase source reads the returned building name", async () => {
  process.env.DATA_SOURCE = "supabase";
  process.env.SUPABASE_URL = "http://localhost:54321";
  process.env.SUPABASE_PUBLISHABLE_KEY = "test-key";
  globalThis.fetch = async (url) => {
    assert.match(String(url), /\/rest\/v1\/building\?/);
    return new Response(JSON.stringify({ name: "Dům z databáze" }), {
      status: 200,
      headers: { "content-type": "application/json" },
    });
  };

  assert.equal(await getBuildingName(), "Dům z databáze");
});

test("Supabase source reports missing configuration and database errors", async () => {
  process.env.DATA_SOURCE = "supabase";
  delete process.env.SUPABASE_URL;
  delete process.env.SUPABASE_PUBLISHABLE_KEY;
  await assert.rejects(getBuildingName(), /SUPABASE_URL/);

  process.env.SUPABASE_URL = "http://localhost:54321";
  process.env.SUPABASE_PUBLISHABLE_KEY = "test-key";
  globalThis.fetch = async () =>
    new Response(JSON.stringify({ message: "Database unavailable" }), {
      status: 400,
      headers: { "content-type": "application/json" },
    });
  await assert.rejects(getBuildingName(), /Database unavailable/);
});

test("Supabase source rejects an empty building name", async () => {
  process.env.DATA_SOURCE = "supabase";
  process.env.SUPABASE_URL = "http://localhost:54321";
  process.env.SUPABASE_PUBLISHABLE_KEY = "test-key";
  globalThis.fetch = async () =>
    new Response(JSON.stringify({ name: " " }), {
      status: 200,
      headers: { "content-type": "application/json" },
    });

  await assert.rejects(getBuildingName(), /neplatný/);
});
