// SMS through BulkSMSBD (bulksmsbd.net). FreshNest sends SMS for:
//   1. "Forgot password": the one-time reset code (routes/auth.ts)
//   2. a deal's hand-overs: the pickup code when transport is booked, the delivery code when the produce
//      is picked up, and "delivered" to the farmer at the end (services/dealSms.ts)
//
// Settings (backend/.env, and on Render):
//   BULKSMS_API_KEY, BULKSMS_SENDER_ID   from the BulkSMSBD account
//   SMS_MODE=live                        really send. Anything else: nothing is sent, the SMS is written to the
//                                        server log instead (the demo accounts have made-up numbers that may
//                                        belong to real people, so sending is off unless asked for)
//   SMS_ALLOW=017…,018…                  optional: in live mode, send only to these numbers (for trying it out)
//   BULKSMS_URL                          optional, default https://bulksmsbd.net/api/smsapi
// Tests never send: under Vitest every SMS goes to `outbox` instead.

export type SmsResult = { sent: boolean; logged?: boolean; error?: string };

/** SMS that were not sent for real (log mode and tests), newest last. Tests read the codes from here. */
export const outbox: { to: string; text: string; at: Date }[] = [];

// BulkSMSBD answers 202 when the SMS is accepted; these are its common error codes.
const ERRORS: Record<number, string> = {
  1001: "invalid number", 1002: "sender ID not correct or disabled", 1003: "missing fields", 1005: "gateway internal error",
  1006: "balance validity not available", 1007: "balance insufficient", 1011: "user not found", 1013: "sender ID has no gateway for this API key",
  1018: "account disabled", 1031: "account not verified", 1032: "IP not whitelisted",
};

/** "01712345678" → "8801712345678" (the format BulkSMSBD expects). */
export const toIntl = (phone: string) => "88" + phone.replace(/^\+?88/, "");

export function smsMode() {
  const live = process.env.SMS_MODE === "live" && !process.env.VITEST && !!process.env.BULKSMS_API_KEY && !!process.env.BULKSMS_SENDER_ID;
  const allow = (process.env.SMS_ALLOW ?? "").split(",").map((s) => s.trim()).filter(Boolean);
  return { live, allow };
}

/** Sends one SMS. Never throws: the result says whether it went out. */
export async function sendSms(phone: string, text: string): Promise<SmsResult> {
  const { live, allow } = smsMode();
  if (!live || (allow.length && !allow.includes(phone))) {
    outbox.push({ to: phone, text, at: new Date() });
    if (outbox.length > 50) outbox.shift();
    if (!process.env.VITEST) console.log(`[sms not sent: ${live ? "number not in SMS_ALLOW" : "SMS_MODE is not live"}] to ${phone}: ${text}`);
    return { sent: false, logged: true };
  }
  try {
    const body = new URLSearchParams({ api_key: process.env.BULKSMS_API_KEY!, senderid: process.env.BULKSMS_SENDER_ID!, number: toIntl(phone), message: text, type: "text" });
    const r = await fetch(process.env.BULKSMS_URL || "https://bulksmsbd.net/api/smsapi", { method: "POST", body, signal: AbortSignal.timeout(10_000) });
    const data = (await r.json().catch(() => ({}))) as { response_code?: number; error_message?: string };
    if (data.response_code === 202) return { sent: true };
    const why = ERRORS[data.response_code ?? 0] ?? data.error_message ?? `HTTP ${r.status}`;
    console.error(`[sms] BulkSMSBD refused the SMS to ${phone}: ${data.response_code ?? ""} ${why}`);
    return { sent: false, error: why };
  } catch (e) {
    console.error(`[sms] could not reach BulkSMSBD: ${(e as Error).message}`);
    return { sent: false, error: "gateway not reachable" };
  }
}
