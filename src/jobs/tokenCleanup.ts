import prisma from '../config/database';

export async function runTokenCleanup(): Promise<void> {
  // Delete revoked tokens where expiresAt is in the past
  const result = await prisma.revokedToken.deleteMany({
    where: { expiresAt: { lt: new Date() } }
  });

  // Also clean up OTP tokens that are used or expired to save space
  const otpResult = await prisma.otpToken.deleteMany({
    where: {
      OR: [
        { used: true },
        { expiresAt: { lt: new Date() } }
      ]
    }
  });

  if (result.count > 0 || otpResult.count > 0) {
    console.log(`[Token Cleanup] Removed ${result.count} revoked tokens, ${otpResult.count} OTP tokens`);
  }
}
