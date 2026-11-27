# dum-plzenska-sprava
Aplikace na spravu domu Plzenska 3229

## Lokální spuštění

Potřebujete Node.js 24 a pnpm 12.14.0. Docker ani vzdálená databáze nejsou pro vývoj s mockem potřeba.

```sh
pnpm install
```

V `.env.local` nastavte `DATA_SOURCE=mock`. Lokální PGlite databáze se při prvním spuštění vytvoří ze SQL migrací a uloží do `.data/mock-db`. Změny dat přežijí restart; adresář se neposílá do Gitu. Pak spusťte:

```sh
pnpm dev
```

Otevřete http://localhost:3000.

Produkční sestavení a kontrola typů:

```sh
pnpm build
pnpm typecheck
pnpm test
```

## Připojení k Supabase

Z počítače s povoleným přístupem k databázi:

```sh
pnpm exec supabase login
pnpm exec supabase link
pnpm exec supabase db push --remote
```

Při propojení vyberte vývojový projekt, nikoli produkci. Příkaz `db push` mění databázi propojeného projektu; před potvrzením vždy zkontrolujte cíl a seznam migrací. Migrace vytvoří tabulku s veřejně čitelným názvem domu. Do této tabulky neukládejte osobní ani neveřejné údaje.

V `.env.local` nastavte `DATA_SOURCE=supabase` a doplňte `SUPABASE_URL` a `SUPABASE_PUBLISHABLE_KEY` z vývojového projektu. Nepoužívejte secret ani service role key. Po změně konfigurace restartujte aplikaci. Při chybě připojení se aplikace nepřepne automaticky na mock.

## Nasazení

Migrace jsou verzované v `supabase/migrations/`. Nasazení aplikace na Vercel je nespouští. Pro testovací mock na Vercelu nastavte `DATA_SOURCE=mock` a `MOCK_DB_STORAGE=memory`. Paměťová data jsou dočasná a nejsou sdílená mezi instancemi; nehodí se pro skutečný provoz.

Pro Supabase před nasazením aplikujte migrace na příslušném projektu a ve Vercelu nastavte `DATA_SOURCE=supabase`, `SUPABASE_URL` a `SUPABASE_PUBLISHABLE_KEY` pro každé prostředí. Vývoj a produkce mají používat oddělené projekty.

Lokální PGlite není kompletní Supabase: ověření přihlášení a zabezpečení pomocí RLS je nutné provést proti Supabase.
