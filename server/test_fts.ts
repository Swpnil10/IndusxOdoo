import prisma from './src/config/database';

async function test() {
  try {
    const res = await prisma.$queryRawUnsafe("SELECT * FROM products_fts WHERE products_fts MATCH 'Vacuum*' ORDER BY rank");
    console.log(res);
  } catch (err: any) {
    console.error("ERROR MESSAGE:", err.message);
  }
}
test();
