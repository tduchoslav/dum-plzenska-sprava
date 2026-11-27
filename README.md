# dum-plzenska-sprava
Aplikace na spravu domu Plzenska 3229

## Lokální spuštění

Potřebujete Node.js 24 a pnpm 12.14.0. Docker ani vzdálená databáze nejsou pro vývoj s mockem potřeba.

```sh
pnpm install
```

V `.env.local` nastavte `DATA_SOURCE=mock`. Lokální PGlite databáze se při prvním spuštění vytvoří ze SQL migrací a uloží do `.data/mock-db`. Změny dat přežijí restart; adresář se neposílá do Gitu.

Pro přihlášení do `.env.local` přidejte `BETTER_AUTH_URL=http://localhost:3000` a `BETTER_AUTH_SECRET` s náhodnou hodnotou alespoň 32 znaků. Náhodnou hodnotu lze vytvořit pomocí `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`. Tajnou hodnotu neposílejte do chatu ani neukládejte do repozitáře.

Lokální mock vytvoří účet `tomas.duchoslav` s testovacím heslem `mock-heslo`, uloženým jako hash. Již nastavené heslo nepřepisuje. Toto veřejně známé heslo používejte pouze pro lokální vývoj. Správa dalších uživatelů zatím není implementovaná.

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

V `.env.local` nastavte `DATA_SOURCE=supabase` a doplňte `SUPABASE_URL` a `SUPABASE_PUBLISHABLE_KEY` z vývojového projektu. Přihlašování navíc vyžaduje serverový `SUPABASE_DATABASE_URL` pro PostgreSQL, oddělený od veřejného klíče. Připojovací řetězec udržujte v tajnosti. Po změně konfigurace restartujte aplikaci. Při chybě připojení se aplikace nepřepne automaticky na mock.

## Nasazení

Migrace jsou verzované v `supabase/migrations/`. Nasazení aplikace na Vercel je nespouští. Pro testovací mock na Vercelu nastavte `DATA_SOURCE=mock` a `MOCK_DB_STORAGE=memory`. Přihlašování je v tomto režimu vypnuté: paměťová data nejsou sdílená mezi instancemi.

Pro Supabase před nasazením aplikujte migrace na příslušném projektu a ve Vercelu nastavte `DATA_SOURCE=supabase`, `SUPABASE_DATABASE_URL`, `BETTER_AUTH_URL` a `BETTER_AUTH_SECRET` pro každé prostředí. `BETTER_AUTH_URL` musí být veřejná HTTPS adresa příslušného nasazení. Testovací heslo se v Supabase nenastavuje. Heslo prvního administrátora nastavte jednorázově příkazem `pnpm bootstrap-admin` z počítače s povoleným databázovým přístupem a s proměnnými `DATA_SOURCE=supabase`, `SUPABASE_DATABASE_URL` a `ADMIN_INITIAL_PASSWORD` (12 až 128 znaků). Heslo ani připojovací řetězec neposílejte do chatu ani neukládejte do repozitáře. Vývoj a produkce mají používat oddělené projekty. Připojení k Supabase zatím nebylo ověřeno.

Lokální PGlite není kompletní Supabase: ověření přihlášení a zabezpečení pomocí RLS je nutné provést proti Supabase.
