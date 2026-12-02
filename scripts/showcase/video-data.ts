// Extra demo data for the showcase video, on top of backend/prisma/demo.ts + history.ts (video database only).
// Run from backend/: npx tsx ../scripts/showcase/video-data.ts <files.json>
import fs from "node:fs";
import { prisma } from "../../backend/src/lib/db.js";

async function main() {
  const files = JSON.parse(fs.readFileSync(process.argv[2], "utf8")) as { nid: string; licence: string };
  const u = (phone: string) => prisma.user.findUniqueOrThrow({ where: { phone } });
  const p = (nameEn: string) => prisma.product.findUniqueOrThrow({ where: { nameEn } });
  const [karim, hasan] = await Promise.all([u("01712345678"), u("01811000001")]);
  const [tomato, cabbage, chili] = await Promise.all([p("Tomato"), p("Cabbage"), p("Green chili")]);

  // 1. Karim's demo tomato becomes cabbage, so the tomato he lists on camera is the only tomato in the market
  const moved = await prisma.listing.updateMany({ where: { farmerId: karim.id, productId: tomato.id, status: "OPEN" }, data: { productId: cabbage.id, description: "Green cabbage, 1.5 to 2 kg heads, packed in nets." } });

  // 2. Karim's green chili to Dhaka is still on the road: the driver reports the breakdown on camera
  const chiliDeal = await prisma.deal.findFirstOrThrow({ where: { farmerId: karim.id, listing: { productId: chili.id }, status: "FAILURE_REQUESTED" } });
  await prisma.deliveryFailure.deleteMany({ where: { dealId: chiliDeal.id } });
  await prisma.deal.update({ where: { id: chiliDeal.id }, data: { status: "IN_TRANSIT" } });

  // 3. A new dealer from Sirajganj waiting for verification, with sample documents
  const sirajganj = await prisma.district.findUniqueOrThrow({ where: { name: "Sirajganj" } });
  const shahjadpur = await prisma.upazila.findFirstOrThrow({ where: { name: "Shahjadpur", districtId: sirajganj.id } });
  const at = new Date(Date.now() - 3 * 3600_000);
  await prisma.user.create({ data: {
    role: "DEALER", status: "PENDING", name: "Abdul Mannan", businessName: "Sirajganj Sabji Ghar", phone: "01811000009", passwordHash: hasan.passwordHash,
    districtId: sirajganj.id, upazilaId: shahjadpur.id, createdAt: at,
    docs: { create: [{ kind: "NID", file: "/api/files/ids/" + files.nid, createdAt: at }, { kind: "TRADE_LICENSE", file: "/api/files/ids/" + files.licence, createdAt: at }] },
  } });

  // 4. Everyone starts in English
  await prisma.user.updateMany({ data: { language: "en" } });
  console.log(`Video extras ready: ${moved.count} tomato listing renamed to cabbage, chili deal back on the road, 1 dealer waiting for verification.`);
}

main().finally(() => prisma.$disconnect());
