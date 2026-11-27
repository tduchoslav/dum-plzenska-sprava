import { headers } from "next/headers";
import house from "../../resources/images/1fc8.webp";
import { getAuth } from "../lib/auth";
import { LoginForm, LogoutButton } from "./login-form";

export const dynamic = "force-dynamic";

export default async function Home() {
  const unavailable = process.env.VERCEL && process.env.DATA_SOURCE === "mock";
  const session = unavailable
    ? null
    : await getAuth().api.getSession({ headers: await headers() });

  return (
    <main
      className="flex min-h-screen items-center justify-center bg-cover bg-center px-4 py-10"
      style={{ backgroundImage: `linear-gradient(rgb(15 23 42 / 65%), rgb(15 23 42 / 65%)), url("${house.src}")` }}
    >
      <section className="w-full max-w-md rounded-3xl bg-white/95 p-8 shadow-2xl sm:p-10">
        <p className="text-xs font-bold tracking-[0.2em] text-teal-800 uppercase">Plzeňská 3229</p>
        <h1 className="mt-3 text-3xl font-bold tracking-tight text-slate-900">Správa bytového domu</h1>
        {session ? (
          <>
            <p className="mt-4 text-slate-600">Přihlášený uživatel: {session.user.name}</p>
            <LogoutButton />
          </>
        ) : (
          <>
            <p className="mt-4 text-slate-600">Přihlaste se ke správě domu.</p>
            {unavailable && (
              <p className="mt-4 text-sm text-amber-900" role="status">
                Přihlašování na Vercelu vyžaduje trvalou databázi; paměťový mock nestačí.
              </p>
            )}
            <LoginForm disabled={Boolean(unavailable)} />
          </>
        )}
      </section>
    </main>
  );
}
