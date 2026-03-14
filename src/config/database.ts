import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient({
  log: process.env.NODE_ENV === 'development'
    ? ['query', 'warn', 'error']
    : ['warn', 'error'],
});

// Run PRAGMAs on every new connection
// These MUST be set before any queries run
export async function configureSQLite(): Promise<void> {
  await prisma.$queryRawUnsafe(`PRAGMA journal_mode = WAL`);
  await prisma.$queryRawUnsafe(`PRAGMA foreign_keys = ON`);
  await prisma.$queryRawUnsafe(`PRAGMA synchronous  = NORMAL`);
  await prisma.$queryRawUnsafe(`PRAGMA busy_timeout = 5000`);
  await prisma.$queryRawUnsafe(`PRAGMA cache_size   = -32000`);  // 32 MB
  await prisma.$queryRawUnsafe(`PRAGMA temp_store   = MEMORY`);

  // Run remaining initialization in a try-catch because it depends on tables existing.
  // Prisma might not have pushed the schema yet on the very first start.
  try {
    // CRITICAL: install append-only triggers on stock_moves
    // These prevent any UPDATE or DELETE on the ledger — ever
    await prisma.$executeRawUnsafe(`
      CREATE TRIGGER IF NOT EXISTS prevent_stock_move_update
      BEFORE UPDATE ON stock_moves
      BEGIN
        SELECT RAISE(ABORT, 'stock_moves is append-only. UPDATE is prohibited.');
      END
    `);
    await prisma.$executeRawUnsafe(`
      CREATE TRIGGER IF NOT EXISTS prevent_stock_move_delete
      BEFORE DELETE ON stock_moves
      BEGIN
        SELECT RAISE(ABORT, 'stock_moves is append-only. DELETE is prohibited.');
      END
    `);

    // FTS5 virtual table for product search (no Elasticsearch needed)
    await prisma.$executeRawUnsafe(`
      CREATE VIRTUAL TABLE IF NOT EXISTS products_fts
      USING fts5(id UNINDEXED, name, sku, content='products', content_rowid='rowid')
    `);
    await prisma.$executeRawUnsafe(`
      CREATE TRIGGER IF NOT EXISTS products_fts_insert
      AFTER INSERT ON products
      BEGIN INSERT INTO products_fts(id, name, sku) VALUES (new.id, new.name, new.sku); END
    `);
    await prisma.$executeRawUnsafe(`
      CREATE TRIGGER IF NOT EXISTS products_fts_update
      AFTER UPDATE ON products
      BEGIN
        DELETE FROM products_fts WHERE id = old.id;
        INSERT INTO products_fts(id, name, sku) VALUES (new.id, new.name, new.sku);
      END
    `);
    console.log('[Database] Triggers and FTS initialized');
  } catch (e) {
    console.warn('[Database] Skipping trigger initialization (likely tables not created yet)');
  }
}

export default prisma;
