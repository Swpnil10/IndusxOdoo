import test from 'node:test';
import assert from 'node:assert/strict';
import { detectAdjustmentSpikes } from '../anomalyDetector';
import prisma from '../../config/database';

test('detectAdjustmentSpikes detects anomalies based on threshold', async () => {
  // Since this interacts directly with the DB, we run it against the seeded data.
  // We seeded one adjustment for RM-001 that is 4x the daily average.
  const flags = await detectAdjustmentSpikes(3);

  // Should have at least one flag for the seeded anomaly.
  const seededAnomaly = flags.find(f => f.sku === 'RM-001' && f.ruleId === 'ADJ_SPIKE');
  
  assert.ok(seededAnomaly, 'Failed to detect seeded adjustment spike on RM-001.');
  assert.equal(seededAnomaly.severity, 'HIGH');
  assert.ok(seededAnomaly.ratio >= 3, 'Ratio should be at least 3x the threshold.');
});

test('Finished DB testing', () => {
  // We can just disconnect after tests if we ran any DB logic.
  prisma.$disconnect();
});
