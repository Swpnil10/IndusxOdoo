import prisma from '../config/database';

async function main() {
  const admin = await prisma.user.findFirst({ where: { role: 'admin' } });
  const wh = await prisma.warehouse.findFirst();
  const product = await prisma.product.findFirst();
  const loc = await prisma.location.findFirst({ where: { type: 'internal' } });
  
  if (!admin || !wh || !product || !loc) throw new Error('Seeding missing');

  const newOp = await prisma.operation.create({
    data: {
      reference: 'NEW-TEST-1234',
      type: 'receipt',
      status: 'draft',
      warehouseId: wh.id,
      scheduledDate: new Date(),
      createdById: admin.id,
      lines: {
        create: [
          {
            productId: product.id,
            locationId: loc.id,
            qtyExpected: 50,
            qtyDone: 50
          }
        ]
      }
    }
  });

  console.log(newOp.id);
}

main().finally(() => prisma.$disconnect());
