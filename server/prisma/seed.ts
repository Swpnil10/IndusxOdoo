import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';
import { createId } from '@paralleldrive/cuid2';
import process from 'process';

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding database...');

  // 1. Users
  const passwordHash = await bcrypt.hash('password123', 10);
  const admin = await prisma.user.upsert({
    where: { email: 'admin@indusx.com' },
    update: {},
    create: {
      id: createId(),
      email: 'admin@indusx.com',
      fullName: 'Admin User',
      passwordHash,
      role: 'admin',
      isVerified: true,
    }
  });

  const manager = await prisma.user.upsert({
    where: { email: 'manager@indusx.com' },
    update: {},
    create: {
      id: createId(),
      email: 'manager@indusx.com',
      fullName: 'Warehouse Manager',
      passwordHash,
      role: 'manager',
      isVerified: true,
    }
  });

  // 2. Warehouses & Locations
  const wh1 = await prisma.warehouse.upsert({
    where: { shortCode: 'WH01' },
    update: {},
    create: {
      id: createId(),
      name: 'Main Central Warehouse',
      shortCode: 'WH01',
      address: '123 Logistics Way, Mumbai',
    }
  });

  const locs = [
    { name: 'Arrival Bay', code: 'IN-01', type: 'internal', cap: 5000 },
    { name: 'Zone A - Electronics', code: 'A-01', type: 'internal', cap: 1000 },
    { name: 'Zone B - Furniture', code: 'B-01', type: 'internal', cap: 2000 },
    { name: 'Packing Area', code: 'OUT-01', type: 'internal', cap: 500 },
  ];

  for (const l of locs) {
    await prisma.location.upsert({
      where: { warehouseId_shortCode: { warehouseId: wh1.id, shortCode: l.code } },
      update: {},
      create: {
        id: createId(),
        warehouseId: wh1.id,
        name: l.name,
        shortCode: l.code,
        type: l.type,
        maxCapacity: l.cap,
      }
    });
  }

  // 3. Categories
  const cat1 = await prisma.productCategory.upsert({
    where: { name: 'Electronics' },
    update: {},
    create: { id: createId(), name: 'Electronics' }
  });

  const cat2 = await prisma.productCategory.upsert({
    where: { name: 'Office Supplies' },
    update: {},
    create: { id: createId(), name: 'Office Supplies' }
  });

  // 4. Products
  const products = [
    { name: 'MacBook Pro 14', sku: 'MBP14', cat: cat1.id, rp: 5, cost: 150000, sale: 180000 },
    { name: 'Dell UltraSharp 27', sku: 'DELL27', cat: cat1.id, rp: 10, cost: 35000, sale: 45000 },
    { name: 'Ergonomic Chair', sku: 'CHAIR-01', cat: cat2.id, rp: 20, cost: 5000, sale: 8000 },
    { name: 'USB-C Cable 2m', sku: 'USBC-2M', cat: cat1.id, rp: 50, cost: 200, sale: 500 },
  ];

  for (const p of products) {
    await prisma.product.upsert({
      where: { sku: p.sku },
      update: {},
      create: {
        id: createId(),
        name: p.name,
        sku: p.sku,
        categoryId: p.cat,
        reorderPoint: p.rp,
        costPrice: p.cost,
        salePrice: p.sale,
        createdBy: admin.id,
      }
    });
  }

  console.log('Seeding completed successfully.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
