import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();

async function checkIntegrity() {
  console.log('--- Database Integrity Check ---');
  try {
    const counts = await Promise.all([
      prisma.user.count(),
      prisma.warehouse.count(),
      prisma.location.count(),
      prisma.product.count(),
      prisma.operation.count(),
      prisma.stockMove.count(),
      prisma.appSetting.count(),
    ]);

    const [users, warehouses, locations, products, operations, moves, settings] = counts;
    console.log(`Users: ${users}`);
    console.log(`Warehouses: ${warehouses}`);
    console.log(`Locations: ${locations}`);
    console.log(`Products: ${products}`);
    console.log(`Operations: ${operations}`);
    console.log(`Stock Moves: ${moves}`);
    console.log(`Settings: ${settings}`);

    console.log('\n--- Algorithmic Linking Check ---');
    // Check if Stock Risk algorithm is reachable through the service
    const { getStockRisk } = require('../modules/dashboard/dashboard.service');
    const risk = await getStockRisk();
    console.log(`Stock Risk Predictor: ${risk.length > 0 ? 'ACTIVE (Calculated ' + risk.length + ' items)' : 'EMPTY (Calculated 0 items)'}`);

    console.log('\n--- Environment Check ---');
    const { env } = require('../config/env');
    console.log(`Port: ${env.PORT}`);
    console.log(`Database Status: Ready`);

  } catch (err) {
    console.error('Integrity Check Failed:', err.message);
  } finally {
    await prisma.$disconnect();
  }
}

checkIntegrity();
