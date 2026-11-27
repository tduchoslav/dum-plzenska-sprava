import { createClient } from "@supabase/supabase-js";

export const dynamic = "force-dynamic";

export default async function Home() {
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

  return (
    <main>
      <h1>{data.name}</h1>
    </main>
  );
}
