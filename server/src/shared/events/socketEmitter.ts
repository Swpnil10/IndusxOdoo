import { io } from '../../index';

export const socketEmitter = {
  emit(event: string, payload: object, room?: string) {
    const target = room ? io.to(room) : io;
    target.emit(event, { ...payload, ts: new Date().toISOString() });
  },
  toWarehouse(warehouseId: string, event: string, payload: object) {
    io.to(`warehouse:${warehouseId}`).emit(event, { ...payload, ts: new Date().toISOString() });
  },
  toManagers(event: string, payload: object) {
    io.to('managers').emit(event, { ...payload, ts: new Date().toISOString() });
  }
};
