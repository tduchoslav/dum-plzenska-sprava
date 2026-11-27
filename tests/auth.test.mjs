import assert from "node:assert/strict";
import { randomBytes } from "node:crypto";
import { after, test } from "node:test";
import { verifyPassword } from "better-auth/crypto";
import { getMockDatabase } from "../src/lib/mock-database.ts";
import { getAuth } from "../src/lib/auth.ts";
import { setInitialAdminPassword } from "../scripts/admin-password.mjs";

process.env.DATA_SOURCE = "mock";
process.env.MOCK_DB_STORAGE = "memory";
process.env.BETTER_AUTH_SECRET = randomBytes(32).toString("hex");
process.env.BETTER_AUTH_URL = "http://localhost:3000";
process.env.BETTER_AUTH_TELEMETRY_ENABLED = "false";
delete process.env.VERCEL;

const database = await getMockDatabase();
const password = "mock-heslo";
const auth = getAuth();

after(async () => {
  await database.close();
});

function request(path, body, cookie) {
  return new Request(`http://localhost:3000/api/auth/${path}`, {
    method: body ? "POST" : "GET",
    headers: {
      origin: "http://localhost:3000",
      ...(body ? { "content-type": "application/json" } : {}),
      ...(cookie ? { cookie } : {}),
    },
    ...(body ? { body: JSON.stringify(body) } : {}),
  });
}

test("admin password is hashed and cannot be initialized twice", async () => {
  const result = await database.query('select password from app_auth.account');
  assert.notEqual(result.rows[0].password, password);
  assert.equal(await verifyPassword({ hash: result.rows[0].password, password }), true);
  await assert.rejects(setInitialAdminPassword(database, "other-password-123"), /již bylo nastaveno/);
  const access = await database.query(
    "select has_schema_privilege('anon', 'app_auth', 'USAGE') as allowed",
  );
  assert.equal(access.rows[0].allowed, false);
});

test("public signup and incorrect passwords are rejected", async () => {
  const signup = await auth.handler(request("sign-up/email", {
    email: "other@example.invalid",
    name: "Other",
    password,
  }));
  assert.ok(signup.status >= 400);

  const invalid = await auth.handler(request("sign-in/username", {
    username: "tomas.duchoslav",
    password: "wrong-password",
  }));
  assert.equal(invalid.status, 401);
});

test("admin can sign in, retrieve a session and sign out", async () => {
  const login = await auth.handler(request("sign-in/username", {
    username: "tomas.duchoslav",
    password,
  }));
  assert.equal(login.status, 200);
  const cookie = login.headers.get("set-cookie")?.split(";")[0];
  assert.ok(cookie);

  const session = await auth.handler(request("get-session", undefined, cookie));
  const sessionBody = await session.json();
  assert.equal(sessionBody.user.username, "tomas.duchoslav");
  assert.equal(sessionBody.user.role, "admin");

  const logout = await auth.handler(request("sign-out", {}, cookie));
  assert.equal(logout.status, 200);
  const afterLogout = await auth.handler(request("get-session", undefined, cookie));
  assert.equal(await afterLogout.json(), null);
});

test("repeated login attempts are rate limited", async () => {
  let response;
  for (let attempt = 0; attempt < 6; attempt++) {
    response = await auth.handler(request("sign-in/username", {
      username: "tomas.duchoslav",
      password: "wrong-password",
    }));
  }
  assert.equal(response.status, 429);
});
