import prisma from '../config/database';
import { socketEmitter } from '../shared/events/socketEmitter';

export interface AnomalyFlag {
  ruleId:      string;
  severity:    'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW';
  productId?:  string;
  productName?: string;
  sku?:         string;
  operationId?: string;
  reference?:   string;
  userId?:      string;
  userName?:    string;
  value:        number;     // The triggering value
  baseline:     number;     // The expected baseline
  ratio:        number;     // value / baseline
  description:  string;
  detectedAt:   string;     // ISO timestamp
}

// ── Rule 1: Adjustment Spike ──────────────────────────────────────────────────
export async function detectAdjustmentSpikes(
  thresholdMultiplier: number
): Promise<AnomalyFlag[]> {
  const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString();
  const flags: AnomalyFlag[] = [];

  // Get 7-day average daily outflow per product (baseline)
  const baselines = await prisma.$queryRaw<{product_id: string; avg_daily: number}[]>`
    SELECT product_id, SUM(quantity) / 7.0 AS avg_daily
    FROM stock_moves
    WHERE from_location_id IS NOT NULL
      AND reference_type != 'adjustment'
      AND moved_at >= ${sevenDaysAgo}
    GROUP BY product_id
    HAVING avg_daily > 0
  `;

  const baselineMap = new Map(baselines.map(b => [b.product_id, Number(b.avg_daily)]));

  // Get all recent adjustments
  const adjustments = await prisma.$queryRaw<{
    product_id: string; product_name: string; sku: string;
    operation_id: string; reference: string; quantity: number; moved_by_id: string; user_name: string;
  }[]>`
    SELECT sm.product_id, p.name AS product_name, p.sku,
           sm.reference_id AS operation_id, op.reference, sm.quantity,
           sm.moved_by_id, u.full_name AS user_name
    FROM stock_moves sm
    JOIN products p ON p.id = sm.product_id
    JOIN operations op ON op.id = sm.reference_id
    JOIN users u ON u.id = sm.moved_by_id
    WHERE sm.reference_type = 'adjustment'
      AND sm.moved_at >= ${sevenDaysAgo}
  `;

  for (const adj of adjustments) {
    const baseline = baselineMap.get(adj.product_id);
    if (!baseline) continue;

    const ratio = Number(adj.quantity) / baseline;
    if (ratio >= thresholdMultiplier) {
      flags.push({
        ruleId:      'ADJ_SPIKE',
        severity:    'HIGH',
        productId:   adj.product_id,
        productName: adj.product_name,
        sku:         adj.sku,
        operationId: adj.operation_id,
        reference:   adj.reference,
        userId:      adj.moved_by_id,
        userName:    adj.user_name,
        value:       Number(adj.quantity),
        baseline,
        ratio:       Math.round(ratio * 10) / 10,
        description: `Adjustment of ${adj.quantity} units for ${adj.product_name} is ${ratio.toFixed(1)}x the 7-day daily average (${baseline.toFixed(1)} units/day). Possible fraudulent write-off.`,
        detectedAt:  new Date().toISOString(),
      });
    }
  }

  return flags;
}

// ── Rule 2: Repeated Negative Adjustments ────────────────────────────────────
async function detectRepeatedNegativeAdjustments(): Promise<AnomalyFlag[]> {
  const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString();

  const repeats = await prisma.$queryRaw<{
    product_id: string; product_name: string; sku: string; adj_count: number; total_loss: number;
  }[]>`
    SELECT sm.product_id, p.name AS product_name, p.sku,
           COUNT(*) AS adj_count, SUM(sm.quantity) AS total_loss
    FROM stock_moves sm
    JOIN products p ON p.id = sm.product_id
    WHERE sm.reference_type = 'adjustment'
      AND sm.from_location_id IS NOT NULL      -- Negative adjustment = stock reduced
      AND sm.moved_at >= ${sevenDaysAgo}
    GROUP BY sm.product_id
    HAVING adj_count >= 3
  `;

  return repeats.map(r => ({
    ruleId:      'ADJ_REPEAT',
    severity:    'HIGH' as const,
    productId:   r.product_id,
    productName: r.product_name,
    sku:         r.sku,
    value:       Number(r.adj_count),
    baseline:    2,  // threshold: 3+
    ratio:       Number(r.adj_count) / 2,
    description: `${r.product_name} has had ${r.adj_count} negative adjustments in the last 7 days, totalling ${r.total_loss} units lost. Possible gradual stock concealment.`,
    detectedAt:  new Date().toISOString(),
  }));
}

// ── Rule 3: Phantom Delivery ──────────────────────────────────────────────────
async function detectPhantomDeliveries(): Promise<AnomalyFlag[]> {
  const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString();

  const phantoms = await prisma.$queryRaw<{
    product_id: string; product_name: string; sku: string;
    total_delivered: number; total_received: number; operation_id: string; reference: string;
  }[]>`
    WITH
    receipts_30d AS (
      SELECT product_id, SUM(quantity) AS total_received
      FROM stock_moves WHERE reference_type = 'receipt' AND moved_at >= ${thirtyDaysAgo}
      GROUP BY product_id
    ),
    deliveries_30d AS (
      SELECT sm.product_id, SUM(sm.quantity) AS total_delivered,
             sm.reference_id AS operation_id, op.reference
      FROM stock_moves sm
      JOIN operations op ON op.id = sm.reference_id
      WHERE sm.reference_type = 'delivery'
        AND sm.moved_at >= ${thirtyDaysAgo}
        AND sm.from_location_id IS NOT NULL
      GROUP BY sm.product_id, sm.reference_id, op.reference
    )
    SELECT d.product_id, p.name AS product_name, p.sku,
           d.total_delivered, COALESCE(r.total_received, 0) AS total_received,
           d.operation_id, d.reference
    FROM deliveries_30d d
    JOIN products p ON p.id = d.product_id
    LEFT JOIN receipts_30d r ON r.product_id = d.product_id
    WHERE d.total_delivered > COALESCE(r.total_received, 0) * 1.1  -- 10% buffer
  `;

  return phantoms.map(p => ({
    ruleId:      'PHANTOM_DELIVERY',
    severity:    'CRITICAL' as const,
    productId:   p.product_id,
    productName: p.product_name,
    sku:         p.sku,
    operationId: p.operation_id,
    reference:   p.reference,
    value:       Number(p.total_delivered),
    baseline:    Number(p.total_received),
    ratio:       Number(p.total_received) > 0
      ? Math.round((Number(p.total_delivered) / Number(p.total_received)) * 10) / 10
      : 999,
    description: `Delivery ${p.reference} for ${p.product_name}: ${p.total_delivered} units dispatched but only ${p.total_received} received in last 30 days. Possible phantom delivery or stock mismatch.`,
    detectedAt:  new Date().toISOString(),
  }));
}

// ── Rule 4: After-Hours Activity ──────────────────────────────────────────────
async function detectAfterHoursActivity(): Promise<AnomalyFlag[]> {
  // SQLite time function: strftime('%H', datetime) returns 2-digit hour
  const oneDayAgo = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();

  const afterHours = await prisma.$queryRaw<{
    operation_id: string; reference: string; type: string;
    validated_at: string; user_id: string; user_name: string; hour: number;
  }[]>`
    SELECT op.id AS operation_id, op.reference, op.type,
           op.validated_at, op.validated_by_id AS user_id, u.full_name AS user_name,
           CAST(strftime('%H', op.validated_at) AS INTEGER) AS hour
    FROM operations op
    JOIN users u ON u.id = op.validated_by_id
    WHERE op.status = 'done'
      AND op.validated_at >= ${oneDayAgo}
      AND (
        CAST(strftime('%H', op.validated_at) AS INTEGER) < 7
        OR CAST(strftime('%H', op.validated_at) AS INTEGER) >= 20
      )
  `;

  return afterHours.map(a => ({
    ruleId:      'AFTER_HOURS',
    severity:    'MEDIUM' as const,
    operationId: a.operation_id,
    reference:   a.reference,
    userId:      a.user_id,
    userName:    a.user_name,
    value:       a.hour,
    baseline:    12,   // Expected: business hours (7–20)
    ratio:       1,
    description: `Operation ${a.reference} (${a.type}) was validated at ${a.validated_at} (hour ${a.hour}) by ${a.user_name} — outside business hours (07:00-20:00).`,
    detectedAt:  new Date().toISOString(),
  }));
}

// ── Main Detector ─────────────────────────────────────────────────────────────
export async function runAnomalyDetection(): Promise<AnomalyFlag[]> {
  const thresholdSetting = await prisma.appSetting.findUnique({
    where: { key: 'anomaly_threshold_multiplier' }
  });
  const threshold = thresholdSetting ? parseFloat(thresholdSetting.value) : 3;

  const [spikes, repeats, phantoms, afterHours] = await Promise.all([
    detectAdjustmentSpikes(threshold),
    detectRepeatedNegativeAdjustments(),
    detectPhantomDeliveries(),
    detectAfterHoursActivity(),
  ]);

  const allFlags = [...spikes, ...repeats, ...phantoms, ...afterHours];

  // Emit to managers via Socket.io if any flags found
  if (allFlags.length > 0) {
    socketEmitter.toManagers('anomaly:detected', {
      count: allFlags.length,
      critical: allFlags.filter(f => f.severity === 'CRITICAL').length,
      flags: allFlags.slice(0, 5),   // Send top 5 in real-time event
    });
    console.log(`[Anomaly] ${allFlags.length} flags detected (${allFlags.filter(f => f.severity === 'CRITICAL').length} CRITICAL)`);
  }

  return allFlags;
}
