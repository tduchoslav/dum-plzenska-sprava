# dum-plzenska-sprava
Aplikace na spravu domu Plzenska 3229

## Lokální spuštění

Potřebujete Node.js 24, pnpm 12.14.0 a samostatný vývojový projekt Supabase. Docker není potřeba.

```sh
pnpm install
pnpm exec supabase login
pnpm exec supabase link
pnpm exec supabase db push --remote
```

Při propojení vyberte vývojový projekt, nikoli produkci. Migrace vytvoří tabulku s veřejně čitelným názvem domu. Do této tabulky neukládejte osobní ani neveřejné údaje. Příkaz `db push` mění databázi propojeného projektu; před potvrzením vždy zkontrolujte cíl a seznam migrací.

Zkopírujte `.env.example` do `.env.local` a doplňte Project URL a publishable key z vývojového projektu Supabase. Nepoužívejte secret ani service role key. Pak spusťte:

```sh
pnpm dev
```

Otevřete http://localhost:3000.

Produkční sestavení a kontrola typů:

```sh
pnpm build
pnpm typecheck
```

## Nasazení

Migrace jsou verzované v `supabase/migrations/`. Nasazení aplikace na Vercel je nespouští. Před nasazením aplikace nejprve použijte migrace na příslušném projektu Supabase a ve Vercelu nastavte `SUPABASE_URL` a `SUPABASE_PUBLISHABLE_KEY` pro dané prostředí. Vývoj a produkce mají používat oddělené projekty.
