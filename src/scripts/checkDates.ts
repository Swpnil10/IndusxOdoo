import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();

async function main() {
  const moves = await prisma.$queryRawUnsafe("SELECT moved_at FROM stock_moves LIMIT 5");
  console.log(JSON.stringify(moves, null, 2));
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
