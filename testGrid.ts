import { getWarehouseGrid } from './src/modules/dashboard/dashboard.service';
import prisma from './src/config/database';

async function test() {
  console.log('Testing getWarehouseGrid...');
  try {
    const data = await getWarehouseGrid();
    console.log('Success!', data.length, 'locations found.');
    console.log(JSON.stringify(data.slice(0, 1), null, 2));
  } catch (err) {
    console.error('FAILED:', err);
  } finally {
    await prisma.$disconnect();
  }
}

test();
