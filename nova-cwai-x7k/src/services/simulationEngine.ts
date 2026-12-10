// ============================================================
// CloudWaste AI — Simulation Engine (What-If)
// ============================================================

import type { Resource, SimulationScenario } from '@/types';

/**
 * Generate What-If simulation scenarios for a resource.
 * Returns 3 scenarios: Resize, Scheduled Shutdown, Keep Current
 */
export function generateSimulationScenarios(resource: Resource): SimulationScenario[] {
  const resizeCost = Math.round(resource.monthlyCost * 0.45);
  const scheduledCost = Math.round(resource.monthlyCost * 0.51);

  const resizeSaving = resource.monthlyCost - resizeCost;
  const scheduledSaving = resource.monthlyCost - scheduledCost;

  const vcpus = resource.vcpus ?? 4;
  const ram = resource.ramGB ?? 16;

  const scenarios: SimulationScenario[] = [
    {
      id: 'resize',
      label: 'Option A — Resize Instance',
      description: `Downsize to a smaller instance with ${Math.max(1, Math.floor(vcpus / 2))} vCPU and ${Math.max(2, Math.floor(ram / 2))} GB RAM, matched to actual workload needs.`,
      config: `${Math.max(1, Math.floor(vcpus / 2))} vCPU / ${Math.max(2, Math.floor(ram / 2))} GB RAM`,
      monthlyCost: resizeCost,
      monthlySaving: resizeSaving,
      annualSaving: resizeSaving * 12,
      performanceImpact: 'Low',
      riskLevel: 'Low',
    },
    {
      id: 'scheduled',
      label: 'Option B — Scheduled Shutdown',
      description: 'Run only during active business hours (8am–8pm weekdays). Automatically shut down during nights and weekends.',
      config: `Scheduled: 8am–8pm weekdays only`,
      monthlyCost: scheduledCost,
      monthlySaving: scheduledSaving,
      annualSaving: scheduledSaving * 12,
      performanceImpact: 'Medium',
      riskLevel: 'Medium',
    },
    {
      id: 'keep',
      label: 'Option C — Keep Current',
      description: 'No changes made. Continue monitoring. Review again in 30 days.',
      config: `${vcpus} vCPU / ${ram} GB RAM (unchanged)`,
      monthlyCost: resource.monthlyCost,
      monthlySaving: 0,
      annualSaving: 0,
      performanceImpact: 'Low',
      riskLevel: 'Low',
    },
  ];

  return scenarios;
}

/**
 * Calculate performance impact description
 */
export function getPerformanceDescription(impact: string): string {
  switch (impact) {
    case 'Low':
      return 'Based on current utilization levels, this optimization is unlikely to impact application performance. The workload fits comfortably within the proposed configuration.';
    case 'Medium':
      return 'Some performance variability may occur during peak loads. Scheduled downtime means the service is unavailable during off-hours. Ensure no critical processes run overnight.';
    case 'High':
      return 'This optimization may significantly affect workload performance. Thorough testing in a non-production environment is strongly recommended before proceeding.';
    default:
      return 'Impact assessment unavailable.';
  }
}
