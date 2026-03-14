import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();

async function main() {
  const result = await prisma.$queryRawUnsafe(`
    SELECT strftime('%H', '2026-03-14T10:23:26.808Z') AS hour1,
           strftime('%H', datetime('2026-03-14T10:23:26.808Z')) AS hour2
  `);
  console.log(JSON.stringify(result, null, 2));
}

main().finally(() => prisma.$disconnect());
