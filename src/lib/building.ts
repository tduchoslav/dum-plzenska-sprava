import { createClient } from "@supabase/supabase-js";
import { getMockDatabase } from "./mock-database.ts";

export async function getBuildingName(): Promise<string> {
  const source = process.env.DATA_SOURCE;

  if (source === "mock") {
    const db = await getMockDatabase();
    const result = await db.query<{ name: string }>(
      "SELECT name FROM public.building WHERE id = $1",
      [1],
    );
    const name = result.rows[0]?.name;

    if (typeof name !== "string" || !name.trim()) {
      throw new Error("Název domu v mock databázi chybí nebo je neplatný.");
    }

    return name;
  }

  if (source !== "supabase") {
    throw new Error("Nastavte DATA_SOURCE na mock nebo supabase.");
  }

  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_PUBLISHABLE_KEY;

  if (!url || !key) {
    throw new Error("Nastavte SUPABASE_URL a SUPABASE_PUBLISHABLE_KEY.");
  }

  const supabase = createClient(url, key, {
    auth: { persistSession: false },
  });
  const { data, error } = await supabase
    .from("building")
    .select("name")
    .eq("id", 1)
    .single();

  if (error) {
    throw new Error(`Načtení názvu domu selhalo: ${error.message}`);
  }

  if (!data || typeof data.name !== "string" || !data.name.trim()) {
    throw new Error("Název domu v databázi chybí nebo je neplatný.");
  }

  return data.name;
}
