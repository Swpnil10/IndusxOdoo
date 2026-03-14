import { runAnomalyDetection as runAlgo } from '../algorithms/anomalyDetector';

export async function runAnomalyDetection(): Promise<void> {
  console.log('[Job] Running Algorithmic Anomaly Detector...');
  try {
    const flags = await runAlgo();
    if (flags.length === 0) {
      console.log('[Job] No anomalies detected.');
    }
  } catch (error) {
    console.error('[Job] Anomaly Detector failed:', error);
  }
}
