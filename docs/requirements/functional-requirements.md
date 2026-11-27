# Funkční požadavky

Tento dokument budeme postupně doplňovat a upřesňovat.

## Účel

Aplikace slouží ke správě bytového domu se třemi byty.

## Přihlašování a uživatelé

- Nepřihlášený návštěvník uvidí přihlašovací formulář s uživatelským jménem a heslem. Veřejná registrace ani veřejné žádosti o účet nebudou dostupné.
- Uživatele registruje a schvaluje administrátor. Vytvoření účtu administrátorem je způsobem schválení; sousedé o účet nežádají prostřednictvím aplikace.
- Aplikace bude podporovat role `admin` a `user` s možností pozdějšího rozšíření.
- Prvním administrátorem bude `tomas.duchoslav`. Lokální mock používá testovací heslo `mock-heslo`; pro Supabase se heslo nastaví jednorázově mimo zdrojový kód a chat.
- Uživatelské účty budou uložené v databázi. Hesla se nesmí ukládat v otevřené podobě.
- Ostatní oprávnění jednotlivých rolí je třeba upřesnit.

## Stránka po přihlášení

- Přihlášený uživatel uvidí menu: „Informace o domě“, „Nástěnka“, „Kontakty“ a „Události“.
- Obsah jednotlivých sekcí a jejich oprávnění zatím nejsou určeny.

## Vzhled

- Na pozadí přihlašovací i přihlášené stránky bude fotografie domu z `resources/images/1fc8.webp`.
- Navržený vzhled: čisté, světlé rozhraní s tmavým překrytím fotografie pro čitelnost, výrazným přihlašovacím panelem a jednoduchou navigací.
- Rozhraní má být použitelné na mobilu i počítači, s dobře čitelným kontrastem.

## Další uvedené oblasti

- Informace o důležitých opravách a termínech potřebných prací.
- Termíny úklidu.
- Informace o platbách a jejich termínech.

Podrobné chování těchto funkcí zatím není určeno.

## Odloženo

- Zobrazení stavu bankovního účtu a napojení na banku.

Technické řešení je popsáno v [technických požadavcích](technical-requirements.md).
