"use client";

import { createAuthClient } from "better-auth/react";
import { usernameClient } from "better-auth/client/plugins";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";

const authClient = createAuthClient({ plugins: [usernameClient()] });

export function LoginForm({ disabled = false }: { disabled?: boolean }) {
  const router = useRouter();
  const [message, setMessage] = useState("");
  const [pending, setPending] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const username = form.get("username");
    const password = form.get("password");
    if (typeof username !== "string" || typeof password !== "string") {
      setMessage("Vyplňte uživatelské jméno a heslo.");
      return;
    }

    setPending(true);
    setMessage("");
    try {
      const { error } = await authClient.signIn.username({ username, password });
      if (error) {
        setMessage(
          error.status === 429
            ? "Příliš mnoho pokusů. Zkuste to později."
            : error.status >= 500
              ? "Přihlášení je nyní nedostupné."
              : "Nesprávné uživatelské jméno nebo heslo.",
        );
        return;
      }
      router.refresh();
    } catch {
      setMessage("Nepodařilo se spojit se serverem.");
    } finally {
      setPending(false);
    }
  }

  return (
    <form onSubmit={submit} className="mt-8 space-y-5">
      <div>
        <label htmlFor="username" className="mb-2 block text-sm font-semibold text-slate-700">
          Uživatelské jméno
        </label>
        <input
          id="username"
          name="username"
          autoComplete="username"
          maxLength={30}
          disabled={disabled}
          required
          className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-slate-900 outline-none focus:border-teal-700 focus:ring-2 focus:ring-teal-700/30"
        />
      </div>
      <div>
        <label htmlFor="password" className="mb-2 block text-sm font-semibold text-slate-700">
          Heslo
        </label>
        <input
          id="password"
          name="password"
          type="password"
          autoComplete="current-password"
          maxLength={128}
          disabled={disabled}
          required
          className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-slate-900 outline-none focus:border-teal-700 focus:ring-2 focus:ring-teal-700/30"
        />
      </div>
      {message && <p role="alert" className="text-sm font-medium text-red-700">{message}</p>}
      <button
        type="submit"
        disabled={pending || disabled}
        className="w-full rounded-xl bg-teal-800 px-4 py-3 font-semibold text-white hover:bg-teal-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-800 disabled:opacity-60"
      >
        {pending ? "Přihlašování…" : "Přihlásit se"}
      </button>
    </form>
  );
}

export function LogoutButton() {
  const router = useRouter();
  const [message, setMessage] = useState("");

  async function signOut() {
    try {
      const { error } = await authClient.signOut();
      if (error) {
        setMessage("Odhlášení se nezdařilo.");
        return;
      }
      router.refresh();
    } catch {
      setMessage("Nepodařilo se spojit se serverem.");
    }
  }

  return (
    <div>
      <button type="button" onClick={signOut} className="mt-6 rounded-xl bg-teal-800 px-5 py-3 font-semibold text-white hover:bg-teal-900">
        Odhlásit se
      </button>
      {message && <p role="alert" className="mt-2 text-sm text-red-700">{message}</p>}
    </div>
  );
}
