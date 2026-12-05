// Password reset by SMS (agreed 2026-12-05) against the running API.
// Uses its own farmer account (removed afterwards). No SMS is really sent in tests: they go to `outbox`.
import { describe, test, expect, beforeAll, afterAll } from "vitest";
import bcrypt from "bcryptjs";
import { prisma } from "../src/lib/db.js";
import { outbox } from "../src/services/sms.js";

const API = `http://localhost:${process.env.TEST_PORT ?? 4100}/api`;
const PHONE = "01999000123", OLD = "oldpassword1", NEW = "newpassword1";
let userId = "";

async function post(path: string, body: unknown) {
  const r = await fetch(API + path, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) });
  return { status: r.status, data: (await r.json()) as any, cookie: r.headers.get("set-cookie") ?? "" };
}
const lastCode = () => outbox.filter((m) => m.to === PHONE).at(-1)?.text.match(/code is (\d{6})/)?.[1] ?? "";
const wrong = (c: string) => (c === "111111" ? "222222" : "111111");
/** Instead of waiting 60 seconds for a new code, move the codes back in time. */
const age = (seconds: number) => prisma.passwordReset.updateMany({ where: { userId }, data: { createdAt: new Date(Date.now() - seconds * 1000) } });

beforeAll(async () => {
  const karim = await prisma.user.findUniqueOrThrow({ where: { phone: "01712345678" } });
  await prisma.user.deleteMany({ where: { phone: PHONE } });
  userId = (await prisma.user.create({ data: { role: "FARMER", name: "Reset Test", phone: PHONE, passwordHash: await bcrypt.hash(OLD, 10), districtId: karim.districtId, upazilaId: karim.upazilaId } })).id;
});
afterAll(async () => { await prisma.user.deleteMany({ where: { phone: PHONE } }); });

describe("Password reset by SMS", () => {
  test("an unknown number gets the same answer, and no SMS is sent", async () => {
    const r = await post("/auth/forgot", { phone: "01999000999" });
    expect(r.status).toBe(200); expect(r.data.ok).toBe(true);
    expect(outbox.some((m) => m.to === "01999000999")).toBe(false);
    expect((await post("/auth/forgot", { phone: "12345" })).status).toBe(400);
  });

  test("a 6-digit code is sent by SMS; a new code only after 60 seconds", async () => {
    const r = await post("/auth/forgot", { phone: "+880 1999-000123" }); // the same number, written another way
    expect(r.status).toBe(200); expect(r.data.minutes).toBe(5);
    expect(lastCode()).toMatch(/^\d{6}$/);
    const again = await post("/auth/forgot", { phone: PHONE });
    expect(again.status).toBe(429); expect(again.data.waitSeconds).toBeGreaterThan(0);
  });

  test("a wrong code counts tries; the right code sets the new password and signs in", async () => {
    const c = lastCode();
    expect((await post("/auth/reset", { phone: PHONE, code: c, password: "short" })).data.fields.password).toBeTruthy();
    const w = await post("/auth/reset", { phone: PHONE, code: wrong(c), password: NEW });
    expect(w.status).toBe(400); expect(w.data.error).toMatch(/4 tries left/);
    const ok = await post("/auth/reset", { phone: PHONE, code: c, password: NEW });
    expect(ok.status).toBe(200); expect(ok.data.user.phone).toBe(PHONE); expect(ok.cookie).toMatch(/fn_session=/);
    expect((await post("/auth/login", { phone: PHONE, password: OLD })).status).toBe(401);
    expect((await post("/auth/login", { phone: PHONE, password: NEW })).status).toBe(200);
    expect((await post("/auth/reset", { phone: PHONE, code: c, password: "another123" })).status).toBe(400); // used once only
    expect(await prisma.notification.count({ where: { userId, title: "Password changed" } })).toBe(1);
  });

  test("after 5 wrong codes even the right one is refused; an expired code does not work", async () => {
    await age(61);
    expect((await post("/auth/forgot", { phone: PHONE })).status).toBe(200);
    const c = lastCode();
    for (let i = 1; i <= 5; i++) {
      const w = await post("/auth/reset", { phone: PHONE, code: wrong(c), password: NEW });
      expect(w.status).toBe(400); if (i === 5) expect(w.data.error).toMatch(/Ask for a new code/);
    }
    expect((await post("/auth/reset", { phone: PHONE, code: c, password: NEW })).status).toBe(429);

    await age(61);
    expect((await post("/auth/forgot", { phone: PHONE })).status).toBe(200);
    await prisma.passwordReset.updateMany({ where: { userId, usedAt: null, attempts: 0 }, data: { expiresAt: new Date(Date.now() - 1000) } });
    const late = await post("/auth/reset", { phone: PHONE, code: lastCode(), password: NEW });
    expect(late.status).toBe(400); expect(late.data.error).toMatch(/expired/);
  });

  test("at most 3 codes an hour for one number", async () => {
    await age(61); // three codes were made in the tests above, all within the hour
    const r = await post("/auth/forgot", { phone: PHONE });
    expect(r.status).toBe(429); expect(r.data.error).toMatch(/an hour/);
  });
});
