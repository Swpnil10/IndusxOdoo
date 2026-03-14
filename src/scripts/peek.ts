import prisma from '../config/database';

async function main() {
  const row = await prisma.$queryRaw`SELECT moved_at FROM stock_moves LIMIT 1`;
  console.log('Sample moved_at:', row);
}
main().finally(() => prisma.$disconnect());
