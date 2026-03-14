import prisma from '../../config/database';

export async function generateReference(
  prefix: 'REC' | 'DEL' | 'TRF' | 'ADJ'
): Promise<string> {
  const year = new Date().getFullYear();

  const result = await prisma.$transaction(async (tx) => {
    await tx.$executeRaw`
      INSERT INTO ref_counters (prefix, year, counter)
      VALUES (${prefix}, ${year}, 1)
      ON CONFLICT (prefix, year)
      DO UPDATE SET counter = counter + 1
    `;
    return tx.$queryRaw<[{ counter: number }]>`
      SELECT counter FROM ref_counters
      WHERE prefix = ${prefix} AND year = ${year}
    `;
  });

  return `${prefix}/${year}/${String(result[0].counter).padStart(4, '0')}`;
}
