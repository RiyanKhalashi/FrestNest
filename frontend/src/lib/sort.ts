// Sort choices for lists that are already loaded in the browser: the farmer's My Sales and the dealer's My Purchases.
import type { Deal, Listing } from "./types";

export type SortKey = "new" | "old" | "ending" | "most" | "value";
export const SALES_SORTS: [SortKey, string][] = [["new", "Newest first"], ["old", "Oldest first"], ["ending", "Ending soon"], ["most", "Most bids and offers"], ["value", "Highest value"]];
export const PURCHASE_SORTS: [SortKey, string][] = [["new", "Newest first"], ["old", "Oldest first"], ["ending", "Ending soon"], ["value", "Highest value"]];

const time = (s: string) => +new Date(s);

/** Returns a sorted copy. `at` = when it was made; `ends` = when it closes (null once it is no longer open);
 *  `value` = taka amount; `most` = how many bids and offers. Ties go newest first. */
export function sortBy<T>(xs: T[], key: SortKey, get: { at: (x: T) => string; ends: (x: T) => string | null; value: (x: T) => number; most?: (x: T) => number }): T[] {
  const newest = (a: T, b: T) => time(get.at(b)) - time(get.at(a));
  const by: Record<SortKey, (a: T, b: T) => number> = {
    new: newest,
    old: (a, b) => newest(b, a),
    // still open first, the one that closes soonest on top; closed ones after, newest first
    ending: (a, b) => { const ea = get.ends(a), eb = get.ends(b); return ea && eb ? time(ea) - time(eb) || newest(a, b) : ea ? -1 : eb ? 1 : newest(a, b); },
    most: (a, b) => (get.most?.(b) ?? 0) - (get.most?.(a) ?? 0) || newest(a, b),
    value: (a, b) => get.value(b) - get.value(a) || newest(a, b),
  };
  return [...xs].sort(by[key]);
}

/** Farmer, My Sales. Ending = open listings by bidding end (bidding) or expiry (own price); value = quantity × best price. */
export const sortListings = (ls: Listing[], key: SortKey) => sortBy(ls, key, {
  at: (l) => l.createdAt,
  ends: (l) => (l.status === "OPEN" ? l.bidding?.endsAt ?? l.expiresAt : null),
  most: (l) => (l.bidding?.count ?? 0) + l.offers.length,
  value: (l) => l.quantityKg * (l.bidding?.top ?? l.pricePerKg),
});

/** Dealer, My Purchases → Deals. Ending = deals still choosing transport, by the end of the transport window. */
export const sortDeals = (ds: Deal[], key: SortKey) => sortBy(ds, key, {
  at: (d) => d.at,
  ends: (d) => (d.status === "AWAITING_TRANSPORT" && d.transport.windowOpen ? d.transport.windowEndsAt : null),
  value: (d) => d.total,
});
