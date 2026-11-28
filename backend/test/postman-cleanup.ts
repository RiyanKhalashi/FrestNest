// Removes what the Postman collection created (listings marked "[postman-test]"), so the demo data stays clean.
import { prisma } from "../src/lib/db.js";

const listings = await prisma.listing.findMany({ where: { description: "[postman-test]" }, select: { id: true } });
const ids = listings.map((l) => l.id);
await prisma.deal.deleteMany({ where: { listingId: { in: ids } } });
await prisma.listing.deleteMany({ where: { id: { in: ids } } });
if (ids.length) await prisma.notification.deleteMany({ where: { OR: ids.map((id) => ({ link: { contains: id } })) } });
console.log(`Postman clean-up: removed ${ids.length} test listing(s).`);
await prisma.$disconnect();
