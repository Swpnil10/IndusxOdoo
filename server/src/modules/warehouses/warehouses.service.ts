import prisma from '../../config/database';

export async function getWarehouses() {
  return prisma.warehouse.findMany({ where: { isActive: true } });
}

export async function createWarehouse(data: any) {
  return prisma.warehouse.create({ data });
}

export async function getWarehouseById(id: string) {
  return prisma.warehouse.findUniqueOrThrow({ where: { id } });
}

export async function updateWarehouse(id: string, data: any) {
  return prisma.warehouse.update({ where: { id }, data });
}

export async function getWarehouseLocations(warehouseId: string) {
  return prisma.location.findMany({ where: { warehouseId, isActive: true } });
}

export async function createLocation(warehouseId: string, data: any) {
  return prisma.location.create({ data: { ...data, warehouseId } });
}

export async function updateLocation(id: string, data: any) {
  return prisma.location.update({ where: { id }, data });
}

export async function deleteLocation(id: string) {
  return prisma.location.update({ where: { id }, data: { isActive: false } });
}
