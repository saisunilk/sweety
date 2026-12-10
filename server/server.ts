
import { prisma } from "./src/config/db.js";

async function testConnection() {
  try {
    const result = await prisma.$queryRaw`
      SELECT NOW() AS current_time
    `;

    console.log("Prisma connected successfully!");
    console.log(result);
  } catch (error) {
    console.error("Prisma connection failed:", error);
  } finally {
    await prisma.$disconnect();
  }
}

testConnection();
