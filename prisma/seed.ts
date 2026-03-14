import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';
import { createId } from '@paralleldrive/cuid2';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding CoreInventory...');

  // ─── USERS ────────────────────────────────────────────────────
  const adminPass = await bcrypt.hash('Admin@123!', 12);
  const staffPass = await bcrypt.hash('Staff@123!', 12);

  const admin = await prisma.user.upsert({
    where: { email: 'admin@coreinventory.com' },
    update: {},
    create: {
      id: createId(), email: 'admin@coreinventory.com',
      passwordHash: adminPass, fullName: 'System Admin',
      role: 'admin', isVerified: true,
    }
  });

  const manager = await prisma.user.upsert({
    where: { email: 'manager@coreinventory.com' },
    update: {},
    create: {
      id: createId(), email: 'manager@coreinventory.com',
      passwordHash: adminPass, fullName: 'Priya Kapoor',
      role: 'manager', isVerified: true,
    }
  });

  const staff1 = await prisma.user.upsert({
    where: { email: 'staff1@coreinventory.com' },
    update: {},
    create: {
      id: createId(), email: 'staff1@coreinventory.com',
      passwordHash: staffPass, fullName: 'Rahul Mehta',
      role: 'staff', isVerified: true,
    }
  });

  const staff2 = await prisma.user.upsert({
    where: { email: 'staff2@coreinventory.com' },
    update: {},
    create: {
      id: createId(), email: 'staff2@coreinventory.com',
      passwordHash: staffPass, fullName: 'Divya Shah',
      role: 'staff', isVerified: true,
    }
  });

  console.log('  ✓ Users (4)');

  // ─── WAREHOUSE ────────────────────────────────────────────────
  const warehouse = await prisma.warehouse.upsert({
    where: { shortCode: 'MAIN' },
    update: {},
    create: {
      id: createId(), name: 'Main Warehouse',
      shortCode: 'MAIN', address: 'Industrial Area, Phase 2, Ahmedabad 380015'
    }
  });

  // ─── LOCATIONS ────────────────────────────────────────────────
  // 15 locations: 1 input, 12 internal racks (A1-A6, B1-B6), 1 output, 1 transit
  const locationDefs = [
    { name: 'Input Zone',     shortCode: 'IN',  type: 'input',    maxCapacity: 5000 },
    { name: 'Rack A-1',       shortCode: 'A1',  type: 'internal', maxCapacity: 1000 },
    { name: 'Rack A-2',       shortCode: 'A2',  type: 'internal', maxCapacity: 1000 },
    { name: 'Rack A-3',       shortCode: 'A3',  type: 'internal', maxCapacity: 1000 },
    { name: 'Rack A-4',       shortCode: 'A4',  type: 'internal', maxCapacity: 1000 },
    { name: 'Rack A-5',       shortCode: 'A5',  type: 'internal', maxCapacity: 800  },
    { name: 'Rack A-6',       shortCode: 'A6',  type: 'internal', maxCapacity: 800  },
    { name: 'Rack B-1',       shortCode: 'B1',  type: 'internal', maxCapacity: 1200 },
    { name: 'Rack B-2',       shortCode: 'B2',  type: 'internal', maxCapacity: 1200 },
    { name: 'Rack B-3',       shortCode: 'B3',  type: 'internal', maxCapacity: 1200 },
    { name: 'Rack B-4',       shortCode: 'B4',  type: 'internal', maxCapacity: 1200 },
    { name: 'Rack B-5',       shortCode: 'B5',  type: 'internal', maxCapacity: 900  },
    { name: 'Rack B-6',       shortCode: 'B6',  type: 'internal', maxCapacity: 900  },
    { name: 'Transit Zone',   shortCode: 'TR',  type: 'transit',  maxCapacity: 2000 },
    { name: 'Output Zone',    shortCode: 'OUT', type: 'output',   maxCapacity: 3000 },
  ];

  const locations: Record<string, string> = {};
  for (const loc of locationDefs) {
    const l = await prisma.location.upsert({
      where: { warehouseId_shortCode: { warehouseId: warehouse.id, shortCode: loc.shortCode } },
      update: {},
      create: { id: createId(), warehouseId: warehouse.id, ...loc }
    });
    locations[loc.shortCode] = l.id;
  }

  console.log('  ✓ Locations (15)');

  // ─── CATEGORIES ──────────────────────────────────────────────
  const catDefs = ['Raw Materials', 'Finished Goods', 'Packaging', 'Consumables'];
  const cats: Record<string, string> = {};
  for (const name of catDefs) {
    const c = await prisma.productCategory.upsert({
      where: { name }, update: {},
      create: { id: createId(), name }
    });
    cats[name] = c.id;
  }

  // ─── PRODUCTS (20) ───────────────────────────────────────────
  const productDefs = [
    // Raw Materials
    { name: 'Steel Rod 10mm',         sku: 'RM-001', cat: 'Raw Materials',  uom: 'pcs',  reorder: 500,  cost: 45.00,   sale: 65.00  },
    { name: 'Aluminium Sheet 2mm',    sku: 'RM-002', cat: 'Raw Materials',  uom: 'sheet',reorder: 200,  cost: 180.00,  sale: 240.00 },
    { name: 'Copper Wire 2.5mm',      sku: 'RM-003', cat: 'Raw Materials',  uom: 'kg',   reorder: 100,  cost: 820.00,  sale: 950.00 },
    { name: 'PVC Pipe 50mm',          sku: 'RM-004', cat: 'Raw Materials',  uom: 'm',    reorder: 300,  cost: 35.00,   sale: 55.00  },
    { name: 'Mild Steel Plate 5mm',   sku: 'RM-005', cat: 'Raw Materials',  uom: 'pcs',  reorder: 150,  cost: 520.00,  sale: 680.00 },
    // Finished Goods
    { name: 'Motor Assembly 5HP',     sku: 'FG-001', cat: 'Finished Goods', uom: 'unit', reorder: 20,   cost: 4200.00, sale: 5800.00},
    { name: 'Pump Housing Type A',    sku: 'FG-002', cat: 'Finished Goods', uom: 'unit', reorder: 15,   cost: 1800.00, sale: 2400.00},
    { name: 'Gear Box 1:4 Ratio',     sku: 'FG-003', cat: 'Finished Goods', uom: 'unit', reorder: 10,   cost: 3600.00, sale: 4800.00},
    { name: 'Control Panel 3-Phase',  sku: 'FG-004', cat: 'Finished Goods', uom: 'unit', reorder: 8,    cost: 8500.00, sale: 12000.0},
    { name: 'Conveyor Belt 2m',       sku: 'FG-005', cat: 'Finished Goods', uom: 'unit', reorder: 5,    cost: 2200.00, sale: 3100.00},
    // Packaging
    { name: 'Wooden Pallet 1200mm',   sku: 'PK-001', cat: 'Packaging',      uom: 'pcs',  reorder: 100,  cost: 380.00,  sale: 480.00 },
    { name: 'Bubble Wrap Roll 100m',  sku: 'PK-002', cat: 'Packaging',      uom: 'roll', reorder: 50,   cost: 250.00,  sale: 320.00 },
    { name: 'Stretch Film 400mm',     sku: 'PK-003', cat: 'Packaging',      uom: 'roll', reorder: 80,   cost: 95.00,   sale: 140.00 },
    { name: 'Corrugated Box L',       sku: 'PK-004', cat: 'Packaging',      uom: 'pcs',  reorder: 200,  cost: 28.00,   sale: 42.00  },
    { name: 'Binding Strap 16mm',     sku: 'PK-005', cat: 'Packaging',      uom: 'kg',   reorder: 30,   cost: 120.00,  sale: 165.00 },
    // Consumables
    { name: 'Cutting Disc 115mm',     sku: 'CN-001', cat: 'Consumables',    uom: 'pcs',  reorder: 200,  cost: 18.00,   sale: 28.00  },
    { name: 'Welding Electrode 3.2',  sku: 'CN-002', cat: 'Consumables',    uom: 'kg',   reorder: 50,   cost: 85.00,   sale: 120.00 },
    { name: 'Lubricant Oil 5L',       sku: 'CN-003', cat: 'Consumables',    uom: 'can',  reorder: 20,   cost: 680.00,  sale: 880.00 },
    { name: 'Safety Gloves (pair)',   sku: 'CN-004', cat: 'Consumables',    uom: 'pair', reorder: 100,  cost: 45.00,   sale: 70.00  },
    { name: 'Drill Bit Set 13pc',     sku: 'CN-005', cat: 'Consumables',    uom: 'set',  reorder: 30,   cost: 320.00,  sale: 480.00 },
  ];

  const products: Record<string, string> = {};
  for (const p of productDefs) {
    const prod = await prisma.product.upsert({
      where: { sku: p.sku }, update: {},
      create: {
        id: createId(), name: p.name, sku: p.sku,
        categoryId: cats[p.cat], unitOfMeasure: p.uom,
        reorderPoint: p.reorder, costPrice: p.cost, salePrice: p.sale,
        createdBy: admin.id,
      }
    });
    products[p.sku] = prod.id;
  }

  console.log('  ✓ Products (20)');

  // ─── STOCK MOVES — 200 HISTORICAL MOVES ──────────────────────
  // Inject realistic historical data over the past 30 days
  // This data drives: stock levels, risk predictor, anomaly detection

  const moves: any[] = [];
  const now   = new Date();
  const users = [manager.id, staff1.id, staff2.id];

  function daysAgo(d: number): Date {
    return new Date(now.getTime() - d * 24 * 60 * 60 * 1000);
  }
  function rand(min: number, max: number): number {
    return Math.floor(Math.random() * (max - min + 1)) + min;
  }
  function pick<T>(arr: T[]): T {
    return arr[Math.floor(Math.random() * arr.length)];
  }

  // Create a dummy operation for each historical batch
  async function createDummyOp(type: string, ref: string, date: Date) {
    return prisma.operation.create({
      data: {
        id: createId(), reference: ref, type, status: 'done',
        warehouseId: warehouse.id,
        scheduledDate: date,
        validatedAt: date,
        validatedById: manager.id,
        createdById: staff1.id,
        counterparty: type === 'receipt' ? 'Historical Supplier' : 'Historical Customer',
      }
    });
  }

  // 1. Seed initial stock: large receipt for each product into various racks
  //    30 days ago — gives us the "base stock"
  const internalRacks = ['A1','A2','A3','A4','A5','A6','B1','B2','B3','B4','B5','B6'];
  const initOp = await createDummyOp('receipt', 'REC/SEED/0001', daysAgo(30));

  for (const [sku, productId] of Object.entries(products)) {
    const rack = pick(internalRacks);
    const qty  = rand(400, 1200);
    moves.push({
      id: createId(), productId, fromLocationId: null,
      toLocationId: locations[rack],
      quantity: qty, referenceType: 'receipt',
      referenceId: initOp.id, movedById: pick(users),
      movedAt: daysAgo(30),
    });
  }

  // 2. Daily delivery moves for last 30 days (drives Risk Predictor data)
  //    Vary velocity: some products move fast, some slow
  const fastMovers = ['RM-001','RM-004','CN-001','PK-004','CN-004'];
  const slowMovers = ['FG-003','FG-004','FG-005','RM-005'];

  for (let day = 29; day >= 1; day--) {
    const delOp = await createDummyOp('delivery', `DEL/SEED/${String(30 - day).padStart(4,'0')}`, daysAgo(day));
    const moveDate = daysAgo(day);

    // Fast movers: 3–5 deliveries per day
    for (const sku of fastMovers) {
      const qty  = rand(20, 80);
      const rack = pick(internalRacks);
      moves.push({
        id: createId(), productId: products[sku],
        fromLocationId: locations[rack], toLocationId: null,
        quantity: qty, referenceType: 'delivery',
        referenceId: delOp.id, movedById: pick(users), movedAt: moveDate,
      });
    }

    // Slow movers: 1 delivery every 5 days
    if (day % 5 === 0) {
      for (const sku of slowMovers) {
        const qty  = rand(2, 8);
        const rack = pick(['B3','B4','B5','B6']);
        moves.push({
          id: createId(), productId: products[sku],
          fromLocationId: locations[rack], toLocationId: null,
          quantity: qty, referenceType: 'delivery',
          referenceId: delOp.id, movedById: pick(users), movedAt: moveDate,
        });
      }
    }

    // Mid movers: every 2–3 days
    for (const sku of ['RM-002','RM-003','PK-001','PK-002','CN-002']) {
      if (day % 3 === 0) {
        const qty  = rand(10, 35);
        const rack = pick(internalRacks);
        moves.push({
          id: createId(), productId: products[sku],
          fromLocationId: locations[rack], toLocationId: null,
          quantity: qty, referenceType: 'delivery',
          referenceId: delOp.id, movedById: pick(users), movedAt: moveDate,
        });
      }
    }
  }

  // 3. Replenishment receipts — top up every 10 days
  for (const dayBatch of [20, 10]) {
    const repOp = await createDummyOp('receipt', `REC/SEED/${dayBatch}`, daysAgo(dayBatch));
    for (const sku of fastMovers) {
      const rack = pick(internalRacks);
      moves.push({
        id: createId(), productId: products[sku],
        fromLocationId: null, toLocationId: locations[rack],
        quantity: rand(300, 600), referenceType: 'receipt',
        referenceId: repOp.id, movedById: pick(users), movedAt: daysAgo(dayBatch),
      });
    }
  }

  // 4. Internal transfers — 10 transfers scattered across the month
  for (let i = 0; i < 10; i++) {
    const fromRack = pick(internalRacks);
    let toRack = pick(internalRacks);
    while (toRack === fromRack) toRack = pick(internalRacks); // ensure different

    const trfOp = await createDummyOp('transfer', `TRF/SEED/${String(i+1).padStart(4,'0')}`, daysAgo(rand(1,28)));
    const sku = pick(Object.keys(products));
    const qty = rand(20, 100);
    const moveDate = daysAgo(rand(1, 28));

    moves.push(
      { id: createId(), productId: products[sku], fromLocationId: locations[fromRack], toLocationId: null,               quantity: qty, referenceType: 'transfer', referenceId: trfOp.id, movedById: pick(users), movedAt: moveDate },
      { id: createId(), productId: products[sku], fromLocationId: null,                toLocationId: locations[toRack],  quantity: qty, referenceType: 'transfer', referenceId: trfOp.id, movedById: pick(users), movedAt: moveDate }
    );
  }

  // 5. ANOMALY SEED: inject suspicious adjustments and after-hours activity
  console.log('  ⚠ Injecting anomalies for detector...');

  // Rule 1: Adjustment Spikes
  const anomalyOp = await createDummyOp('adjustment', 'ADJ/SEED/0001', daysAgo(1));
  
  // Spike 1: RM-001 (Previously added)
  moves.push({
    id: createId(), productId: products['RM-001'],
    fromLocationId: locations['A1'], toLocationId: null,
    quantity: 180,  // ~4.5x the average
    referenceType: 'adjustment',
    referenceId: anomalyOp.id, movedById: staff1.id, movedAt: daysAgo(1),
  });

  // Spike 2: CN-001 (Fast mover, avg ~50/day). Adding adjustment of 250 units. Ratio: 5x
  moves.push({
    id: createId(), productId: products['CN-001'],
    fromLocationId: locations['B1'], toLocationId: null,
    quantity: 250,
    referenceType: 'adjustment',
    referenceId: anomalyOp.id, movedById: staff2.id, movedAt: daysAgo(1),
  });

  // Rule 4: After-Hours Activity (Hour < 7 or >= 20)
  // We need to create Operations with specific validated_at timestamps
  const midnight = new Date(); midnight.setHours(2, 15, 0, 0); // 2:15 AM
  const lateNight = new Date(); lateNight.setHours(23, 45, 0, 0); // 11:45 PM

  await prisma.operation.createMany({
    data: [
      {
        id: createId(), reference: 'DEL/ANOMALY/001', type: 'delivery', status: 'done',
        warehouseId: warehouse.id, scheduledDate: daysAgo(0),
        validatedAt: midnight, validatedById: staff1.id, createdById: staff2.id,
        counterparty: 'Night Crawler Logistics'
      },
      {
        id: createId(), reference: 'REC/ANOMALY/002', type: 'receipt', status: 'done',
        warehouseId: warehouse.id, scheduledDate: daysAgo(0),
        validatedAt: lateNight, validatedById: staff2.id, createdById: manager.id,
        counterparty: 'Late Night Supplies'
      }
    ]
  });

  // Insert all stock moves in batches
  const BATCH_SIZE = 50;
  for (let i = 0; i < moves.length; i += BATCH_SIZE) {
    await prisma.stockMove.createMany({ data: moves.slice(i, i + BATCH_SIZE) });
  }

  console.log(`  ✓ Stock Moves (${moves.length})`);

  // ─── APP SETTINGS ─────────────────────────────────────────────
  const settings = [
    { key: 'app_name',                    value: 'CoreInventory'  },
    { key: 'default_timezone',            value: 'Asia/Kolkata'   },
    { key: 'draft_expiry_days',           value: '30'             },
    { key: 'low_stock_check_interval',    value: '30'             },
    { key: 'anomaly_threshold_multiplier',value: '3'              },
    { key: 'backup_retention_days',       value: '30'             },
  ];
  for (const s of settings) {
    await prisma.appSetting.upsert({
      where: { key: s.key }, update: {}, create: s
    });
  }

  // ─── REF COUNTERS ─────────────────────────────────────────────
  const year = new Date().getFullYear();
  for (const prefix of ['REC','DEL','TRF','ADJ']) {
    await prisma.$executeRaw`
      INSERT INTO ref_counters (prefix, year, counter)
      VALUES (${prefix}, ${year}, 0)
      ON CONFLICT (prefix, year) DO NOTHING
    `;
  }

  console.log('\n✅ Seed complete!');
  console.log('   Admin:   admin@coreinventory.com  /  Admin@123!');
  console.log('   Manager: manager@coreinventory.com  /  Admin@123!');
  console.log('   Staff:   staff1@coreinventory.com  /  Staff@123!');
}

main()
  .catch((e) => { console.error('❌ Seed failed:', e); process.exit(1); })
  .finally(() => prisma.$disconnect());
