import prisma from '../../config/database';
import { Prisma } from '@prisma/client';
import { BusinessError } from '../../shared/middleware/errorHandler';
import { createStockMoves, getStockOnHand } from '../../shared/utils/ledger';
import { generateReference } from '../../shared/utils/referenceGen';
import { socketEmitter } from '../../shared/events/socketEmitter';

const PREFIX_MAP = { receipt: 'REC', delivery: 'DEL', transfer: 'TRF', adjustment: 'ADJ' } as const;

export async function createOperation(data: any, userId: string) {
  const prefix = PREFIX_MAP[data.type as keyof typeof PREFIX_MAP];
  const reference = await generateReference(prefix);

  return prisma.operation.create({
    data: {
      reference,
      type: data.type,
      warehouseId: data.warehouseId,
      fromLocationId: data.fromLocationId,
      toLocationId: data.toLocationId,
      counterparty: data.counterparty,
      scheduledDate: data.scheduledDate ? new Date(data.scheduledDate) : null,
      notes: data.notes,
      reason: data.reason,
      createdById: userId,
      lines: {
        create: data.lines.map((l: any) => ({
          productId: l.productId,
          locationId: l.locationId,
          qtyExpected: l.qtyExpected,
          theoreticalQty: l.theoreticalQty
        }))
      }
    },
    include: { lines: true }
  });
}

export async function getOperations(options: any) {
  const { type, status, warehouseId, search, page, pageSize } = options;
  const skip = (page - 1) * pageSize;

  let where: Prisma.OperationWhereInput = {};
  if (type) where.type = type;
  if (status) where.status = { in: status.split(',') };
  if (warehouseId) where.warehouseId = warehouseId;
  if (search) where.reference = { contains: search };

  const items = await prisma.operation.findMany({
    where, skip, take: pageSize,
    orderBy: { createdAt: 'desc' },
    include: { createdBy: { select: { fullName: true } } }
  });
  const total = await prisma.operation.count({ where });

  return { items, total, meta: { page, pageSize, total } };
}

export async function getOperationById(id: string) {
  return prisma.operation.findUniqueOrThrow({
    where: { id },
    include: { lines: { include: { product: true, location: true } } }
  });
}

export async function updateOperation(id: string, data: any) {
  const op = await prisma.operation.findUniqueOrThrow({ where: { id } });
  if (['done', 'cancelled'].includes(op.status)) throw new BusinessError('Cannot edit completed or cancelled operation', 422);

  return prisma.operation.update({ where: { id }, data });
}

export async function unreadyOperation(id: string) {
  // Can only transition from draft to ready/waiting, or cancel
  return prisma.operation.update({ where: { id }, data: { status: 'cancelled' } });
}

export async function updateLineQty(id: string, lineId: string, qtyDone: number) {
  const op = await prisma.operation.findUniqueOrThrow({ where: { id } });
  if (['done', 'cancelled'].includes(op.status)) throw new BusinessError('Cannot edit completed or cancelled operation', 422);

  return prisma.operationLine.update({
    where: { id: lineId, operationId: id },
    data: { qtyDone }
  });
}


// VALIDATION LOGIC

function bustKpiCache() {
  // no-op placeholder for memory cache (we'll implement this if we reach dashboard cache)
}

export async function validateReceipt(operationId: string, userId: string) {
  return prisma.$transaction(async (tx) => {
    const op = await tx.operation.findUniqueOrThrow({ where: { id: operationId }, include: { lines: true } });
    if (op.status !== 'ready') throw new BusinessError('Operation must be in ready status to validate', 422);
    if (op.type !== 'receipt') throw new BusinessError('Operation is not a receipt', 400);

    const zeroLines = op.lines.filter(l => l.qtyDone <= 0);
    if (zeroLines.length > 0) throw new BusinessError(`${zeroLines.length} lines have no done quantity entered`, 422);

    await createStockMoves(
      op.lines.map(line => ({
        productId: line.productId, fromLocationId: null, toLocationId: line.locationId,
        quantity: line.qtyDone, referenceType: 'receipt', referenceId: operationId,
        referenceLineId: line.id, movedById: userId,
      })), tx
    );

    return tx.operation.update({ where: { id: operationId }, data: { status: 'done', validatedAt: new Date(), validatedById: userId } });
  }).then(op => {
    if (op.warehouseId) {
      socketEmitter.emit('receipt:validated', { operationId: op.id, warehouseId: op.warehouseId });
      socketEmitter.emit('stock:updated', { warehouseId: op.warehouseId });
    }
    bustKpiCache();
    return op;
  });
}

export async function validateDelivery(operationId: string, userId: string) {
  return prisma.$transaction(async (tx) => {
    const op = await tx.operation.findUniqueOrThrow({ where: { id: operationId }, include: { lines: true } });
    if (op.status !== 'ready') throw new BusinessError('Must be ready status', 422);
    if (op.type !== 'delivery') throw new BusinessError('Not a delivery', 400);

    for (const line of op.lines) {
      const available = await getStockOnHand(line.productId, line.locationId, tx);
      if (available < line.qtyDone) {
        throw new BusinessError(`Insufficient stock for product ${line.productId} at location ${line.locationId}. Available: ${available}, Requested: ${line.qtyDone}`, 422);
      }
    }

    await createStockMoves(
      op.lines.map(line => ({
        productId: line.productId, fromLocationId: line.locationId, toLocationId: null,
        quantity: line.qtyDone, referenceType: 'delivery', referenceId: operationId,
        referenceLineId: line.id, movedById: userId,
      })), tx
    );

    return tx.operation.update({ where: { id: operationId }, data: { status: 'done', validatedAt: new Date(), validatedById: userId } });
  }).then(op => {
    if (op.warehouseId) {
      socketEmitter.emit('delivery:validated', { operationId: op.id });
      socketEmitter.emit('stock:updated', { warehouseId: op.warehouseId });
    }
    bustKpiCache();
    return op;
  });
}

export async function validateTransfer(operationId: string, userId: string) {
  return prisma.$transaction(async (tx) => {
    const op = await tx.operation.findUniqueOrThrow({ where: { id: operationId }, include: { lines: true } });
    if (op.status !== 'ready') throw new BusinessError('Must be ready', 422);
    if (!op.fromLocationId || !op.toLocationId) throw new BusinessError('Transfer must have from and to locations', 400);

    for (const line of op.lines) {
      const available = await getStockOnHand(line.productId, op.fromLocationId, tx);
      if (available < line.qtyDone) throw new BusinessError(`Insufficient stock for product ${line.productId}`, 422);
    }

    await createStockMoves(
      op.lines.flatMap(line => [
        { productId: line.productId, fromLocationId: op.fromLocationId, toLocationId: null, quantity: line.qtyDone, referenceType: 'transfer' as const, referenceId: operationId, referenceLineId: line.id, movedById: userId },
        { productId: line.productId, fromLocationId: null, toLocationId: op.toLocationId, quantity: line.qtyDone, referenceType: 'transfer' as const, referenceId: operationId, referenceLineId: line.id, movedById: userId }
      ]), tx
    );

    return tx.operation.update({ where: { id: operationId }, data: { status: 'done', validatedAt: new Date(), validatedById: userId } });
  }).then(op => {
    if (op.warehouseId) {
      socketEmitter.emit('transfer:validated', { operationId: op.id });
      socketEmitter.emit('stock:updated', { warehouseId: op.warehouseId });
    }
    bustKpiCache();
    return op;
  });
}

export async function validateAdjustment(operationId: string, userId: string) {
  return prisma.$transaction(async (tx) => {
    const op = await tx.operation.findUniqueOrThrow({ where: { id: operationId }, include: { lines: true } });
    if (op.status !== 'ready') throw new BusinessError('Must be ready', 422);
    if (!op.reason) throw new BusinessError('Adjustment reason is required', 422);

    for (const line of op.lines) {
      const system = await getStockOnHand(line.productId, line.locationId, tx);
      const real = line.qtyDone;
      const delta = real - system;

      if (delta === 0) continue;

      await createStockMoves([{
        productId: line.productId, fromLocationId: delta < 0 ? line.locationId : null, toLocationId: delta > 0 ? line.locationId : null,
        quantity: Math.abs(delta), referenceType: 'adjustment', referenceId: operationId,
        referenceLineId: line.id, movedById: userId,
      }], tx);
    }

    return tx.operation.update({ where: { id: operationId }, data: { status: 'done', validatedAt: new Date(), validatedById: userId } });
  }).then(op => {
    if (op.warehouseId) {
      socketEmitter.emit('stock:updated', { warehouseId: op.warehouseId });
    }
    bustKpiCache();
    return op;
  });
}
