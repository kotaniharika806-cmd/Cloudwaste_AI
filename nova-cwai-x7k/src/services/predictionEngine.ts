// ============================================================
// CloudWaste AI — Prediction Engine
// Deterministic trend-based waste prediction
// Future: Replace with ML model API call using same interface
// ============================================================

import type { DailySnapshot, PredictionResult, WasteStatus } from '@/types';
import { classifyStatus, calculateWasteScore } from './wasteAnalyzer';

/**
 * Generate deterministic 7-day historical snapshots for a resource.
 * Uses a seeded calculation based on resource properties.
 *
 * The trend is derived from a seed (resourceId + baselineCpu) to ensure
 * the same resource always produces the same history — no randomness.
 */
export function generateHistoricalData(
  resourceId: string,
  baseCpu: number,
  baseMemory: number,
  baseCost: number,
  trend: 'Improving' | 'Stable' | 'Degrading',
): DailySnapshot[] {
  // Seeded perturbation using resource id character codes
  const seed = resourceId.split('').reduce((acc, c) => acc + c.charCodeAt(0), 0);
  const perturbations = [
    ((seed % 7) - 3),    // day -7
    ((seed % 5) - 2),    // day -6
    ((seed % 9) - 4),    // day -5
    ((seed % 6) - 3),    // day -4
    ((seed % 4) - 2),    // day -3
    ((seed % 8) - 4),    // day -2
    ((seed % 3) - 1),    // day -1
  ];

  const trendDelta = trend === 'Degrading' ? -2.5 : trend === 'Improving' ? 1.5 : 0;

  const today = new Date();
  return perturbations.map((perturb, i) => {
    const date = new Date(today);
    date.setDate(today.getDate() - (7 - i));
    const dayOffset = (i - 6) * trendDelta;
    return {
      date: date.toISOString().split('T')[0],
      cpu: Math.max(1, Math.min(100, baseCpu + perturb + dayOffset)),
      memory: Math.max(1, Math.min(100, baseMemory + perturb * 0.8 + dayOffset * 0.5)),
      cost: Math.max(100, baseCost + perturb * 50),
    };
  });
}

/**
 * Generate projected 7-day future data based on trend
 */
export function generateProjectedData(
  history: DailySnapshot[],
  trend: 'Improving' | 'Stable' | 'Degrading',
): DailySnapshot[] {
  if (history.length === 0) return [];

  const last = history[history.length - 1];
  const trendDelta = trend === 'Degrading' ? -2.5 : trend === 'Improving' ? 1.5 : 0.2;

  const today = new Date();
  return Array.from({ length: 7 }, (_, i) => {
    const date = new Date(today);
    date.setDate(today.getDate() + i + 1);
    const delta = (i + 1) * trendDelta;
    return {
      date: date.toISOString().split('T')[0],
      cpu: Math.max(1, Math.min(100, last.cpu + delta)),
      memory: Math.max(1, Math.min(100, last.memory + delta * 0.6)),
      cost: Math.max(100, last.cost + delta * 40),
    };
  });
}

/**
 * Calculate confidence score based on trend consistency
 */
function calcConfidence(history: DailySnapshot[], trend: 'Improving' | 'Stable' | 'Degrading'): number {
  if (history.length < 2) return 50;

  // Count how many consecutive days show the expected direction
  let consistent = 0;
  for (let i = 1; i < history.length; i++) {
    const delta = history[i].cpu - history[i - 1].cpu;
    if (trend === 'Degrading' && delta <= 0) consistent++;
    else if (trend === 'Improving' && delta >= 0) consistent++;
    else if (trend === 'Stable' && Math.abs(delta) < 3) consistent++;
  }

  const base = 50 + (consistent / (history.length - 1)) * 40;
  return Math.round(Math.min(95, base));
}

/**
 * Predict future waste status for a resource.
 * Algorithm:
 * 1. Calculate trend from historical data
 * 2. Project forward 7 days
 * 3. Calculate predicted waste score
 * 4. Return classification + confidence + reason
 */
export function predictResourceWaste(
  resourceId: string,
  currentCpu: number,
  currentMemory: number,
  currentCost: number,
  resourceType: 'Compute' | 'Storage' | 'Database' | 'Kubernetes',
  trendOverride?: 'Improving' | 'Stable' | 'Degrading',
  runningHours = 168,
): PredictionResult {
  const trend = trendOverride ?? deriveTrend(resourceId, currentCpu);

  const history = generateHistoricalData(resourceId, currentCpu, currentMemory, currentCost, trend);
  const projected = generateProjectedData(history, trend);

  // Calculate current status
  const currentFactors = calculateWasteScore(currentCpu, currentMemory, runningHours, currentCost, resourceType);
  const currentStatus = classifyStatus(currentFactors.totalScore);

  // Calculate predicted status from projected data (last projected point)
  const lastProjected = projected[projected.length - 1];
  const predictedFactors = calculateWasteScore(
    lastProjected.cpu,
    lastProjected.memory,
    runningHours,
    lastProjected.cost,
    resourceType,
  );
  const predictedStatus = classifyStatus(predictedFactors.totalScore);

  const confidence = calcConfidence(history, trend);

  const reason = buildPredictionReason(
    trend,
    currentCpu,
    lastProjected.cpu,
    currentStatus,
    predictedStatus,
  );

  return {
    currentStatus,
    predictedStatus,
    confidence,
    trend,
    reason,
    projectedData: projected,
  };
}

/**
 * Derive trend direction deterministically from resource properties
 */
function deriveTrend(
  resourceId: string,
  currentCpu: number,
): 'Improving' | 'Stable' | 'Degrading' {
  const seed = resourceId.split('').reduce((acc, c) => acc + c.charCodeAt(0), 0);
  const mod = seed % 10;

  if (currentCpu < 20) {
    // Low utilization resources are more likely to degrade further
    if (mod < 6) return 'Degrading';
    if (mod < 8) return 'Stable';
    return 'Improving';
  } else if (currentCpu < 50) {
    if (mod < 3) return 'Degrading';
    if (mod < 7) return 'Stable';
    return 'Improving';
  } else {
    if (mod < 2) return 'Degrading';
    if (mod < 5) return 'Stable';
    return 'Improving';
  }
}

/**
 * Build human-readable prediction reason
 */
function buildPredictionReason(
  trend: string,
  currentCpu: number,
  predictedCpu: number,
  currentStatus: WasteStatus,
  predictedStatus: WasteStatus,
): string {
  const cpuDiff = Math.abs(predictedCpu - currentCpu).toFixed(1);

  if (trend === 'Degrading') {
    if (predictedStatus === 'Critical Waste') {
      return `CPU utilization has declined consistently over the last 7 days and is projected to drop ${cpuDiff}% further, reaching critical waste territory.`;
    }
    return `CPU utilization shows a declining trend over the last 7 days, projected to decrease by ${cpuDiff}% in the next period.`;
  }

  if (trend === 'Improving') {
    return `Utilization metrics show improvement over the past 7 days, projected to increase by ${cpuDiff}%, suggesting workload growth.`;
  }

  if (currentStatus === 'Underutilized' || currentStatus === 'High Waste') {
    return `Utilization has remained stable at ${currentCpu}% CPU over the past 7 days with no improvement expected without intervention.`;
  }

  return `Resource utilization is stable and within acceptable parameters. Continue monitoring.`;
}
