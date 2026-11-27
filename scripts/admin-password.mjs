import { randomUUID } from "node:crypto";
import { hashPassword } from "better-auth/crypto";

export async function setInitialAdminPassword(database, password) {
  if (!password || password.length < 12 || password.length > 128) {
    throw new Error("ADMIN_INITIAL_PASSWORD musí obsahovat 12 až 128 znaků.");
  }

  const hash = await hashPassword(password);
  const result = await database.query(
    `insert into app_auth.account
       (id, "accountId", "providerId", "userId", password, "createdAt", "updatedAt")
     select $1, id, 'credential', id, $2, now(), now()
     from app_auth."user"
     where id = 'initial-admin' and username = 'tomas.duchoslav' and role = 'admin'
       and not exists (
         select 1 from app_auth.account
         where "providerId" = 'credential' and "accountId" = 'initial-admin'
       )
     on conflict ("providerId", "accountId") do nothing
     returning id`,
    [randomUUID(), hash],
  );
  if (result.rows.length !== 1) {
    throw new Error("Administrátor chybí nebo jeho heslo již bylo nastaveno.");
  }
}
