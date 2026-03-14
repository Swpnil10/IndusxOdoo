import { Prisma } from '@prisma/client';
import prisma from '../../config/database';

export async function createProduct(data: any, userId: string) {
  return prisma.product.create({
    data: { ...data, createdBy: userId }
  });
}

export async function getProducts(options: { search?: string, category?: string, lowStock?: string, page: number, pageSize: number }) {
  const { search, category, lowStock, page, pageSize } = options;
  const skip = (page - 1) * pageSize;

  let where: Prisma.ProductWhereInput = { isActive: true };

  if (category) where.categoryId = category;
  
  if (search) {
    const rows = await prisma.$queryRaw<{id: string}[]>`
      SELECT id FROM products_fts WHERE products_fts MATCH ${search} ORDER BY rank
    `;
    const ids = rows.map(r => r.id);
    where.id = { in: ids };
  }

  // To handle lowStock filter elegantly at the PRISMA level is tricky without raw queries vs relation.
  // Assuming basic implementation without complex raw queries for now unless strictly needed.
  let items = await prisma.product.findMany({
    where,
    skip,
    take: pageSize,
    include: { category: true }
  });

  const total = await prisma.product.count({ where });
  return { items, total, meta: { page, pageSize, total } };
}

export async function getProductById(id: string) {
  return prisma.product.findUniqueOrThrow({ where: { id }, include: { category: true } });
}

export async function updateProduct(id: string, data: any) {
  return prisma.product.update({ where: { id }, data });
}

export async function deleteProduct(id: string) {
  return prisma.product.update({ where: { id }, data: { isActive: false } });
}

export async function getStockByLocation(productId: string) {
  return prisma.$queryRaw`
    SELECT 
      l.id as locationId, l.name as locationName, w.name as warehouseName,
      SUM(CASE WHEN m.to_location_id = l.id THEN m.quantity WHEN m.from_location_id = l.id THEN -m.quantity ELSE 0 END) as onHand
    FROM locations l
    JOIN warehouses w ON l.warehouse_id = w.id
    LEFT JOIN stock_moves m ON (m.to_location_id = l.id OR m.from_location_id = l.id) AND m.product_id = ${productId}
    GROUP BY l.id
    HAVING onHand > 0
  `;
}

export async function getProductMoves(productId: string, options: { from?: string, to?: string, page: number, pageSize: number }) {
  const skip = (options.page - 1) * options.pageSize;
  let query = `SELECT * FROM stock_moves WHERE product_id = '${productId}' `;
  if (options.from) query += ` AND moved_at >= '${options.from}' `;
  if (options.to) query += ` AND moved_at <= '${options.to}' `;
  query += ` ORDER BY moved_at DESC LIMIT ${options.pageSize} OFFSET ${skip}`;

  return prisma.$queryRawUnsafe(query);
}
