import bcrypt from "bcrypt";
import { prisma } from "../src/config/db.ts";
import { ReadingSlot } from "../generated/prisma/enums.ts";

const DEMO_USER = {
  name: "Sweety Demo",
  email: "demo@sweety.com",
  password: "Sweety@123",
};

const seed = async () => {
  console.log("Starting database seed...");

  const hashedPassword = await bcrypt.hash(DEMO_USER.password, 12);

  // Create or update the demo user
  const user = await prisma.user.upsert({
    where: {
      email: DEMO_USER.email,
    },
    update: {
      name: DEMO_USER.name,
      password: hashedPassword,
    },
    create: {
      name: DEMO_USER.name,
      email: DEMO_USER.email,
      password: hashedPassword,
    },
  });

  // Reset existing demo readings
  await prisma.reading.deleteMany({
    where: {
      userId: user.id,
    },
  });

  const readings = [];

  const slots = [
    { slot: ReadingSlot.MORNING, value: 95 },
    { slot: ReadingSlot.AFTER_BREAKFAST, value: 135 },
    { slot: ReadingSlot.AFTER_LUNCH, value: 142 },
    { slot: ReadingSlot.AFTER_DINNER, value: 128 },
  ];

  // Generate readings for the previous 7 days
  for (let day = 6; day >= 0; day--) {
    const date = new Date();
    date.setUTCDate(date.getUTCDate() - day);

    const readingDate = new Date(
      Date.UTC(
        date.getUTCFullYear(),
        date.getUTCMonth(),
        date.getUTCDate(),
      ),
    );

    for (const reading of slots) {
      readings.push({
        userId: user.id,
        date: readingDate,
        slot: reading.slot,
        value: reading.value + Math.floor(Math.random() * 15) - 7,
      });
    }
  }

  await prisma.reading.createMany({
    data: readings,
  });

  console.log("Database seeded successfully!");
  console.log(`Demo email: ${DEMO_USER.email}`);
  console.log(`Demo password: ${DEMO_USER.password}`);
  console.log(`Total readings: ${readings.length}`);
};

seed()
  .catch((error) => {
    console.error("Seeding failed:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });