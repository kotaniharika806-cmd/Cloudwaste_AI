// ============================================================
// CloudWaste AI — Waste Analyzer Service
// Deterministic explainable scoring algorithm
// ============================================================

import type { WasteStatus, WasteFactors, ResourceType } from '@/types';
import { WASTE_THRESHOLDS } from '@/utils/constants';

/**
 * Calculate waste score for a resource.
 *
 * Algorithm:
 * 1. CPU Factor (0-100):     Low CPU → high waste contribution
 *    - CPU < 10%  → 90 points
 *    - CPU < 20%  → 75 points
 *    - CPU < 40%  → 50 points
 *    - CPU < 60%  → 30 points
 *    - CPU >= 60% → 10 points
 *
 * 2. Memory Factor (0-100): Low RAM → moderate waste contribution
 *    - RAM < 15%  → 85 points
 *    - RAM < 30%  → 65 points
 *    - RAM < 50%  → 40 points
 *    - RAM < 70%  → 20 points
 *    - RAM >= 70% → 5 points
 *
 * 3. Running Hours Factor (0-100): Always-on with low utilization → waste
 *    - runningHours/168 × 100 (percentage of week running)
 *    Applied as multiplier modifier
 *
 * 4. Cost Efficiency (0-100): High cost with low utilization
 *    - Ratio of avg_utilization to cost percentile
 *
 * Weighted formula:
 *   finalScore = cpuFactor×0.35 + memoryFactor×0.25 + runningHoursFactor×0.20 + costFactor×0.20
 *
 * Classification:
 *   0-30   → Efficient
 *   31-60  → Underutilized
 *   61-80  → High Waste
 *   81-100 → Critical Waste
 */
export function calculateWasteScore(
  cpuUtilization: number,
  memoryUtilization: number,
  runningHours: number,     // hours per week
  monthlyCost: number,
  resourceType: ResourceType
): WasteFactors {
  // ── CPU Factor ──────────────────────────────────────────────
  let cpuScore: number;
  if (cpuUtilization < 10) cpuScore = 90;
  else if (cpuUtilization < 20) cpuScore = 75;
  else if (cpuUtilization < 40) cpuScore = 50;
  else if (cpuUtilization < 60) cpuScore = 30;
  else cpuScore = 10;

  // ── Memory Factor ────────────────────────────────────────────
  let memoryScore: number;
  if (memoryUtilization < 15) memoryScore = 85;
  else if (memoryUtilization < 30) memoryScore = 65;
  else if (memoryUtilization < 50) memoryScore = 40;
  else if (memoryUtilization < 70) memoryScore = 20;
  else memoryScore = 5;

  // ── Running Hours Factor ─────────────────────────────────────
  // 168 hrs = full week = 100% running
  const runFraction = Math.min(runningHours / 168, 1.0);
  // Only penalize high running hours if utilization is low
  const avgUtilization = (cpuUtilization + memoryUtilization) / 2;
  // If avg utilization is low AND runs a lot → high waste
  // Scale: 24/7 with 10% utilization = max penalty
  const runningHoursScore = runFraction * (1 - avgUtilization / 100) * 100;

  // ── Cost Efficiency Factor ────────────────────────────────────
  // Baseline cost expectations by type (INR/month)
  const baseCostMap: Record<ResourceType, number> = {
    Compute: 4000,
    Storage: 2000,
    Database: 5000,
    Kubernetes: 6000,
  };
  const baseExpectedCost = baseCostMap[resourceType];
  // If actual cost >> expected cost for low utilization → high waste
  const costRatio = Math.min(monthlyCost / baseExpectedCost, 3);
  const costEfficiencyScore = Math.min((costRatio * (1 - avgUtilization / 100)) * 33, 100);

  // ── Weighted Total ────────────────────────────────────────────
  const totalScore = Math.round(
    cpuScore * 0.35 +
    memoryScore * 0.25 +
    runningHoursScore * 0.20 +
    costEfficiencyScore * 0.20
  );

  return {
    cpuScore: Math.round(cpuScore),
    memoryScore: Math.round(memoryScore),
    runningHoursScore: Math.round(runningHoursScore),
    costEfficiencyScore: Math.round(costEfficiencyScore),
    totalScore: Math.min(100, Math.max(0, totalScore)),
  };
}

/**
 * Classify status from waste score
 */
export function classifyStatus(score: number): WasteStatus {
  if (score >= WASTE_THRESHOLDS.CRITICAL) return 'Critical Waste';
  if (score >= WASTE_THRESHOLDS.HIGH) return 'High Waste';
  if (score >= WASTE_THRESHOLDS.UNDERUTILIZED) return 'Underutilized';
  return 'Efficient';
}

/**
 * Generate deterministic AI explanation from resource data.
 * This is a rule-based explanation engine — no external LLM required.
 * Future: Replace this with an actual LLM API call using the same interface.
 */
export function generateExplanation(
  resourceName: string,
  cpuUtilization: number,
  memoryUtilization: number,
  runningHours: number,
  monthlyCost: number,
  wasteScore: number,
  recommendation: string,
): string {
  const parts: string[] = [];

  // CPU analysis
  if (cpuUtilization < 10) {
    parts.push(`CPU utilization is critically low at ${cpuUtilization}%, indicating severe overprovisioning`);
  } else if (cpuUtilization < 25) {
    parts.push(`CPU utilization is very low at ${cpuUtilization}%, well below the efficient range`);
  } else if (cpuUtilization < 50) {
    parts.push(`CPU utilization is below optimal at ${cpuUtilization}%`);
  }

  // Memory analysis
  if (memoryUtilization < 15) {
    parts.push(`memory utilization is only ${memoryUtilization}%, suggesting significant overallocation`);
  } else if (memoryUtilization < 30) {
    parts.push(`memory utilization at ${memoryUtilization}% is underutilized`);
  }

  // Running hours
  if (runningHours >= 168) {
    parts.push(`the resource runs 24/7 continuously with no scheduled downtime`);
  } else if (runningHours >= 120) {
    parts.push(`the resource runs ${runningHours} hours per week (${Math.round(runningHours/168*100)}% of the time)`);
  }

  // Cost
  if (wasteScore >= 81) {
    parts.push(`the current monthly cost of ₹${monthlyCost.toLocaleString('en-IN')} represents poor value for the actual workload`);
  } else if (wasteScore >= 61) {
    parts.push(`at ₹${monthlyCost.toLocaleString('en-IN')}/month, this resource has significant optimization potential`);
  }

  const narrative = parts.length > 0
    ? `${resourceName} shows waste signals: ${parts.join(', ')}. `
    : `${resourceName} has moderate utilization. `;

  const scoreText = wasteScore >= 81
    ? 'The AI has assigned a Critical Waste score, indicating high priority for optimization. '
    : wasteScore >= 61
    ? 'The AI has assigned a High Waste score. '
    : wasteScore >= 31
    ? 'The AI has assigned an Underutilized status. '
    : 'The resource is performing efficiently. ';

  const recText = recommendation
    ? `The recommended action is: ${recommendation}.`
    : '';

  return `${narrative}${scoreText}${recText}`;
}

/**
 * Generate factor labels for display
 */
export function getFactorLabel(factorName: string, value: number): string {
  switch (factorName) {
    case 'cpu':
      return value < 20 ? 'Critically underutilized' : value < 50 ? 'Below optimal' : 'Acceptable';
    case 'memory':
      return value < 20 ? 'Severely underutilized' : value < 50 ? 'Underutilized' : 'Normal';
    case 'running':
      return value > 80 ? 'Always on' : value > 50 ? 'Frequently running' : 'Intermittent';
    case 'cost':
      return value > 70 ? 'High cost inefficiency' : value > 40 ? 'Moderate inefficiency' : 'Acceptable';
    default:
      return '';
  }
}
