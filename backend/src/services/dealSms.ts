// SMS at a deal's hand-overs, so the codes reach people even without the app or the internet.
// Each SMS goes to the person who needs a code, or who is not there when it happens:
//   transport booked → the pickup code to whoever loads the produce (the farmer, or the first driver in an emergency hand-over)
//   picked up        → the delivery code to the dealer, who is waiting for the produce
//   delivered        → "delivered, the deal is complete" to the farmer, who is not at the dealer's place
// The codes stay visible in the app too. The text is short plain English (one SMS each) and an SMS
// problem never stops the deal: the SMS is sent in the background and errors are only logged.
import { prisma } from "../lib/db.js";
import { sendSms } from "./sms.js";
import { code, productInfo } from "./rules.js";

const short = (s: string, n = 22) => (s.length > n ? s.slice(0, n - 1).trimEnd() + "." : s);
const nameOf = (u: { name: string; businessName?: string | null }) => short(u.businessName ?? u.name);
const send = (phone: string, text: string) => void sendSms(phone, text);
/** Runs in the background and never throws, so an SMS problem cannot break the request that caused it. */
const background = <A extends unknown[]>(fn: (...a: A) => Promise<void>) => (...a: A) => { fn(...a).catch((e) => console.error("[sms]", (e as Error).message)); };

function load(dealId: string) {
  return prisma.deal.findUnique({
    where: { id: dealId },
    include: { listing: { include: { product: true } }, farmer: true, dealer: true, transportOffers: { where: { status: "ACCEPTED" }, include: { transporter: true } } },
  });
}
const what = (d: NonNullable<Awaited<ReturnType<typeof load>>>) => `${short(productInfo(d.listing).name, 18)} ${code(d.code)}`;

/** Transport booked: the pickup code to the person who loads the produce. */
export const smsPickupCode = background(async (dealId: string, when: string) => {
  const d = await load(dealId);
  if (!d?.pickupCode) return;
  const loader = d.handoverById ? await prisma.user.findUnique({ where: { id: d.handoverById } }) : d.farmer;
  const carrier = d.transportOffers[0]?.transporter;
  if (!loader) return;
  send(loader.phone, `FreshNest: ${what(d)} pickup ${when}${carrier ? " by " + nameOf(carrier) : ""}. Your pickup code: ${d.pickupCode}. Give it to the driver only after loading.`);
});

/** Picked up (or an emergency sale that continues in the same vehicle): the delivery code to the dealer. */
export const smsDeliveryCode = background(async (dealId: string) => {
  const d = await load(dealId);
  if (!d?.deliveryCode) return;
  send(d.dealer.phone, `FreshNest: ${what(d)} is picked up and on the way to you. Your delivery code: ${d.deliveryCode}. Give it to the driver only after you check the produce.`);
});

/** Delivered: tell the farmer the deal is complete. */
export const smsDelivered = background(async (dealId: string) => {
  const d = await load(dealId);
  if (!d) return;
  send(d.farmer.phone, `FreshNest: ${what(d)} was delivered to ${nameOf(d.dealer)}. The deal is complete. Please rate the dealer and the transporter in the app.`);
});
