import cron from 'node-cron';
import { runLowStockCheck }  from './lowStockChecker';
import { runAnomalyDetection } from './anomalyDetector';  // Module 3
import { runTokenCleanup }   from './tokenCleanup';
import { runBackup }         from './backupJob';

export function startScheduler(): void {
  // Low stock check — every 30 minutes
  cron.schedule('*/30 * * * *', () => runLowStockCheck().catch(console.error));

  // Anomaly detection — every 30 minutes (offset by 15)
  cron.schedule('15,45 * * * *', () => runAnomalyDetection().catch(console.error));

  // Token cleanup — daily 02:00
  cron.schedule('0 2 * * *', () => runTokenCleanup().catch(console.error));

  // DB backup — daily 03:30
  cron.schedule('30 3 * * *', () => runBackup().catch(console.error));

  console.log('[Scheduler] All jobs registered');
}
