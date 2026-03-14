export const ok = (data: any, meta?: any) => ({ success: true, data, meta });
export const error = (message: string, code = 'ERROR', details?: any) =>
  ({ success: false, error: { code, message, details } });
