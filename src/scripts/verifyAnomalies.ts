import { runAnomalyDetection } from '../algorithms/anomalyDetector';
import prisma from '../config/database';

async function main() {
  const flags = await runAnomalyDetection();
  console.log('Detected Flags:', flags.map(f => ({ rule: f.ruleId, ref: f.reference, hour: f.value })));
}

main().finally(() => prisma.$disconnect());
