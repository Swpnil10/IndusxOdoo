import prisma from '../config/database';

async function main() {
  const row: any = await prisma.$queryRaw`SELECT moved_at, typeof(moved_at) as t FROM stock_moves LIMIT 1`;
  console.log('Sample moved_at:', row);
}
main().finally(() => prisma.$disconnect());
