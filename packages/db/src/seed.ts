import dotenv from "dotenv";
import { createPrismaClient } from "./index.js";

if (!process.env["DATABASE_URL"]) {
  dotenv.config({ path: "../../.env" });
}

const DEMO_ORG_ID = "00000000-0000-4000-8000-000000000001";
const DEMO_HOTEL_ID = "00000000-0000-4000-8000-000000000002";
const DEMO_CAT_ID = "00000000-0000-4000-8000-000000000003";
const DEMO_ITEM_CHAI_ID = "00000000-0000-4000-8000-000000000004";
const DEMO_ITEM_BUN_ID = "00000000-0000-4000-8000-000000000005";

async function main(): Promise<void> {
  const { prisma, pool } = createPrismaClient();

  try {
    const plans = [
      {
        name: "Starter",
        pricePaise: 49900,
        features: { basicKitchenQueue: true, multiBranch: false },
      },
      {
        name: "Growth",
        pricePaise: 99900,
        features: { basicKitchenQueue: true, multiBranch: false },
      },
      {
        name: "Premium",
        pricePaise: 199900,
        features: { basicKitchenQueue: true, multiBranch: true },
      },
    ];

    for (const plan of plans) {
      await prisma.plan.upsert({
        where: { name: plan.name },
        update: {
          pricePaise: plan.pricePaise,
          features: plan.features,
        },
        create: plan,
      });
    }

    await prisma.organization.upsert({
      where: { id: DEMO_ORG_ID },
      update: { name: "Demo Tea Shop Org" },
      create: {
        id: DEMO_ORG_ID,
        name: "Demo Tea Shop Org",
      },
    });

    await prisma.hotel.upsert({
      where: { id: DEMO_HOTEL_ID },
      update: { name: "Chai Corner (Demo)" },
      create: {
        id: DEMO_HOTEL_ID,
        organizationId: DEMO_ORG_ID,
        name: "Chai Corner (Demo)",
        paymentMode: "PREPAID",
        readyNotify: "SERVER",
        universalReadyMessage: false,
        billCloseMode: "BOTH",
        joinTokenEnabled: true,
        timezone: "Asia/Kolkata",
      },
    });

    await prisma.menuCategory.upsert({
      where: { id: DEMO_CAT_ID },
      update: { name: "Tea & Snacks" },
      create: {
        id: DEMO_CAT_ID,
        hotelId: DEMO_HOTEL_ID,
        name: "Tea & Snacks",
      },
    });

    await prisma.menuItem.upsert({
      where: { id: DEMO_ITEM_CHAI_ID },
      update: { name: "Masala Chai", pricePaise: 2000 },
      create: {
        id: DEMO_ITEM_CHAI_ID,
        hotelId: DEMO_HOTEL_ID,
        categoryId: DEMO_CAT_ID,
        name: "Masala Chai",
        pricePaise: 2000,
        isVeg: true,
      },
    });

    await prisma.menuItem.upsert({
      where: { id: DEMO_ITEM_BUN_ID },
      update: { name: "Bun Maska", pricePaise: 3500 },
      create: {
        id: DEMO_ITEM_BUN_ID,
        hotelId: DEMO_HOTEL_ID,
        categoryId: DEMO_CAT_ID,
        name: "Bun Maska",
        pricePaise: 3500,
        isVeg: true,
      },
    });

    const tables = [
      { tableNo: "T1", qrCode: "demo-t1-k9x2m7" },
      { tableNo: "T2", qrCode: "demo-t2-p4w8q3" },
    ];

    for (const table of tables) {
      await prisma.diningTable.upsert({
        where: {
          hotelId_tableNo: {
            hotelId: DEMO_HOTEL_ID,
            tableNo: table.tableNo,
          },
        },
        update: {},
        create: {
          hotelId: DEMO_HOTEL_ID,
          tableNo: table.tableNo,
          qrCode: table.qrCode,
        },
      });
    }
  } finally {
    await prisma.$disconnect();
    await pool.end();
  }
}

main().catch((error) => {
  console.error("Seed failed:", error);
  process.exitCode = 1;
});
