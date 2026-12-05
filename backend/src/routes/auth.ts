import { Router } from "express";
import bcrypt from "bcryptjs";
import { z } from "zod";
import jwt from "jsonwebtoken";
import { createHash, randomInt, timingSafeEqual } from "node:crypto";
import { prisma } from "../lib/db.js";
import { setSession, clearSession, requireAuth, publicUser } from "../lib/auth.js";
import { sendSms } from "../services/sms.js";
import { notify } from "../services/notify.js";

export const authRouter = Router();

// Bangladesh mobile: 01XXXXXXXXX (11 digits); accept +880 / spaces / dashes
const phone = z.string().transform((s) => s.replace(/[\s-]/g, "").replace(/^\+?880/, "0")).pipe(z.string().regex(/^01[3-9]\d{8}$/, "Enter a valid Bangladeshi mobile number"));

const registerSchema = z.object({
  role: z.enum(["FARMER", "DEALER", "TRANSPORTER"]),
  name: z.string().trim().min(2, "Name is too short").max(80),
  phone,
  password: z.string().min(8, "At least 8 characters").max(100),
  upazilaId: z.number().int().positive(),
  village: z.string().trim().max(80).optional(),
  businessName: z.string().trim().max(100).optional(),
}).refine((d) => d.role === "FARMER" || (d.businessName && d.businessName.length >= 2), { message: "Business name is required", path: ["businessName"] });

const withPlace = { district: { select: { id: true, name: true } }, upazila: { select: { id: true, name: true } } } as const;

authRouter.post("/register", async (req, res) => {
  const parsed = registerSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: "Please check the form.", fields: z.flattenError(parsed.error).fieldErrors });
  const d = parsed.data;
  if (await prisma.user.findUnique({ where: { phone: d.phone } })) return res.status(409).json({ error: "This phone number is already registered.", fields: { phone: ["Already registered"] } });
  const upazila = await prisma.upazila.findUnique({ where: { id: d.upazilaId } });
  if (!upazila) return res.status(400).json({ error: "Unknown upazila.", fields: { upazilaId: ["Choose an upazila"] } });
  const user = await prisma.user.create({
    data: {
      role: d.role, name: d.name, phone: d.phone, passwordHash: await bcrypt.hash(d.password, 10),
      // farmers can start at once; dealers and transporters wait for admin verification
      status: d.role === "FARMER" ? "ACTIVE" : "PENDING",
      districtId: upazila.districtId, upazilaId: upazila.id, village: d.village || null, businessName: d.businessName || null,
    },
    include: withPlace,
  });
  setSession(res, user.id);
  res.status(201).json({ user: publicUser(user) });
});

authRouter.post("/login", async (req, res) => {
  const parsed = z.object({ phone, password: z.string().min(1) }).safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: "Enter your phone number and password." });
  const user = await prisma.user.findUnique({ where: { phone: parsed.data.phone }, include: withPlace });
  if (!user || !(await bcrypt.compare(parsed.data.password, user.passwordHash))) return res.status(401).json({ error: "Wrong phone number or password." });
  if (user.status === "BANNED") return res.status(403).json({ error: "This account is banned." + (user.statusReason ? " Reason: " + user.statusReason : "") });
  setSession(res, user.id);
  res.json({ user: publicUser(user) });
});

// ---------------------------------------------------------------- Forgot password: a code by SMS
// Agreed 2026-12-05: a 6-digit code that works for 5 minutes, at most 5 wrong tries per code,
// a new code after 60 seconds, at most 3 codes per hour for one number.
const RESET = { minutes: 5, tries: 5, waitSeconds: 60, perHour: 3 };
// only a hash of the code is stored, mixed with the user id and the server secret
const hashCode = (userId: string, c: string) => createHash("sha256").update(`${userId}:${c}:${process.env.JWT_SECRET}`).digest("hex");
const sameHash = (a: string, b: string) => a.length === b.length && timingSafeEqual(Buffer.from(a, "hex"), Buffer.from(b, "hex"));

authRouter.post("/forgot", async (req, res) => {
  const parsed = z.object({ phone }).safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: "Enter a valid Bangladeshi mobile number.", fields: { phone: ["Enter a valid Bangladeshi mobile number"] } });
  // the same answer whether or not the number has an account, so this form cannot be used to find accounts
  const answer = { ok: true, minutes: RESET.minutes, waitSeconds: RESET.waitSeconds };
  const user = await prisma.user.findUnique({ where: { phone: parsed.data.phone } });
  if (!user || user.status === "BANNED") return res.json(answer);
  const lastHour = await prisma.passwordReset.findMany({ where: { userId: user.id, createdAt: { gt: new Date(Date.now() - 3600_000) } }, orderBy: { createdAt: "desc" } });
  const wait = lastHour[0] ? Math.ceil(RESET.waitSeconds - (Date.now() - lastHour[0].createdAt.getTime()) / 1000) : 0;
  if (wait > 0) return res.status(429).json({ error: `Please wait ${wait} seconds before asking for a new code.`, waitSeconds: wait });
  if (lastHour.length >= RESET.perHour) return res.status(429).json({ error: "Too many codes for this number. Please try again in an hour." });
  const c = String(randomInt(100000, 1000000));
  const row = await prisma.passwordReset.create({ data: { userId: user.id, codeHash: hashCode(user.id, c), expiresAt: new Date(Date.now() + RESET.minutes * 60_000) } });
  const sms = await sendSms(user.phone, `FreshNest: your password reset code is ${c}. It works for ${RESET.minutes} minutes. Do not share it with anyone.`);
  if (!sms.sent && !sms.logged) {
    await prisma.passwordReset.delete({ where: { id: row.id } });
    return res.status(502).json({ error: "We could not send the SMS right now. Please try again in a few minutes." });
  }
  res.json(answer);
});

authRouter.post("/reset", async (req, res) => {
  const parsed = z.object({ phone, code: z.string().trim().regex(/^\d{6}$/, "Enter the 6-digit code"), password: z.string().min(8, "At least 8 characters").max(100) }).safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: "Please check the form.", fields: z.flattenError(parsed.error).fieldErrors });
  const d = parsed.data;
  const user = await prisma.user.findUnique({ where: { phone: d.phone }, include: withPlace });
  // only the newest code counts: asking for a new code makes the older ones useless
  const last = user ? await prisma.passwordReset.findFirst({ where: { userId: user.id }, orderBy: { createdAt: "desc" } }) : null;
  if (!user || !last || last.usedAt || last.expiresAt < new Date()) return res.status(400).json({ error: "This code has expired or was already used. Ask for a new code.", fields: { code: ["Ask for a new code"] } });
  if (last.attempts >= RESET.tries) return res.status(429).json({ error: "Too many wrong codes. Ask for a new code." });
  if (!sameHash(last.codeHash, hashCode(user.id, d.code))) {
    await prisma.passwordReset.update({ where: { id: last.id }, data: { attempts: { increment: 1 } } });
    const left = RESET.tries - last.attempts - 1;
    return res.status(400).json({ error: left > 0 ? `Wrong code. ${left} ${left === 1 ? "try" : "tries"} left.` : "Wrong code. Ask for a new code.", fields: { code: ["Wrong code"] } });
  }
  if (user.status === "BANNED") return res.status(403).json({ error: "This account is banned." + (user.statusReason ? " Reason: " + user.statusReason : "") });
  // "usedAt: null" in the condition: if the same code arrives twice at once, only one request can use it
  const used = await prisma.passwordReset.updateMany({ where: { id: last.id, usedAt: null }, data: { usedAt: new Date() } });
  if (!used.count) return res.status(400).json({ error: "This code was already used. Ask for a new code." });
  await prisma.user.update({ where: { id: user.id }, data: { passwordHash: await bcrypt.hash(d.password, 10) } });
  await notify(user.id, "Password changed", "Your password was reset with a code sent by SMS to your phone. If this was not you, please contact FreshNest.");
  setSession(res, user.id);
  res.json({ user: publicUser(user) });
});

/** Short-lived ticket for the live-updates socket (the site and the API may be on different domains in production). */
authRouter.get("/socket-token", requireAuth, (req, res) => {
  res.json({ token: jwt.sign({ sub: req.user!.id, purpose: "socket" }, process.env.JWT_SECRET!, { expiresIn: "2m" }) });
});

authRouter.post("/logout", (_req, res) => { clearSession(res); res.json({ ok: true }); });

authRouter.get("/me", requireAuth, async (req, res) => {
  const user = await prisma.user.findUniqueOrThrow({ where: { id: req.user!.id }, include: withPlace });
  const unread = await prisma.notification.count({ where: { userId: user.id, read: false } });
  res.json({ user: publicUser(user), unread });
});
