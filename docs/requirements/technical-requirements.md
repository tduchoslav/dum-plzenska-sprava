# Technické požadavky

- Aplikace bude webová.
- Poběží na Node.js a bude používat Next.js.
- Aplikace bude napsaná v TypeScriptu.
- Bude využívat serverovou i klientskou část.
- Pro správu aplikace a závislostí bude používat pnpm.
- Pro stylování rozhraní bude používat Tailwind CSS.
- Projekt bude mít jednotná pravidla formátování a kontroly kódu. Navržené nástroje jsou Prettier a ESLint; jejich konfiguraci a pokyny pro psaní kódu je třeba doplnit při implementaci.

## Provoz a data

- Aplikace má být dostupná na webu, pokud možno zdarma a s jednoduchým provozem.
- Pro hosting je doporučený Vercel, pro databázi PostgreSQL na Supabase. Výběr zatím není definitivně schválený.
- Před nasazením je třeba ověřit, zda zamýšlené použití odpovídá podmínkám bezplatných tarifů.
- Aplikace bude pracovat s databází a umožní přihlašování uživatelů. Supabase nabízí databázi i službu pro přihlašování.
- Při návrhu je třeba zabezpečit osobní a finanční údaje a nastavit přístupová oprávnění.
- Pro databázi se doporučuje vybrat region v EU a zajistit vlastní zálohování.
- Bezplatný Supabase projekt může být po týdnu nízké aktivity pozastaven; obnovuje se ručně. Limity a podmínky služeb se mohou měnit.

## Návrh práce s databází

- Vývoj proběhne bez Dockeru. Aplikace umožní přepínat mezi lokálními mock daty a Supabase pomocí `DATA_SOURCE`.
- Mock používá lokální PGlite databázi bez síťového připojení. Testovací data se uchovávají na disku mezi spuštěními a neukládají se do repozitáře.
- PGlite používá stejné SQL migrace, ale nenahrazuje ověření přihlašování a oprávnění v Supabase. Mock na Vercelu běží jen v paměti, s dočasnými daty nesdílenými mezi instancemi.
- Po přepnutí na Supabase se lokální aplikace připojí k samostatnému vývojovému projektu v cloudu, oddělenému od produkce.
- Struktura databáze a její změny budou ve verzovaných SQL migracích v `supabase/migrations/`; volitelná testovací data v `supabase/seed.sql`.
- Lokální aplikace bude používat lokální proměnné prostředí s údaji vývojového projektu. Testovací data nebudou obsahovat skutečné osobní údaje.
- Migrace se nejprve použijí a ověří ve vývojovém projektu Supabase; teprve poté se nasadí do produkce. Správa migrací musí fungovat bez lokálního Dockeru.
- Nasazená aplikace na Vercelu bude používat samostatnou vzdálenou Supabase databázi. Připojovací údaje budou v nastavení prostředí Vercelu, nikoli v repozitáři.
- Nasazení aplikace a migrací jsou oddělené kroky; způsob nasazování migrací a oddělení testovacího prostředí od produkce je třeba upřesnit.

## Odloženo

- SMTP a odesílání e-mailů, například pozvánek a obnovy hesla, se zatím neřeší. Pro tyto funkce bude později potřeba vyřešit poskytovatele e-mailů.
- Napojení na banku a zobrazení stavu bankovního účtu se zatím neřeší.

## Přihlašování

Přihlašování používá Better Auth nad lokální PGlite nebo PostgreSQL na Supabase. Lokální mock automaticky nastaví testovací heslo, pokud účet zatím nemá heslo; existující heslo nepřepisuje. Pro Supabase se prvotní heslo administrátora nastavuje jednorázově mimo repozitář. Správa dalších uživatelů zatím není implementovaná.

Přihlašování není dostupné na Vercelu s paměťovým mockem, protože ten nesdílí sessions mezi instancemi. Připojení přihlašování k Supabase je třeba ověřit na počítači s přístupem k databázi.
