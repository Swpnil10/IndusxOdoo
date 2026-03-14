import prisma from '../config/database';

async function main() {
  const op = await prisma.operation.findFirst({ where: { type: 'delivery' } });
  console.log(op ? op.id : 'None');
}
main().finally(() => prisma.$disconnect());
