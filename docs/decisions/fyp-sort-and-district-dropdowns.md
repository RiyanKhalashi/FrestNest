# Sort options and district dropdowns for farmer and dealer (agreed 2026-12-03)

**Request:** after the transporter's Find deals got the compact district dropdown, the user asked for "the sort option" for the farmer and the dealer too. Asked which one; the user chose **both**:

1. **Sort dropdown** on the lists that had none.
2. **The same district dropdown** where farmers and dealers pick districts.

## 1. Sort dropdown

Sorting happens in the browser (the lists are already loaded), in `frontend/src/lib/sort.ts` (`sortBy`, shared by both pages). Ties go newest first.

- **Farmer › My Sales (F3):** "Sort" at the top of the list panel. Newest first (default), Oldest first, Ending soon, Most bids and offers, Highest value. It sorts inside each group (Needs your decision, Open, Sold, Closed).
  - Ending soon = open listings by bidding end (bidding) or expiry (own price), soonest first; closed ones after.
  - Highest value = quantity × (highest bid or asking price).
- **Dealer › My Purchases (D3):** one "Sort" under the tabs for Deals, Bids and Offers. Newest first (default), Oldest first, Ending soon, Highest value.
  - Ending soon: deals by the end of the transport-offer window (only deals still choosing transport), bids by bidding end (open ones), offers by expiry (waiting or countered ones).
  - Highest value: deal total; bid = my bid × quantity; offer = quantity × price.
  - The API's `/api/offers/mine` bids now include `at` (time of the dealer's latest bid) for Newest first.
- The dealer Marketplace keeps its own Sort (Nearest first / Newest first / Ending soon).

## 2. District dropdown (shared component)

`frontend/src/components/common/DistrictPicker.tsx` (moved from `components/transport/`; styles in `app/globals.css`): button with a summary ("All districts 64", up to 3 names, or "N districts"), panel with search, All / None / Only my district, tick boxes, "n of 64 chosen", Done.

- **Dealer › Marketplace:** "Farmer's districts" uses it with the open-listing count beside each district (districts with listings first). Only my district = the dealer's own district. Choosing all = no filter; None = nothing shown. The upazila filter lists the upazilas of the ticked districts (disabled until a district is ticked). API: `GET /api/market?districtIds=6,26` (empty = none); the old single `districtId` still works.
- **Farmer › Create / Edit listing:** "Other targeted districts" (scope Within district) uses it instead of "Add a district…" + ticks. No "All" button (that is what Nationwide is for), no "Only my district". Nearby districts stay as ticks. The panel is as wide as the field (`full`).
- **Transporter › Find deals:** unchanged, now uses the shared component.

**Status:** built 2026-12-04. Tests: API test for `districtIds` (82 Vitest tests pass), Selenium flow 3 picks Bogura in the new dropdown (8 flows pass). Code guide updated (text, line numbers, 8 screenshots, rebuilt 179 pages). The report's screenshots (Marketplace, My Sales) still show the old look. Not committed yet.
